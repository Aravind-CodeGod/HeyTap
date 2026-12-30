import tempfile
import unittest
from pathlib import Path
from backend.storage.json_store import JSONStore
from backend.services.booking_service import BookingService, SeatConflict
from backend.exports.csv_export import build_csv
from backend.services.auth_service import AuthService

class StorageTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); root=Path(self.tmp.name)
        self.store=JSONStore(root/'data',root/'backups')
    def tearDown(self): self.tmp.cleanup()
    def test_atomic_update_and_backup(self):
        self.store.write('records',[{'value':1}])
        self.store.update('records',[],lambda rows: rows.append({'value':2}))
        self.assertEqual(self.store.read('records',[]),[{'value':1},{'value':2}])
        self.assertTrue((self.store.backup_dir/'records.json.bak').exists())
    def test_corrupt_file_recovers_from_backup(self):
        self.store.write('records',[{'value':'safe'}])
        self.store.write('records',[{'value':'new'}])
        (self.store.data_dir/'records.json').write_text('{broken',encoding='utf-8')
        self.assertEqual(self.store.read('records',[]),[{'value':'safe'}])
    def test_csv_quotes_commas_and_keeps_utf8(self):
        data=build_csv([{'name':'Kochi, Kerala','status':'pending'}],['name','status'])
        self.assertIn('Kochi, Kerala',data)
        self.assertIn('\ufeff',data)

class BookingServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); root=Path(self.tmp.name)
        self.store=JSONStore(root/'data',root/'backups'); self.service=BookingService(self.store)
        self.user={'id':'user-1','name':'Demo User','email':'demo@example.com','role':'user'}
        self.item={'id':'evt-401','category':'events','title':'Live Music Night','price':799,'seat_map':True}
    def tearDown(self): self.tmp.cleanup()
    def test_event_seat_conflict_and_cancel(self):
        first, created=self.service.create(self.user,{'phone':'9876543210','seats':['A1'],'submissionKey':'submit-key-001'},self.item)
        self.assertTrue(created)
        duplicate, created=self.service.create(self.user,{'phone':'9876543210','seats':['A1'],'submissionKey':'submit-key-001'},self.item)
        self.assertFalse(created); self.assertEqual(duplicate['reference'],first['reference'])
        with self.assertRaises(SeatConflict): self.service.create(self.user,{'phone':'9876543210','seats':['A1'],'submissionKey':'submit-key-002'},self.item)
        self.service.cancel(self.user,first['reference'])
        second, created=self.service.create(self.user,{'phone':'9876543210','seats':['A1'],'submissionKey':'submit-key-003'},self.item)
        self.assertTrue(created); self.assertNotEqual(first['reference'],second['reference'])


class AuthServiceTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); root=Path(self.tmp.name)
        self.store=JSONStore(root/'data',root/'backups'); self.auth=AuthService(self.store,'admin@example.com')
    def tearDown(self): self.tmp.cleanup()
    def test_password_hashing_and_admin_role(self):
        user=self.auth.register({'name':'Admin Demo','email':'admin@example.com','password':'LongSecurePassword123'})
        stored=self.store.read('users',[])[0]
        self.assertEqual(user['role'],'admin')
        self.assertNotIn('password',stored)
        self.assertTrue(stored['password_hash'].startswith('pbkdf2_sha256$'))
        self.assertEqual(self.auth.login('admin@example.com','LongSecurePassword123')['id'],user['id'])
        with self.assertRaises(ValueError): self.auth.login('admin@example.com','wrong-password')
    def test_duplicate_email_rejected(self):
        payload={'name':'Demo','email':'demo@example.com','password':'LongSecurePassword123'}
        self.auth.register(payload)
        with self.assertRaises(ValueError): self.auth.register(payload)

    def test_branch_account_has_separate_branch_identity(self):
        user=self.auth.register({'name':'Branch Manager','email':'branch@example.com','password':'LongSecurePassword123','accountType':'branch','branchName':'Kochi Central'})
        self.assertEqual(user['role'],'branch')
        self.assertEqual(user['branch_name'],'Kochi Central')
        self.assertTrue(user['branch_id'])
        self.assertNotIn('password_hash',user)

if __name__=='__main__': unittest.main()
