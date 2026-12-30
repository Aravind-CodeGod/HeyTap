from backend.services.catalog import all_items

def initialise_store(store):
    defaults = {'users':[], 'bookings':[], 'booking_history':[], 'payments':[], 'notifications':[], 'support_tickets':[], 'audit_log':[]}
    for name, value in defaults.items(): store.read(name, value)
    store.read('catalog', all_items())
