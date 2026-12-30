import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
DATA_DIR = BASE_DIR / 'storage' / 'data'
BACKUP_DIR = BASE_DIR / 'storage' / 'backups'
SECRET_KEY = os.environ.get('HEYTAP_SECRET_KEY') or 'local-demo-key-change-before-deployment'
ADMIN_EMAIL = os.environ.get('HEYTAP_ADMIN_EMAIL', '').strip().lower()
SESSION_COOKIE_SECURE = os.environ.get('HEYTAP_COOKIE_SECURE', '0') == '1'
MAX_CONTENT_LENGTH = 1024 * 1024
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'
PERMANENT_SESSION_LIFETIME = 60 * 60 * 8
