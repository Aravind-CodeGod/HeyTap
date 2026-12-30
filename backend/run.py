from backend.app import app
if __name__ == '__main__':
    print('HeyTap is running at http://127.0.0.1:5000')
    print('Prototype mode: listings are sample data; provider bookings and payments are not connected.')
    app.run(host='127.0.0.1', port=5000, debug=False)
