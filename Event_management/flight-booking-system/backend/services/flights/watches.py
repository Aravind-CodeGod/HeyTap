"""Guest-owned, single-route fare watches. Prices are integer paise per adult."""
from ...models.flights.records import CABINS, fields, find, identifier, instant, now, require, zone
from .booking import audit, public_booking


def track(db, query, owner):
    keys = {"from", "to", "date", "count", "cabin"}
    fields(query, keys)
    require(query.keys() == keys and type(query["count"]) is int and 1 <= query["count"] <= 6
            and isinstance(query["cabin"], str) and query["cabin"] in CABINS,
            "Check the traveller count and cabin.")
    mine = [w for w in db["watches"] if w["user_id"] == owner]
    for w in mine:
        if all(w[k] == query[k] for k in keys):
            return public_booking(w)
    require(len(mine) < 30, "Remove a tracked fare before adding another.", 409)
    origin = find(db["airports"], query["from"])
    destination = find(db["airports"], query["to"])
    require(origin["active"] and destination["active"], "Choose active airports.")
    tz = zone(origin["timezone"])
    airlines = {a["id"] for a in db["airlines"] if a["active"]}
    current = now()
    prices = [
        f["base_fare"] + f["taxes"] for f in db["flights"]
        if f["origin_id"] == origin["id"] and f["destination_id"] == destination["id"]
        and f["airline_id"] in airlines and f["cabin_class"] == query["cabin"]
        and f["status"] in ("scheduled", "delayed") and f["departure_at"] > current
        and f["total_seats"] - f["booked_seats"] >= query["count"]
        and instant(f["departure_at"]).astimezone(tz).date().isoformat() == query["date"]
    ]
    require(prices, "No fares available for this date.", 409)
    watch = {**query, "id": identifier(), "user_id": owner, "baseline": min(prices), "at": current}
    db["watches"].insert(0, watch)
    audit(db, owner, "Fare tracking started", watch["id"], None, public_booking(watch))
    return public_booking(watch)


def untrack(db, key, owner):
    watch = find(db["watches"], key)
    require(watch["user_id"] == owner, "Record not found.", 404, "not_found")
    db["watches"].remove(watch)
    audit(db, owner, "Fare tracking stopped", key, public_booking(watch), None)
