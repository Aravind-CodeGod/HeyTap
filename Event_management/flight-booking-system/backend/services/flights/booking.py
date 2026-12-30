from copy import deepcopy
from hashlib import sha256
import json
import secrets
import unicodedata

from ...models.flights.records import (
    TRANSITIONS, fields, find, identifier, instant, now, occupied, require, seats, text,
)


def audit(db, actor, action, record_id, old, new):
    db["audit"].insert(0, {
        "id": identifier(), "actor_id": actor, "action": action, "at": now(),
        "target_id": record_id, "changes": {"old": deepcopy(old), "new": deepcopy(new)}
    })


def public_booking(row):
    return {k: v for k, v in row.items() if k not in ("request_hash", "user_id")}


def adjust(db, actor, f, count):
    before = f["booked_seats"]
    require(0 <= before + count <= f["total_seats"], "Seat count conflict.", 409, "seat_conflict")
    f["booked_seats"] += count
    audit(db, actor, "Seats reserved" if count > 0 else "Seats released", f["id"],
          {"booked_seats": before}, {"booked_seats": f["booked_seats"]})


def change_status(db, key, values, actor, owner=None):
    fields(values, ["status", "reason"])
    b = find(db["bookings"], key)
    status = values.get("status")
    f = find(db["flights"], b["flight_id"])
    if owner is not None:
        require(b["user_id"] == owner, "Booking not found.", 404, "not_found")
        require(status == "cancelled" and f["departure_at"] > now() and f["status"] != "departed",
                "Only future flights can be cancelled.", 409)
    require(isinstance(status, str) and status in TRANSITIONS[b["status"]],
            "This booking cannot change to that status.", 409, "invalid_transition")
    old = deepcopy(public_booking(b))
    entry = {"status": status, "at": now()}
    if status in ("failed", "cancelled"):
        entry["reason"] = text(values.get("reason"), "reason", 250)
        adjust(db, actor, f, -len(b["passengers"]))
    else:
        require(f["status"] != "cancelled", "This flight was cancelled.", 409)
        entry["reason"] = "Demo confirmation"
    b["status_history"].append(entry)
    b["status"] = status
    audit(db, actor, "Booking " + status, key, old, public_booking(b))
    return public_booking(b)


def validate_names(passengers):
    require(isinstance(passengers, list) and 1 <= len(passengers) <= 6,
            "Choose between one and six travellers.")
    result = []
    for p in passengers:
        fields(p, ["name"])
        name = text(p.get("name"), "passenger name", 80)
        require(len(name) > 1 and name[0].isalpha() and
                all(unicodedata.category(c)[0] in "LM" or c in " .’'-" for c in name),
                "Enter a valid passenger name.")
        result.append({"name": name})
    return result


def reserve(db, payload, owner):
    fields(payload, ["legs", "passengers", "request_id", "trip_type"])
    trip = text(payload.get("request_id"), "request ID", 64)
    require(len(trip) >= 12 and trip.replace("-", "").isalnum(), "Invalid request ID.")
    fingerprint = sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
    existing = [b for b in db["bookings"] if b["user_id"] == owner and b["trip_id"] == trip]
    if existing:
        require(existing[0]["request_hash"] == fingerprint, "Request ID already used.", 409)
        return [public_booking(b) for b in existing]

    passengers = validate_names(payload.get("passengers"))
    legs = payload.get("legs")
    require(isinstance(legs, list) and legs, "Select your flights.")
    mode = payload.get("trip_type", "one_way" if len(legs) == 1 else "round_trip")
    require((mode == "one_way" and len(legs) == 1) or
            (mode in ("round_trip", "connection") and len(legs) == 2) or
            (mode == "multi_city" and 2 <= len(legs) <= 4), "Check the number of flights.")
    booked = []
    previous = None
    for index, leg in enumerate(legs):
        fields(leg, ["flight_id", "seats", "fare", "departure_at", "arrival_at",
                     "origin_id", "destination_id", "cabin_class", "airline_id", "flight_no"])
        f = find(db["flights"], leg.get("flight_id"))
        require(f["status"] in ("scheduled", "delayed") and f["departure_at"] > now(),
                "This flight is no longer available.", 409)
        for kind, key in (("airlines", "airline_id"), ("airports", "origin_id"), ("airports", "destination_id")):
            require(find(db[kind], f[key])["active"], "This route is no longer available.", 409)
        price = f["base_fare"] + f["taxes"]
        require(type(leg.get("fare")) is int and leg["fare"] == price and
                all(leg.get(k) == f[k] for k in ("departure_at", "arrival_at", "origin_id",
                    "destination_id", "cabin_class", "airline_id", "flight_no")),
                "Flight or fare changed. Please search again.", 409, "quote_changed")
        if previous:
            require(f["origin_id"] == previous["destination_id"] and
                    f["departure_at"] > previous["arrival_at"],
                    "Each flight must start where the previous flight arrives, after its arrival.")
            if mode == "round_trip":
                require(f["destination_id"] == previous["origin_id"], "Invalid return flight.")
            if mode == "connection":
                wait = instant(f["departure_at"]) - instant(previous["arrival_at"])
                require(f["destination_id"] != previous["origin_id"] and
                        90 * 60 <= wait.total_seconds() <= 360 * 60, "Invalid transfer itinerary.")
        previous = f

        chosen = leg.get("seats")
        require(isinstance(chosen, list) and len(chosen) == len(passengers) and
                all(isinstance(s, str) for s in chosen) and len(set(chosen)) == len(chosen),
                "Choose a different seat for each passenger.")
        require(set(chosen) <= seats(f) - occupied(db, f["id"]),
                "A seat is unavailable. Please select seats again.", 409, "seat_conflict")
        adjust(db, owner, f, len(chosen))
        ref = "HT" + secrets.token_hex(6).upper()
        require(not any(b["id"] == ref for b in db["bookings"]), "Please retry.", 409)
        created = now()
        b = {
            "id": ref, "reference": ref, "trip_id": trip, "user_id": owner,
            "trip_type": mode, "leg_index": index,
            "request_hash": fingerprint, "flight_id": f["id"], "passengers": passengers,
            "seats": chosen, "base_fare": f["base_fare"], "taxes": f["taxes"],
            "amount": price * len(passengers), "status": "confirmed", "created_at": created,
            "status_history": [{"status": "pending", "at": created},
                               {"status": "confirmed", "at": created, "reason": "Demo confirmation"}],
        }
        db["bookings"].insert(0, b)
        booked.append(public_booking(b))
        audit(db, owner, "Demo booking confirmed", ref, None, public_booking(b))
    return booked


def catalogue(db, owner):
    # Never send another traveller's record to the customer browser.
    taken = {}
    for b in db["bookings"]:
        if TRANSITIONS[b["status"]]:
            taken.setdefault(b["flight_id"], []).extend(b["seats"])
    return {"airports": db["airports"], "airlines": db["airlines"],
            "watches": [public_booking(w) for w in db["watches"] if w["user_id"] == owner],
            "flights": db["flights"], "occupied": taken,
            "bookings": [public_booking(b) for b in db["bookings"] if b["user_id"] == owner]}
