"""Fictional schedule for the first launch of the local prototype."""
from datetime import datetime, timedelta

from ...models.flights.records import iso, zone, now
from .booking import audit, change_status, public_booking


def seed():
    airports = [
        ("DEL", "Delhi", "Indira Gandhi International"),
        ("BOM", "Mumbai", "Chhatrapati Shivaji Maharaj International"),
        ("GOI", "Goa", "Dabolim"), ("BLR", "Bengaluru", "Kempegowda International"),
        ("MAA", "Chennai", "Chennai International"), ("HYD", "Hyderabad", "Rajiv Gandhi International"),
        ("CCU", "Kolkata", "Netaji Subhas Chandra Bose International"),
        ("COK", "Kochi", "Cochin International"), ("DXB", "Dubai", "Dubai International"),
        ("SIN", "Singapore", "Changi"),
    ]
    carriers = [("6E", "IndiGo"), ("AI", "Air India"), ("QP", "Akasa Air"), ("SG", "SpiceJet")]
    zones = {"DXB": "Asia/Dubai", "SIN": "Asia/Singapore"}
    flights = []
    db = {
        "airports": [{"id": code, "iata": code, "city": city, "name": name, "active": True,
                      "country": {"DXB": "UAE", "SIN": "Singapore"}.get(code, "India"),
                      "timezone": zones.get(code, "Asia/Kolkata")} for code, city, name in airports],
        "airlines": [{"id": code, "code": code, "name": name, "active": True} for code, name in carriers],
        "flights": flights, "bookings": [], "audit": [],
    }
    routes = [
        ("DEL", "BOM", 130, 3899), ("DEL", "GOI", 155, 4699), ("DEL", "DXB", 230, 12599),
        ("DEL", "SIN", 350, 16990), ("DEL", "BLR", 165, 4490), ("DEL", "HYD", 135, 4200),
        ("DEL", "COK", 190, 5900), ("DEL", "MAA", 175, 4900), ("DEL", "CCU", 145, 3850),
        ("BOM", "GOI", 70, 2650), ("BOM", "BLR", 110, 3650), ("BLR", "SIN", 280, 14000),
        ("BOM", "DXB", 185, 11500), ("BLR", "GOI", 75, 3100), ("BLR", "HYD", 70, 3250)
    ]
    today = datetime.now(zone("Asia/Kolkata")).date()
    for d in range(15):
        date = today + timedelta(days=d)
        for i, (a, b, minutes, fare) in enumerate(routes):
            for direction, (origin, destination) in enumerate(((a, b), (b, a))):
                for j, time in enumerate(("07:20", "12:40", "18:15", "15:30")):
                    carrier = carriers[(i + j) % 4][0]
                    number = 1100 + i * 10 + direction * 5 + j
                    dep = datetime.fromisoformat(f"{date}T{time}").replace(
                        tzinfo=zone(zones.get(origin, "Asia/Kolkata")))
                    arr = dep + timedelta(minutes=minutes + (0, 15, -5, 10)[j])
                    amount = fare + (0, 720, 395, 4800)[j] + ((d + i) % 4) * 100
                    flights.append({
                        "id": f"D{number}{date}", "flight_no": f"{carrier} {number}",
                        "airline_id": carrier, "origin_id": origin, "destination_id": destination,
                        "departure_at": iso(dep), "arrival_at": iso(arr),
                        "cabin_class": "Business" if j == 3 else "Economy",
                        "total_seats": 24 if j == 3 else 72, "booked_seats": 0,
                        "base_fare": amount * 100 - 54000, "taxes": 54000, "currency": "INR",
                        "status": "departed" if iso(dep) <= now() else "scheduled",
                    })
    flights.sort(key=lambda f: f["departure_at"])
    for i, f in enumerate(flights[120:144]):
        key = f"HT{85231+i}"
        at = now()
        booking = {
            "id": key, "reference": key, "trip_id": key, "user_id": "fixture",
            "flight_id": f["id"], "passengers": [{"name": ("Diya Rao", "Kabir Das", "Sara Roy")[i % 3]}],
            "seats": ["4C"], "amount": f["base_fare"] + f["taxes"], "base_fare": f["base_fare"],
            "taxes": f["taxes"], "status": "pending", "created_at": at,
            "status_history": [{"status": "pending", "at": at}]
        }
        f["booked_seats"] = 1
        db["bookings"].insert(0, booking)
        audit(db, "Demo fixtures", "Booking added", key, None, public_booking(booking))
        status = ("confirmed", "pending", "failed", "confirmed", "cancelled", "confirmed")[i % 6]
        if status != "pending":
            change_status(db, key, {"status": status, "reason": "Demo example"}, "Demo fixtures")
    return db
