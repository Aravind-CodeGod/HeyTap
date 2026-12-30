"""Clearly labelled prototype inventory; not live provider availability."""
from copy import deepcopy

CATALOG = [
 {'id':'flt-101','category':'flights','title':'Kochi to Bengaluru','subtitle':'IndiGo · Non-stop · 1h 10m','from':'Kochi (COK)','to':'Bengaluru (BLR)','date':'2027-01-12','price':3499,'unit':'per traveller','tag':'Popular','description':'A sample domestic flight listing for demonstrating the HeyTap search and reservation flow.'},
 {'id':'flt-102','category':'flights','title':'Kochi to Mumbai','subtitle':'Air India Express · Non-stop · 2h 05m','from':'Kochi (COK)','to':'Mumbai (BOM)','date':'2027-01-14','price':5299,'unit':'per traveller','tag':'Good value','description':'Prototype flight listing. Provider confirmation is not connected.'},
 {'id':'bus-201','category':'buses','title':'Kochi to Bengaluru','subtitle':'KSRTC · Air-conditioned sleeper','from':'Ernakulam','to':'Bengaluru','date':'2027-01-12','price':1250,'unit':'per seat','tag':'Overnight','description':'Sample intercity bus service for the demonstration workflow.'},
 {'id':'bus-202','category':'buses','title':'Thiruvananthapuram to Kochi','subtitle':'Private operator · AC Seater','from':'Thiruvananthapuram','to':'Kochi','date':'2027-01-13','price':680,'unit':'per seat','tag':'Day trip','description':'Sample bus listing. This is not live operator inventory.'},
 {'id':'trn-301','category':'trains','title':'Ernakulam to Chennai','subtitle':'Express · 2A / 3A / Sleeper','from':'Ernakulam Jn','to':'Chennai Central','date':'2027-01-15','price':890,'unit':'from','tag':'Rail journey','description':'Illustrative train listing; no railway reservation provider is connected.'},
 {'id':'trn-302','category':'trains','title':'Kochi to Kozhikode','subtitle':'Intercity Express · Chair Car','from':'Ernakulam Jn','to':'Kozhikode','date':'2027-01-13','price':340,'unit':'from','tag':'Short trip','description':'Sample rail option for demonstrating search and booking management.'},
 {'id':'evt-401','category':'events','title':'Live Music Night','subtitle':'Concert · Grand Arena, Kochi','venue':'Grand Arena, Kochi','date':'2027-02-14','price':799,'unit':'per seat','tag':'Concert','seat_map':True,'description':'Keep the original concert seat booking experience in the Events module. Select seats A1–H12.'},
 {'id':'evt-402','category':'events','title':'Indie Sounds Festival','subtitle':'Music festival · Open Air Grounds','venue':'Open Air Grounds, Kochi','date':'2027-02-22','price':1199,'unit':'per pass','tag':'Festival','description':'A sample event listing. Reservation status remains pending until a real organiser integration exists.'},
 {'id':'mov-501','category':'movies','title':'The Grand Adventure','subtitle':'English · Action / Adventure','venue':'PVR Lulu, Kochi','date':'2027-01-12','price':220,'unit':'per ticket','tag':'Now showing','description':'Sample movie and theatre listing for a prototype ticket reservation.'},
 {'id':'mov-502','category':'movies','title':'Beyond the Horizon','subtitle':'Malayalam · Drama','venue':'Cinepolis, Kochi','date':'2027-01-13','price':180,'unit':'per ticket','tag':'Malayalam','description':'Sample movie listing. Showtimes and seat inventory are illustrative.'},
 {'id':'stay-601','category':'accommodation','title':'Harbour View Stay','subtitle':'Boutique hotel · Fort Kochi','venue':'Fort Kochi, Kerala','date':'2027-01-20','price':3200,'unit':'per night','tag':'Guest favourite','description':'Sample accommodation property. No hotel inventory provider is connected.'},
 {'id':'stay-602','category':'accommodation','title':'Hilltop Retreat','subtitle':'Nature stay · Munnar','venue':'Munnar, Kerala','date':'2027-01-20','price':4800,'unit':'per night','tag':'Scenic','description':'Prototype stay listing with illustrative nightly pricing.'},
]

def all_items(): return deepcopy(CATALOG)
def get_item(item_id): return next((deepcopy(x) for x in CATALOG if x['id'] == item_id), None)
