import tempfile
import unittest
from pathlib import Path
from backend.app import create_app

class HeyTapTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        root = Path(self.tmp.name)
        self.app = create_app({'TESTING':True,'SECRET_KEY':'test-secret','DATA_DIR':root/'data','BACKUP_DIR':root/'backups','ADMIN_EMAIL':'admin@example.com'})
        self.client = self.app.test_client()
        with self.client as c:
            data = c.get('/api/session').get_json()
            self.csrf = data['csrfToken']

    def tearDown(self): self.tmp.cleanup()

    def post(self, url, data):
        return self.client.post(url, json=data, headers={'X-CSRF-Token':self.csrf})

    def register(self, email='user@example.com'):
        response = self.client.post('/api/register', json={'name':'Test User','email':email,'password':'CorrectHorseBattery9!'}, headers={'X-CSRF-Token':self.csrf})
        self.assertEqual(response.status_code,201,response.get_json())
        self.csrf = response.get_json()['csrfToken']
        return response.get_json()['user']

    def test_health_and_catalog(self):
        self.assertEqual(self.client.get('/api/health').status_code,200)
        data = self.client.get('/api/catalog?category=events').get_json()
        self.assertTrue(any(x['id']=='evt-401' for x in data['items']))

    def test_register_booking_and_history(self):
        self.register()
        response = self.post('/api/bookings',{'itemId':'evt-401','travellerName':'Test User','email':'user@example.com','phone':'9876543210','seats':['A1','A2'],'submissionKey':'integration-key-001'})
        self.assertEqual(response.status_code,201,response.get_json())
        booking = response.get_json()['booking']
        self.assertEqual(booking['status'],'pending')
        self.assertEqual(booking['seats'],['A1','A2'])
        self.assertEqual(len(self.client.get('/api/bookings').get_json()),1)

    def test_duplicate_event_seat_is_rejected(self):
        self.register()
        payload={'itemId':'evt-401','travellerName':'Test User','email':'user@example.com','phone':'9876543210','seats':['B4'],'submissionKey':'integration-key-002'}
        self.assertEqual(self.post('/api/bookings',payload).status_code,201)
        conflict_payload={**payload,'submissionKey':'integration-key-003'}
        self.assertEqual(self.post('/api/bookings',conflict_payload).status_code,409)

    def test_booking_requires_login_and_csrf(self):
        response=self.client.post('/api/bookings',json={'itemId':'evt-401'})
        self.assertEqual(response.status_code,403)
        self.assertEqual(self.client.get('/api/bookings').status_code,401)

    def test_admin_csv_export(self):
        user=self.register('admin@example.com')
        response=self.client.get('/api/exports/users.csv')
        self.assertEqual(user['role'],'admin')
        self.assertEqual(response.status_code,200)
        self.assertIn('text/csv',response.content_type)
        self.assertNotIn(b'password_hash',response.data)

    def test_non_admin_export_denied(self):
        self.register()
        self.assertEqual(self.client.get('/api/exports/users.csv').status_code,403)

    def test_logout_rotates_csrf_for_next_login(self):
        self.register()
        response=self.post('/api/logout',{})
        self.assertEqual(response.status_code,200)
        self.csrf=response.get_json()['csrfToken']
        login=self.client.post('/api/login',json={'email':'user@example.com','password':'CorrectHorseBattery9!'},headers={'X-CSRF-Token':self.csrf})
        self.assertEqual(login.status_code,200,login.get_json())

if __name__ == '__main__': unittest.main()
