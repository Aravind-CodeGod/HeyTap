from datetime import datetime, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
import re
import uuid

TRANSITIONS = {"pending": {"confirmed", "cancelled", "failed"},
               "confirmed": {"cancelled"}, "cancelled": set(), "failed": set()}
CABINS = {"Economy", "Premium economy", "Business", "First"}


class Problem(Exception):
    def __init__(self, message, status=400, code="invalid_request"):
        super().__init__(message)
        self.status = status
        self.code = code


def require(condition, message, status=400, code="invalid_request"):
    if not condition:
        raise Problem(message, status, code)


def identifier():
    return uuid.uuid4().hex


def iso(value):
    return value.astimezone(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def now():
    return iso(datetime.now(timezone.utc))


def instant(value):
    try:
        stamp = datetime.fromisoformat(value)
        require(stamp.tzinfo, "Include a time zone offset.")
        require(1900 <= stamp.year <= 9998, "Date is outside the supported range.")
        return stamp.astimezone(timezone.utc)
    except (ValueError, TypeError, OverflowError):
        raise Problem("Enter an ISO date and time with an offset.") from None


def zone(name):
    try:
        return ZoneInfo(name)
    except (ZoneInfoNotFoundError, ValueError, TypeError, OSError):
        raise Problem("Enter a supported IANA time zone.") from None


def text(value, label, limit=100):
    require(isinstance(value, str) and 0 < len(value.strip()) <= limit
            and value.isprintable(), f"Enter a valid {label}.")
    return value.strip()


def fields(data, allowed):
    require(isinstance(data, dict) and data and data.keys() <= set(allowed),
            "Check the submitted fields.")


def find(rows, key):
    item = next((r for r in rows if r["id"] == key), None)
    require(item, "Record not found.", 404, "not_found")
    return item


def seats(flight):
    letters = "ABCD" if flight["cabin_class"] == "Business" else "ABCDEF"
    return {str(i // len(letters) + 1) + letters[i % len(letters)]
            for i in range(flight["total_seats"])}


def occupied(db, flight_id):
    return {seat for b in db["bookings"] if b["flight_id"] == flight_id and TRANSITIONS[b["status"]]
            for seat in b["seats"]}


def directory(db, kind, data, old):
    airport = kind == "airports"
    key = "iata" if airport else "code"
    attrs = ["name", key, "active"] + (["city", "country", "timezone"] if airport else [])
    fields(data, attrs)
    row = {"active": True, **old, **data}
    for attr in attrs:
        if attr != "active":
            row[attr] = text(row.get(attr), attr)
    require(type(row["active"]) is bool, "Choose active or inactive.")
    row[key] = row[key].upper()
    require(re.fullmatch("[A-Z]{3}" if airport else "[A-Z0-9]{2}", row[key]), "Invalid code.")
    require(not any(r[key] == row[key] and r["id"] != old.get("id") for r in db[kind]),
            "That code is already in use.", 409, "duplicate")
    if airport:
        zone(row["timezone"])
    return row


def flight(db, data, old):
    fields(data, ["origin_id", "destination_id", "airline_id", "flight_no", "cabin_class",
                  "departure_at", "arrival_at", "base_fare", "taxes", "currency", "status",
                  "total_seats", "booked_seats"])
    require(old.get("status") != "cancelled", "Cancelled flights cannot be edited.", 409)
    row = {"currency": "INR", "status": "scheduled", "booked_seats": 0, **old, **data}
    require(row["booked_seats"] == old.get("booked_seats", 0), "Seat holds are managed by bookings.")
    require(row["currency"] == "INR", "Use INR for fares.")
    require(row["status"] in ("scheduled", "delayed", "departed", "cancelled"), "Invalid status.")
    require(isinstance(row.get("cabin_class"), str) and row["cabin_class"] in CABINS, "Invalid cabin.")
    row["flight_no"] = text(row.get("flight_no"), "flight number", 12).upper()
    require(re.fullmatch(r"[A-Z0-9][A-Z0-9 -]*", row["flight_no"]), "Invalid flight number.")
    for key in ("origin_id", "destination_id", "airline_id"):
        entry = find(db["airlines" if key == "airline_id" else "airports"], row.get(key))
        require(entry["active"] or entry["id"] == old.get(key), "Choose active airports and airline.")
    require(row["origin_id"] != row["destination_id"], "Choose different airports.")
    for key in ("departure_at", "arrival_at"):
        row[key] = iso(instant(row.get(key)))
    require(row["arrival_at"] > row["departure_at"], "Arrival must follow departure.")
    for key in ("total_seats", "booked_seats", "base_fare", "taxes"):
        maximum = 1000 if key.endswith("seats") else 9999999900
        require(type(row.get(key)) is int and 0 <= row[key] <= maximum,
                f"{key} must be a non-negative whole number within range.")
    require(row["total_seats"] >= row["booked_seats"] and occupied(db, old.get("id")) <= seats(row),
            "Cannot remove reserved seats.", 409)
    require(not any(r["flight_no"] == row["flight_no"] and r["departure_at"] == row["departure_at"]
                    and r["id"] != old.get("id") for r in db["flights"]),
            "This departure already exists.", 409, "duplicate")
    return row
