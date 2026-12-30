import csv
import io
from flask import Response

from ..models.flights.records import require
from ..services.flights.admin import by_id, listing


def cell(value):
    value = str(value)
    return "'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value


def export(db, name, filters):
    require(name in ("flights", "bookings", "booking_history"), "Unknown report.", 404)
    output = io.StringIO(newline="")
    writer = csv.writer(output)

    def write(*values):
        writer.writerow([cell(v) for v in values])

    if name == "flights":
        airports = by_id(db["airports"])
        airlines = by_id(db["airlines"])
        write("flight_no", "airline", "origin", "destination", "departure_at", "arrival_at",
              "cabin_class", "total_seats", "booked_seats", "base_fare_paise", "taxes_paise",
              "currency", "status")
        for f in listing(db, name, filters):
            write(f["flight_no"], airlines[f["airline_id"]]["name"], airports[f["origin_id"]]["iata"],
                  airports[f["destination_id"]]["iata"], f["departure_at"], f["arrival_at"],
                  f["cabin_class"], f["total_seats"], f["booked_seats"], f["base_fare"], f["taxes"],
                  f["currency"], f["status"])
    elif name == "bookings":
        flights = by_id(db["flights"])
        write("reference", "flight_no", "passengers", "amount_paise", "status", "created_at")
        for b in listing(db, name, filters):
            write(b["reference"], flights[b["flight_id"]]["flight_no"],
                  ", ".join(p["name"] for p in b["passengers"]), b["amount"], b["status"], b["created_at"])
    else:
        write("reference", "status", "at", "reason")
        for b in listing(db, "bookings", filters):
            for entry in b["status_history"]:
                write(b["reference"], entry["status"], entry["at"], entry.get("reason", ""))
    return Response(output.getvalue().encode("utf-8-sig"), content_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{name}.csv"'})
