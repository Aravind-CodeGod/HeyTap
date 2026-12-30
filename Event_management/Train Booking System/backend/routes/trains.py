from flask import Blueprint, jsonify, request
from pathlib import Path

from backend.config import DATA_DIR
from backend.storage.json_store import load_json
from backend.models.validation import validate_search

trains_bp = Blueprint("trains", __name__, url_prefix="/api")

def station_lookup():
    stations = load_json(DATA_DIR / "stations.json", [])
    return {station["id"]: station for station in stations}

@trains_bp.get("/stations")
def stations():
    stations = load_json(DATA_DIR / "stations.json", [])
    return jsonify({"success": True, "data": stations})

@trains_bp.get("/trains/search")
def search_trains():
    payload = request.args.to_dict()
    errors = validate_search(payload)
    if errors:
        return jsonify({"success": False, "error": {"code": "VALIDATION_ERROR", "message": "Check the search details.", "fields": errors}}), 400

    stations = station_lookup()
    origin = str(payload["origin"]).strip().upper()
    destination = str(payload["destination"]).strip().upper()

    def station_match(value):
        for station in stations.values():
            if value in {station["code"].upper(), station["name"].upper(), station["city"].upper()}:
                return station["id"]
        return None

    origin_id = station_match(origin)
    destination_id = station_match(destination)
    if not origin_id:
        return jsonify({"success": False, "error": {"code": "INVALID_STATION", "message": "Origin station was not found.", "fields": {"origin": "Select a valid station."}}}), 400
    if not destination_id:
        return jsonify({"success": False, "error": {"code": "INVALID_STATION", "message": "Destination station was not found.", "fields": {"destination": "Select a valid station."}}}), 400

    trains = load_json(DATA_DIR / "trains.json", [])
    results = []
    for train in trains:
        if train["source"] == origin_id and train["destination"] == destination_id:
            item = dict(train)
            item["source_station"] = stations[origin_id]
            item["destination_station"] = stations[destination_id]
            item["journey_date"] = payload["journey_date"]
            results.append(item)

    sort_by = payload.get("sort", "departure")
    if sort_by == "fare":
        results.sort(key=lambda train: min(cls["fare"] for cls in train["classes"]))
    elif sort_by == "duration":
        results.sort(key=lambda train: train["duration"])
    else:
        results.sort(key=lambda train: train["departure"])

    return jsonify({"success": True, "data": {"journey_date": payload["journey_date"], "trains": results, "count": len(results)}})

@trains_bp.get("/trains/<train_id>")
def train_detail(train_id):
    trains = load_json(DATA_DIR / "trains.json", [])
    train = next((item for item in trains if item["id"] == train_id), None)
    if not train:
        return jsonify({"success": False, "error": {"code": "NOT_FOUND", "message": "Train was not found."}}), 404
    stations = station_lookup()
    item = dict(train)
    item["source_station"] = stations.get(train["source"])
    item["destination_station"] = stations.get(train["destination"])
    return jsonify({"success": True, "data": item})
