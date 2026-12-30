from flask import Blueprint, request
from ....middleware.auth import login, logout, require_admin, store
from ....models.flights.records import find, require
from ....services.flights.admin import dashboard, listing, save
from ....services.flights.booking import change_status, public_booking
from ....exports.flights_csv import export

admin = Blueprint("flight_admin", __name__, url_prefix="/api/admin")
EDITABLE = ("airports", "airlines", "flights")


@admin.before_request
def authorize():
    if request.endpoint not in ("flight_admin.sign_in", "flight_admin.setup"):
        require_admin()


@admin.post("/login")
def sign_in():
    return {"ok": True, "data": login(request.get_json())}


@admin.post("/setup")
def setup():
    return {"ok": True, "data": login(request.get_json(), setup=True)}, 201


@admin.post("/logout")
def sign_out():
    return {"ok": True, "data": logout()}


@admin.get("/dashboard")
def summary():
    return {"ok": True, "data": dashboard(store().read())}


@admin.get("/<kind>")
def collection(kind):
    require(kind in (*EDITABLE, "bookings", "audit"), "Unknown resource.", 404)
    return {"ok": True, "data": listing(store().read(), kind, request.args)}


@admin.get("/<kind>/<key>")
def detail(kind, key):
    require(kind in ("flights", "bookings"), "Unknown resource.", 404)
    item = find(store().read()[kind], key)
    return {"ok": True, "data": public_booking(item) if kind == "bookings" else item}


@admin.post("/<kind>")
@admin.patch("/<kind>/<key>")
def update(kind, key=None):
    require(kind in EDITABLE, "Unknown resource.", 404)
    data = request.get_json()
    row = store().write(lambda db: save(db, kind, key, data))
    return {"ok": True, "data": row}, 200 if key else 201


@admin.patch("/bookings/<key>/status")
def transition(key):
    data = request.get_json()
    row = store().write(lambda db: change_status(db, key, data, "Admin"))
    return {"ok": True, "data": row}


@admin.get("/export/<name>.csv")
def download(name):
    return export(store().read(), name, request.args)
