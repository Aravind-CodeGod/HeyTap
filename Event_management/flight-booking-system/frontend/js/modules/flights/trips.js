import {$,button,field,modal,toast,options} from '../../components/ui.js'
import {badge,esc,money,stamp,find,matches,states,next} from '../../utils/format.js'
import {cancelTrip,demo} from '../../api.js'
import {segment} from './results.js'
import {seatLabel} from './checkout.js'

export function trips(db,tripId,refresh){
  const records=db.mine??db.bookings
  const legs=tripId?records.filter(b=>b.trip_id===tripId).reverse():records
  const main=$('#main')
  const confirmed=legs.length&&legs.every(b=>b.status==='confirmed')
  const title=tripId?(confirmed?'Demo booking confirmed':'Trip details'):'My bookings'
  main.innerHTML=`<div class="wrap journey">
    <div class="heading"><h1>${title}</h1>${tripId?button('Print itinerary','print','download','secondary'):'<a class="primary" href="#search">Find flights</a>'}</div>
    <p>Demo only · No payment or valid ticket. All flight times are local.</p>
    ${tripId?'':`<div class="filters">
      <label>Search<input type="search" placeholder="Reference, route or name"></label>
      <label>Status<select>${options([['','All statuses'],...states])}</select></label>
    </div>`}
    <div class="stack" id="tickets"></div>
    ${tripId?'<a class="back" href="#bookings">View all bookings</a>':''}
  </div>`
  function draw(){
    const query=$('.filters input')?.value||''
    const status=$('.filters select')?.value
    $('#tickets').innerHTML=legs.map(b=>{
      const f=find(db.flights,b.flight_id)
      const stops=[f.origin_id,f.destination_id].map(id=>find(db.airports,id))
      if((status&&b.status!==status)||!matches(query,b.reference,f.flight_no,...stops.flatMap(a=>[a.city,a.iata]),...b.passengers.map(p=>p.name)))return ''
      const canCancel=next[b.status].length&&Date.parse(f.departure_at)>Date.now()
      return `<article class="card itinerary ticket">
        <div class="heading"><h2>${['multi_city','connection'].includes(b.trip_type)?'Flight '+(b.leg_index+1)+' · ':''}${esc(b.reference)}</h2>${badge(b.status)}</div>
        ${b.trip_type==='connection'?'<small>Self-transfer · Separate booking for each flight</small>':''}
        ${f.status==='cancelled'?'<p class="notice">This flight was cancelled by the airline. Check your booking status separately.</p>':''}
        ${segment(db,f)}
        ${b.passengers.map((p,i)=>'<div class="assignment">'+seatLabel(p,b.seats[i])+'</div>').join('')}
        <div class="assignment">Fare including ${money(b.taxes*b.passengers.length)} tax <strong>${money(b.amount)}</strong></div>
        <details><summary>Status history</summary>${b.status_history.map(h=>`<p>${stamp(h.at)} IST · ${esc(h.status)} ${esc(h.reason)}</p>`).join('')}</details>
        <div class="heading">
          ${tripId?'':`<a href="#trip/${esc(b.trip_id)}">View itinerary</a>`}
          ${canCancel?button('Cancel booking','cancel:'+b.reference,'','plain destructive'):''}
        </div>
      </article>`
    }).join('')||`<section class="card empty"><h2>${records.length?'No matching bookings':'No bookings yet'}</h2>
      <p>${records.length?'Review your search or filter.':'Bookings you make in this '+(demo?'tab':'browser')+' will appear here.'}</p><a href="#search">Search flights</a></section>`
  }
  if(!tripId)$('.filters').oninput=draw
  else $('[data-action=print]').onclick=()=>window.print()
  $('#tickets').onclick=e=>{
    const action=e.target.closest('button')?.dataset.action
    if(!action?.startsWith('cancel:'))return
    const reference=action.split(':')[1]
    modal('Cancel '+reference+'?',`<p>Only this flight will be cancelled for all its passengers. Other flights on this trip will stay booked.</p>
      ${field('Reason for cancellation','reason','','text','maxlength="150"')}`,'Cancel booking',async ({reason})=>{
      await cancelTrip(reference,reason)
      await refresh()
      toast('Demo booking cancelled')
    },true)
  }
  draw()
}
