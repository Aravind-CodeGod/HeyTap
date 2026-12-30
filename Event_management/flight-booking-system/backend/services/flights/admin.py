from collections import Counter
from datetime import datetime

from ...models.flights.records import directory, find, flight, identifier, instant, zone
from .booking import audit, public_booking


def save(db, kind, key, data):
    old = find(db[kind], key) if key else {}
    row = flight(db, data, old) if kind == "flights" else directory(db, kind, data, old)
    row["id"] = key or identifier()
    if row == old:
        return row
    if key:
        db[kind][db[kind].index(old)] = row
    else:
        db[kind].insert(0, row)
    label = {"flights": "Flight", "airlines": "Airline", "airports": "Airport"}[kind]
    action = "updated" if key else "added"
    if row.get("status") == "cancelled":
        action = "cancelled"
    elif row.get("active") is False:
        action = "deactivated"
    audit(db, "Admin", f"{label} {action}", row["id"], old or None, row)
    return row


def by_id(rows):
    return {r["id"]: r for r in rows}


def listing(db, kind, filters):
    airports, airlines, flights = (by_id(db[k]) for k in ("airports", "airlines", "flights"))
    query = filters.get("q", "").strip().casefold()
    date = filters.get("date")
    result = []
    for row in db[kind]:
        if any(filters.get(k) and filters[k] != row.get(k)
               for k in ("airline_id", "origin_id", "destination_id", "action")):
            continue
        status = row.get("status", "active" if row.get("active") else "inactive")
        if filters.get("status") and filters["status"] != status:
            continue
        tz = "Asia/Kolkata"
        timestamp = None
        if kind == "flights":
            origin, dest = airports[row["origin_id"]], airports[row["destination_id"]]
            values = [row["flight_no"], origin["city"], dest["city"], origin["iata"],
                      dest["iata"], airlines[row["airline_id"]]["name"]]
            timestamp, tz = row["departure_at"], origin["timezone"]
        elif kind == "bookings":
            values = [row["reference"], *(p["name"] for p in row["passengers"]),
                      flights[row["flight_id"]]["flight_no"]]
            timestamp = row["created_at"]
        elif kind == "audit":
            values = [row["actor_id"], row["action"], row["target_id"]]
            timestamp = row["at"]
        else:
            values = [row.get(k, "") for k in ("name", "code", "iata", "city", "country")]
        if query not in " ".join(values).casefold():
            continue
        if date and timestamp and instant(timestamp).astimezone(zone(tz)).date().isoformat() != date:
            continue
        result.append(public_booking(row) if kind == "bookings" else row)
    return result


def dashboard(db):
    today = datetime.now(zone("Asia/Kolkata")).date().isoformat()
    departures = [r for r in listing(db, "flights", {"date": today}) if r["status"] != "cancelled"]
    counts = Counter(b["status"] for b in db["bookings"])
    return {"departures": departures, "bookings_by_status": counts, "recent_activity": db["audit"][:5]}
