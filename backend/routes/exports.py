from flask import Blueprint, current_app, jsonify, Response, request
from backend.exports.csv_export import build_csv
from backend.routes.api import current_user

exports = Blueprint('exports', __name__, url_prefix='/api/exports')
DATASETS = {
 'users':('users',['id','name','email','role','created_at','active']),
 'flight-bookings':('bookings',['reference','user_id','item_title','name','email','phone','quantity','total','currency','status','payment_status','created_at']),
 'bus-bookings':('bookings',['reference','user_id','item_title','name','email','phone','quantity','total','currency','status','payment_status','created_at']),
 'train-bookings':('bookings',['reference','user_id','item_title','name','email','phone','quantity','total','currency','status','payment_status','created_at']),
 'event-bookings':('bookings',['reference','user_id','item_title','name','email','phone','seats','quantity','total','currency','status','payment_status','created_at']),
 'movie-bookings':('bookings',['reference','user_id','item_title','name','email','phone','quantity','total','currency','status','payment_status','created_at']),
 'accommodation-bookings':('bookings',['reference','user_id','item_title','name','email','phone','quantity','total','currency','status','payment_status','created_at']),
 'payments':('payments',['id','booking_reference','user_id','amount','currency','status','provider_reference','created_at']),
 'booking-history':('booking_history',['id','booking_id','reference','user_id','category','action','status','created_at'])
}
@exports.get('/<dataset>.csv')
def download(dataset):
    user = current_user()
    if not user: return jsonify({'message':'Sign in required.'}), 401
    if user['role'] != 'admin': return jsonify({'message':'Administrator access required.'}), 403
    if dataset not in DATASETS: return jsonify({'message':'Unknown export dataset.'}), 404
    store = current_app.extensions['store']; store_name, fields = DATASETS[dataset]
    rows = store.read(store_name,[])
    if store_name == 'bookings':
        category = {'flight-bookings':'flights','bus-bookings':'buses','train-bookings':'trains','event-bookings':'events','movie-bookings':'movies','accommodation-bookings':'accommodation'}[dataset]
        rows = [r for r in rows if r.get('category') == category]
    status = request.args.get('status', '').strip().lower()
    email = request.args.get('email', '').strip().lower()
    start = request.args.get('from', '').strip()
    end = request.args.get('to', '').strip()
    if status: rows = [r for r in rows if str(r.get('status','')).lower() == status]
    if email: rows = [r for r in rows if str(r.get('email','')).lower() == email]
    if start: rows = [r for r in rows if str(r.get('created_at',''))[:10] >= start]
    if end: rows = [r for r in rows if str(r.get('created_at',''))[:10] <= end]
    return Response(build_csv(rows, fields), mimetype='text/csv; charset=utf-8', headers={'Content-Disposition':f'attachment; filename="heytap-{dataset}.csv"'})
