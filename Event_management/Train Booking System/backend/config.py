import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "storage" / "data"
SECRET_KEY = os.environ.get("HEYTap_SECRET_KEY", "development-only-change-this-key")
JSON_SORT_KEYS = True
