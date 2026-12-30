import re
from datetime import datetime, timezone

def clean_text(value, field, maximum=160, required=True):
    value = str(value or '').strip()
    if required and not value: raise ValueError(f'{field} is required.')
    if len(value) > maximum: raise ValueError(f'{field} must be {maximum} characters or fewer.')
    if any(ord(ch) < 32 for ch in value): raise ValueError(f'{field} contains invalid characters.')
    return value

def valid_email(value):
    value = clean_text(value, 'Email', 190).lower()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", value): raise ValueError('Enter a valid email address.')
    return value

def timestamp(): return datetime.now(timezone.utc).isoformat(timespec='seconds')

def parse_seats(value):
    raw = value if isinstance(value, list) else str(value or '').split(',')
    seats = [str(x).strip().upper() for x in raw if str(x).strip()]
    if not seats: raise ValueError('Select at least one seat.')
    if len(seats) != len(set(seats)): raise ValueError('A seat was selected more than once.')
    if any(not re.fullmatch(r'[A-H](?:[1-9]|1[0-2])', s) for s in seats): raise ValueError('One or more seat numbers are invalid.')
    return sorted(seats, key=lambda s: (s[0], int(s[1:])))
