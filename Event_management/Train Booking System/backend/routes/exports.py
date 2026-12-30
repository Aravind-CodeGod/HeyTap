import csv
from io import StringIO
from flask import Blueprint, Response

from backend.config import DATA_DIR
from backend.storage.json_store import load_json

exports_bp = Blueprint("exports", __name__, url_prefix="/api/exports")

@exports_bp.get("/train-bookings.csv")
def export_train_bookings():
    user_id = "DEMO-USER"
    bookings = load_json(DATA_DIR / "bookings.json", [])
    own = [item for item in bookings if item["user_id"] == user_id]
    output = StringIO()
    fieldnames = ["booking_reference","train_number","train_name","journey_date","origin","destination","departure","arrival","selected_class","passenger_count","fare","status","created_at"]
    writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
    writer.writeheader()
    for booking in own:
        writer.writerow({
            "booking_reference": booking["reference"],
            "train_number": booking["train_number"],
            "train_name": booking["train_name"],
            "journey_date": booking["journey_date"],
            "origin": booking["origin"]["name"],
            "destination": booking["destination"]["name"],
            "departure": booking["departure"],
            "arrival": booking["arrival"],
            "selected_class": booking["selected_class"],
            "passenger_count": len(booking["passengers"]),
            "fare": booking["fare"],
            "status": booking["status"],
            "created_at": booking["created_at"]
        })
    return Response(output.getvalue(), mimetype="text/csv", headers={"Content-Disposition": "attachment; filename=train-bookings.csv"})
