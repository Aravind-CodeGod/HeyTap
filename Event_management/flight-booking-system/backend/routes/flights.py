from flask import Blueprint, request
from ..middleware.auth import identity, store
from ..models.flights.records import fields
from ..services.flights.booking import catalogue, change_status, reserve, public_booking
from ..services.flights.watches import track, untrack

customer = Blueprint("flight_customer", __name__, url_prefix="/api")


@customer.get("/flights")
def flights():
    return {"ok": True, "data": catalogue(store().read(), identity())}


@customer.post("/fare-watches")
def watch():
    payload, owner = request.get_json(), identity()
    result = store().write(lambda db: track(db, payload, owner))
    return {"ok": True, "data": result}, 201


@customer.delete("/fare-watches/<key>")
def remove_watch(key):
    owner = identity()
    store().write(lambda db: untrack(db, key, owner))
    return {"ok": True, "data": {}}


@customer.get("/flight-bookings")
def bookings():
    owner = identity()
    rows = [public_booking(b) for b in store().read()["bookings"] if b["user_id"] == owner]
    return {"ok": True, "data": rows}


@customer.post("/flight-bookings")
def book():
    payload = request.get_json()
    owner = identity()
    records = store().write(lambda db: reserve(db, payload, owner))
    return {"ok": True, "data": records}, 201


@customer.patch("/flight-bookings/<reference>/cancel")
def cancel(reference):
    payload = request.get_json()
    fields(payload, ["reason"])
    payload["status"] = "cancelled"
    owner = identity()
    result = store().write(lambda db: change_status(db, reference, payload, owner, owner))
    return {"ok": True, "data": result}
