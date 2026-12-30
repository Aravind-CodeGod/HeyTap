import {table} from '../../../components/table.js'
import {field,button,modal,icon} from '../../../components/ui.js'
import {esc,local,instant,find,money,matches,badge} from '../../../utils/format.js'

const statuses=['scheduled','delayed','departed','cancelled']
const choices=(rows,key)=>rows.map(r=>[r.id,r[key]+' · '+r.name])
export function details(db,r){
 const from=find(db.airports,r.origin_id),to=find(db.airports,r.destination_id),airline=find(db.airlines,r.airline_id)
 return {from,to,airline,date:local(r.departure_at,from.timezone).slice(0,10),time:local(r.departure_at,from.timezone).slice(11)}
}
export function route(db,r){
 const {from,to}=details(db,r)
 return `<span class="route">${esc(from.iata)}${icon('arrow')}${esc(to.iata)}</span>`
}
export function flightName(db,r){
 const {airline}=details(db,r)
 return `<button class="flight plain" data-action="viewflight:${esc(r.id)}"><span class="carrier c${esc(airline.code)}">${esc(airline.code)}</span><span>${esc(r.flight_no)}<small>${esc(airline.name)}</small></span></button>`
}
export function flightCSV(db,rows){
 return ['flights','Flights',()=>[['flight_no','airline','origin','destination','departure_at','arrival_at','cabin_class','total_seats','booked_seats','base_fare_paise','taxes_paise','currency','status'],...rows.map(r=>{
 const {from,to,airline}=details(db,r)
 return [r.flight_no,airline.name,from.iata,to.iata,r.departure_at,r.arrival_at,r.cabin_class,r.total_seats,r.booked_seats,r.base_fare,r.taxes,r.currency,r.status]
 })]]
}
export function flights(db,initial){
 const airports=choices(db.airports,'iata')
 return table({heading:'Flights',add:'Add flight',initial,placeholder:'Search flights',datasets:rows=>[flightCSV(db,rows)],
 filters:[['origin_id','From',airports],['destination_id','To',airports],['airline_id','All airlines',choices(db.airlines,'code')],['status','All statuses',statuses],['date','Departure']],
 columns:['Flight','Route','Departure · local','Cabin','Booked','Fare incl. tax','Status','Actions'],rows:[...db.flights].sort((a,b)=>Number(a.status==='departed')-Number(b.status==='departed')),
 match:(r,f)=>{
 const {from,to,airline,date}=details(db,r)
 return matches(f.q,r.flight_no,from.city,to.city,from.iata,to.iata,airline.name)&&(!f.date||date===f.date)&&['origin_id','destination_id','airline_id','status'].every(k=>!f[k]||r[k]===f[k])
 },
 render:r=>{
 const {date,time}=details(db,r)
 return [flightName(db,r),route(db,r),date+' · '+time,esc(r.cabin_class),esc(r.booked_seats)+' / '+esc(r.total_seats),money(r.base_fare+r.taxes),badge(r.status),button(r.status==='cancelled'?'View':'Edit',(r.status==='cancelled'?'viewflight:':'edit:')+r.id,'','plain')]
 }})
}
export function viewFlight(db,r){
 const {from,to,airline}=details(db,r)
 modal(r.flight_no,`<p>${esc(airline.name)} · ${esc(r.cabin_class)} ${badge(r.status)}</p>
 <h3>${route(db,r)}</h3>`+[from,to].map((a,i)=>`<p>${esc(a.city)} · ${local(i?r.arrival_at:r.departure_at,a.timezone).replace('T',' ')} (${esc(a.timezone)})</p>`).join('')+
 `<p>${esc(r.booked_seats)} of ${esc(r.total_seats)} seats booked</p><p>Base fare ${money(r.base_fare)} + taxes ${money(r.taxes)}</p>`+
 (r.status==='cancelled'?'':button('Edit flight','edit:'+r.id,'edit')))
}
export function editFlight(db,r,save){
 const active=(rows,key,current)=>choices(rows.filter(a=>a.active||a.id===current),key)
 const time=(key,id)=>r.id?local(r[key],find(db.airports,id).timezone):''
 const airports=id=>[['','Select airport'],...active(db.airports,'iata',id)]
 const fare=(label,key)=>field(label+' (₹)',key,r.id?r[key]/100:'','number','min="0" max="99999999" step=".01"')
 modal(r.id?'Edit flight':'Add flight','<div class="fields">'+
 field('Flight number','flight_no',r.flight_no,'text','maxlength="12" placeholder="6E 201"')+
 field('Airline','airline_id',r.airline_id,[['','Select airline'],...active(db.airlines,'code',r.airline_id)])+
 field('From','origin_id',r.origin_id,airports(r.origin_id))+field('To','destination_id',r.destination_id,airports(r.destination_id))+
 field('Departure · local','departure_at',time('departure_at',r.origin_id),'datetime-local')+
 field('Arrival · local','arrival_at',time('arrival_at',r.destination_id),'datetime-local')+
 field('Cabin class','cabin_class',r.cabin_class,['Economy','Premium economy','Business','First'])+
 field('Total seats','total_seats',r.total_seats,'number',`min="${r.booked_seats||0}" max="1000"`)+
 fare('Base fare','base_fare')+fare('Taxes','taxes')+field('Status','status',r.status,statuses.slice(0,-1))+'</div>'+
 (r.id?button('Cancel flight','cancel:'+r.id,'','plain destructive'):''),
 r.id?'Save changes':'Add flight',async data=>{
 if(data.origin_id===data.destination_id) throw Error('Choose different airports.')
 data.departure_at=instant(data.departure_at,find(db.airports,data.origin_id).timezone)
 data.arrival_at=instant(data.arrival_at,find(db.airports,data.destination_id).timezone)
 if(data.arrival_at<=data.departure_at) throw Error('Arrival must be after departure in the selected time zones.')
 data.flight_no=data.flight_no.toUpperCase()
 if(db.flights.some(f=>f.id!==r.id&&f.flight_no===data.flight_no&&f.departure_at===data.departure_at)) throw Error('This departure already exists.')
 for(const key of ['base_fare','taxes']) data[key]=Math.round(Number(data[key])*100)
 data.currency='INR'
 data.total_seats=Number(data.total_seats)
 if(!r.id)data.booked_seats=0
 await save('flights',r.id,data)
 })
}
export function cancelFlight(r,save){
 modal('Cancel '+r.flight_no+'?',`<p>This removes the flight from the schedule. ${esc(r.booked_seats)} seats are booked. Review associated bookings separately.</p>`,'Cancel flight',()=>save('flights',r.id,{status:'cancelled'}),true)
}
