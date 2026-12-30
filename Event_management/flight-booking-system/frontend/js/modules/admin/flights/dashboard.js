import {$,icon,button} from '../../../components/ui.js'
import {esc,today,day,states,title,badge,stamp,zone,money} from '../../../utils/format.js'
import {details,route,flightName} from './flights.js'

function metric(label,symbol,values,href,format=String){
 const max=Math.max(...values,1),min=Math.min(...values,0)
 const points=values.map((v,i)=>[i*16,32-(v-min)*29/(max-min)])
 let path='M'+points[0]
 points.slice(1).forEach(([x,y],i)=>path+=' C'+(x-8)+' '+points[i][1]+' '+(x-8)+' '+y+' '+x+' '+y)
 return `<a class="card metric ${symbol}" href="${href}" title="Daily totals over the last seven days, IST">
 <span class="tile">${icon(symbol)}</span>${label}
 <strong>${format(values.at(-1))}</strong>
 <svg class="trend" viewBox="0 0 98 40" role="img" aria-label="Last seven days: ${values.map(format).join(', ')}">
 <defs><linearGradient id="${symbol}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
 <path d="${path} V40 H0Z" fill="url(#${symbol})"/><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></a>`
}
export function activity(rows){
 return rows.slice(0,5).map(a=>`<button class="event" data-action="audit:${esc(a.id)}"><span class="tile">${icon('audit')}</span><span>${esc(a.action)} · ${esc(a.target_id)}<small>${esc(a.actor_id)} · ${stamp(a.at)} IST</small></span>${icon('right')}</button>`).join('')||'<p>No activity yet.</p>'
}
export function dashboard(db,url){
 const date=today(), days=Array.from({length:7},(_,i)=>day(Date.now()-(6-i)*86400000))
 const flights=db.flights.filter(f=>f.status!=='cancelled')
 const departures=flights.filter(f=>details(db,f).date===date).sort((a,b)=>Date.parse(a.departure_at)-Date.parse(b.departure_at))
 const bookings=days.map(d=>db.bookings.filter(b=>day(b.created_at)===d))
 const total=db.bookings.length
 let offset=0
 const breakdown=states.map(s=>{
   const count=db.bookings.filter(b=>b.status===s).length
   const size=100*count/(total||1)
   const start=offset
   offset+=size
   return {s,count,size,start}
 })
 const all=(page,query='')=>`<a href="${url(page)+query}">View all ${icon('arrow')}</a>`
 $('#main').innerHTML=`<section class="hero">
 <div class="today">${icon('calendar')}${new Date().toLocaleDateString('en-GB',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
 <h1>Flight dashboard</h1>
 <div class="actions">${button('Add flight','add','plus','light')}${button('Export report','report','download','outline')}</div>
 </section>
 <div class="metrics">
 ${metric('Departures today','flights',days.map(d=>flights.filter(f=>details(db,f).date===d).length),url('flights')+'?date='+date)}
 ${metric('Bookings today','bookings',bookings.map(rows=>rows.length),url('bookings')+'?date='+date)}
 ${metric('Passengers today','people',bookings.map(rows=>rows.reduce((n,b)=>n+b.passengers.length,0)),url('bookings')+'?date='+date)}
 ${metric('Revenue today','rupee',bookings.map(rows=>rows.reduce((n,b)=>n+(b.status==='confirmed'?b.amount:0),0)),url('bookings')+'?status=confirmed&date='+date,money)}
 </div>
 <div class="overview">
 <section class="card board"><header><h2>Today’s departures</h2>${all('flights','?date='+date)}</header>
 <div class="board-head"><span>Flight</span><span>Route</span><span>Time · local</span><span>Status</span></div>
 ${departures.slice(0,5).map(f=>`<div class="board-row">${flightName(db,f)}${route(db,f)}<strong>${details(db,f).time}</strong>${badge(f.status)}</div>`).join('')||'<p class="empty">No departures today.</p>'}</section>
 <section class="card summary"><header><h2>Booking status</h2>${all('bookings')}</header>
 <div class="donut"><svg viewBox="0 0 120 120" aria-hidden="true">
 ${breakdown.map(({s,size,start})=>`<circle class="${s}" cx="60" cy="60" r="51" pathLength="100" stroke-dasharray="${Math.max(0,size-(size===100?0:.7))} 100" stroke-dashoffset="-${start}"/>`).join('')}</svg>
 <strong>${total}</strong><small>Total bookings</small></div>
 ${breakdown.map(({s,count,size})=>`<a class="legend" href="${url('bookings')}?status=${s}"><i class="${s}"></i>${title(s)}<strong>${count}</strong><span>${Math.round(size)}%</span></a>`).join('')}</section>
 </div>
 <section class="card recent"><header><h2>Recent activity</h2>${all('audit')}</header>${activity(db.audit)}</section>`
}
