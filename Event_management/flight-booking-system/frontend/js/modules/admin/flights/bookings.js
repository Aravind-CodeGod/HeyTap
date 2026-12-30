import {table} from '../../../components/table.js'
import {button,field,modal} from '../../../components/ui.js'
import {esc,matches,day,stamp,money,badge,next,states,find} from '../../../utils/format.js'
import {route} from './flights.js'
const names=r=>r.passengers.map(p=>typeof p==='string'?p:p.name)
export function bookingCSV(db,rows){
 return [
 ['bookings','Bookings',()=>[['reference','flight_no','passengers','amount_paise','status','created_at'],...rows.map(r=>[r.reference,find(db.flights,r.flight_id).flight_no,names(r).join(', '),r.amount,r.status,r.created_at])]],
 ['booking_history','Booking history',()=>[['reference','status','at','reason'],...rows.flatMap(r=>r.status_history.map(h=>[r.reference,h.status,h.at,h.reason]))]]
 ]
}
export function bookings(db,initial){
 const flight=r=>find(db.flights,r.flight_id)
 table({heading:'Bookings',initial,placeholder:'Reference, passenger or flight',datasets:rows=>bookingCSV(db,rows),
 filters:[['status','All statuses',states],['date','Booked on · IST']],
 columns:['Reference','Passenger','Flight','Booked · IST','Amount','Status','Actions'],
 rows:[...db.bookings].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)),
 match:(r,f)=>matches(f.q,r.reference,...names(r),flight(r).flight_no)&&(!f.date||day(r.created_at)===f.date)&&(!f.status||f.status===r.status),
 render:r=>[button(r.reference,'booking:'+r.id,'','plain'),esc(names(r)[0])+(names(r).length>1?' +'+(names(r).length-1):''),esc(flight(r).flight_no),stamp(r.created_at),money(r.amount),badge(r.status),button('View','booking:'+r.id,'right','plain')]})
}
const labels={confirmed:'Confirm demo booking',cancelled:'Cancel booking',failed:'Mark failed'}
export function booking(db,r){
 const f=find(db.flights,r.flight_id)
 const count=r.passengers.length
 const taxes=(r.taxes??f.taxes)*count
 modal('Booking '+r.reference,`<p>${badge(r.status)} · Demonstration booking</p>
 <h3>${esc(f.flight_no)} · ${route(db,f)}</h3><p>${stamp(f.departure_at)} IST</p>
 <h3>Passengers</h3><p>${names(r).map((name,i)=>esc(name)+(r.seats?.[i]?' · Seat '+esc(r.seats[i]):'')).join('<br>')}</p>
 <h3>Fare breakdown</h3>
 <p>Base fare × ${count} · ${money(r.amount-taxes)}<br>Taxes · ${money(taxes)}<br><strong>Total · ${money(r.amount)}</strong></p>
 <h3>Status history</h3>`+r.status_history.map(h=>`<p>${badge(h.status)} ${stamp(h.at)} IST<br>${esc(h.reason)}</p>`).join('')+
 '<div class="actions">'+next[r.status].filter(s=>s!=='confirmed'||f.status!=='cancelled').map(s=>button(labels[s],'status:'+r.id+':'+s,'',s==='confirmed'?'primary':'secondary')).join('')+'</div>')
}
export function setStatus(r,status,save){
 if(!next[r.status].includes(status))return
 const release=status!=='confirmed'
 modal(labels[status]+'?',`<p>${esc(r.reference)} · ${release?'This releases the held seats and cannot be undone.':'This is a demonstration confirmation only.'}</p>`+
 (release?field('Reason','reason','','text','maxlength="250"'):''),labels[status],data=>save('bookings',r.id,{status,...data}),release)
}
