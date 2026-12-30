"""Single-instance file store. All participants must use the same lock."""
import hashlib
import json
import os
import secrets
import tempfile
import threading
from contextlib import contextmanager
from pathlib import Path

if os.name == "nt":
    import msvcrt
else:
    import fcntl


FILES = {"airports": "airports", "airlines": "airlines", "flights": "flights",
         "bookings": "flight_bookings", "audit": "audit_log", "watches": "fare_watches"}
_thread_lock = threading.Lock()


class StorageError(Exception):
    pass


def encode(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False,
                      separators=(",", ":")).encode("utf-8")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def atomic(path, data):
    fd, name = tempfile.mkstemp(dir=path.parent)
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(name, path)
    finally:
        Path(name).unlink(missing_ok=True)


class Store:
    def __init__(self, root):
        self.data = Path(root) / "data"
        self.backups = Path(root) / "backups"
        for directory in (self.data, self.backups):
            directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        self.manifest = self.data / "manifest.json"
        self.journal = self.data / "commit.json"
        self.private = self.data / "auth.json"

    @contextmanager
    def locked(self):
        with _thread_lock, (self.data / "store.lock").open("a+b") as lock:
            lock.seek(0)
            if os.name == "nt":
                msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
            else:
                fcntl.flock(lock, fcntl.LOCK_EX)
            try:
                yield
            finally:
                if os.name == "nt":
                    lock.seek(0)
                    msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
                else:
                    fcntl.flock(lock, fcntl.LOCK_UN)

    def initialize(self, seed):
        with self.locked():
            self._recover()
            if not self.manifest.exists():
                if ((self.data / "initialized").exists() or any(self.data.glob("*.json"))
                        or any(self.backups.glob("*.json"))):
                    raise StorageError("Missing manifest. Inspect storage before recovery.")
                self._commit(seed())
            else:
                self._read()
            if not self.private.exists():
                if (self.data / "initialized").exists():
                    raise StorageError("Missing private configuration.")
                atomic(self.private, encode({"secret": secrets.token_hex(32), "sessions": {}}))
            secret = json.loads(self.private.read_bytes())["secret"]
            if not secret:
                raise StorageError("Invalid session key.")
            (self.data / "initialized").touch()
            return secret

    def auth(self, update=None):
        with self.locked():
            auth = json.loads(self.private.read_bytes())
            if update:
                result = update(auth)
                atomic(self.private, encode(auth))
                return result
            return auth

    def _read(self):
        manifest = json.loads(self.manifest.read_bytes())
        db = {}
        for key, filename in FILES.items():
            # Older stores acquire the new collection on the next successful write.
            if key == "watches" and key not in manifest and not (self.data / "fare_watches.json").exists():
                db[key] = []
                continue
            raw = (self.data / (filename + ".json")).read_bytes()
            if digest(raw) != manifest.get(key):
                raise StorageError("Checksum mismatch for " + filename)
            db[key] = json.loads(raw)
        return db

    def _recover(self):
        if self.journal.exists():
            snapshot = json.loads(self.journal.read_bytes())
            if digest(encode(snapshot["data"])) != snapshot["checksum"]:
                raise StorageError("Invalid recovery journal.")
            self._publish(snapshot["data"])

    def _publish(self, db):
        db.setdefault("watches", [])
        hashes = {}
        for key, filename in FILES.items():
            raw = encode(db[key])
            hashes[key] = digest(raw)
            atomic(self.data / (filename + ".json"), raw)
        atomic(self.manifest, encode(hashes))
        self.journal.unlink()

    def _commit(self, db):
        # The journal is the commit point. A crash during publication rolls
        # forward before another reader may observe a partial set of files.
        atomic(self.journal, encode({"checksum": digest(encode(db)), "data": db}))
        self._publish(db)

    def read(self):
        with self.locked():
            self._recover()
            return self._read()

    def write(self, operation):
        with self.locked():
            self._recover()
            db = self._read()
            previous = encode(db)
            result = operation(db)
            if previous != encode(db):
                atomic(self.backups / "previous.json", previous)
                self._commit(db)
            return result
