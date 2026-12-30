import {$,button,icon,options} from '../../components/ui.js'
import {esc,money,find,local} from '../../utils/format.js'
import {fare,optionsFor} from './inventory.js'
import {pretty,shift,city,routes,legName,pages,calendar} from './planner.js'
import {bindWatch} from './watches.js'

const duration=f=>Math.round((Date.parse(f.arrival_at)-Date.parse(f.departure_at))/60000)
const elapsed=m=>Math.floor(m/60)+'h '+m%60+'m'
const clock=(db,id,time)=>local(time,find(db.airports,id).timezone)
const period=hour=>hour<12?'am':hour<18?'pm':'late'
const times=[['','Any time'],['am','Before noon'],['pm','12:00 – 17:59'],['late','18:00 onwards']]

export function segment(db,f){
  const airline=find(db.airlines,f.airline_id)
  const partner=f.parts&&find(db.airlines,f.parts[1].airline_id)
  const stop=(id,at)=>{
    const [date,time]=clock(db,id,at).split('T')
    return `<div class="stop"><strong>${time}</strong>${city(db,id)} · ${esc(find(db.airports,id).iata)}
      <small>${pretty(date,{day:'numeric',month:'short'})}</small></div>`
  }
  return `<div class="segment">
    <div class="airline"><span class="tile">${esc(airline.code)}</span>
      <div><strong>${esc(airline.name)}${partner&&partner.id!==airline.id?' + '+esc(partner.name):''}</strong><small>${esc(f.flight_no)}${partner?' / '+esc(f.parts[1].flight_no):''} · ${esc(f.cabin_class)}</small></div></div>
    <div class="times">
      ${stop(f.origin_id,f.departure_at)}
      <span class="duration">${elapsed(duration(f))}<span>${icon('flights')}</span>${f.parts?'1 stop':'Non-stop'}</span>
      ${stop(f.destination_id,f.arrival_at)}
    </div>
  </div>`
}

function offer(db,f,count,subtotal){
  const airport=id=>find(db.airports,id)
  const price=fare(f)
  const remaining=Math.min(...(f.parts||[f]).map(r=>r.total_seats-r.booked_seats))
  const via=f.parts?.[0].destination_id
  const place=id=>esc(airport(id).name)+' · '+esc(airport(id).timezone)
  return `<article class="card offer">
    ${segment(db,f)}
    <div class="cost"><strong>${money(price)}</strong>
      <small>${count>1?money(price*count)+' for '+count:'per person'}</small></div>
    <button class="primary" data-action="select" data-id="${esc(f.id)}" data-connection="${esc(f.parts?.[1].id)}">Select ${icon('right')}</button>
    ${via?`<p class="layover">Self-transfer in ${city(db,via)} (${esc(airport(via).iata)}) · ${elapsed(f.wait)} layover · Separate tickets</p>`:''}
    <details class="fare-info"><summary>Flight &amp; fare details <span>${f.status==='delayed'?'Delayed · ':''}${remaining} seats left</span></summary>
      ${via?f.parts.map(part=>segment(db,part)).join(''):''}
      <div>
        <div><small>Departure airport</small>${place(f.origin_id)}</div>
        <div><small>Arrival airport</small>${place(f.destination_id)}</div>
        <div><small>Base fare + taxes per person</small>${money(f.base_fare)} + ${money(f.taxes)}</div>
        <div><small>${subtotal?'Total with previous flights':'Flight total'} · ${count} adult${count===1?'':'s'}</small><strong>${money(price*count+subtotal)}</strong></div>
      </div>
    </details>
  </article>`
}

export function results(db,q,index,legs,chooseDay){
  const plan=routes(q)
  const route=plan[index]
  const {from,to,date,count}=route
  const earlier=legs.slice(0,index)
  const after=index?Date.parse(earlier.at(-1).arrival_at):0
  const subtotal=earlier.reduce((sum,f)=>sum+fare(f)*count,0)
  const allowStops=plan.length===1
  const rows=optionsFor(db,route,allowStops,after)
  const airlines=[...new Set(rows.flatMap(f=>(f.parts||[f]).map(r=>r.airline_id)))].map(id=>[id,find(db.airlines,id).name])
  const min=clock(db,from,after||Date.now()).slice(0,10)
  const dates=Array.from({length:5},(_,i)=>shift(date,i-2))
  const maximum=Math.ceil(Math.max(0,...rows.map(fare))/100)
  const longest=Math.max(0,...rows.map(duration))
  const controls=(label,name,items)=>`<label>${label}<select name="${name}">${options(items)}</select></label>`
  const range=(label,name,value)=>`<label>${label}<output for="${name}"></output>
    <input type="range" name="${name}" id="${name}" min="0" max="${value}" value="${value}"></label>`
  $('#main').innerHTML=`<div class="wrap journey results">
    <div class="heading"><div><small>${allowStops?'One way':legName(q,index)+' · '+(index+1)+' of '+plan.length} · ${count} adult${count>1?'s':''} · ${esc(q.cabin)}</small>
      <h1>${city(db,from)} ${icon('arrow')} ${city(db,to)}</h1></div>
      <div class="actions">${button('Track fare','watch','bell','secondary')}
      <a href="#search" class="secondary">${icon('edit')}Edit search</a></div></div>
    ${index?`<div class="chosen">${earlier.map((f,i)=>`<a href="#${pages[i]}">${esc(f.flight_no)} · ${pretty(plan[i].date)} ${icon('edit')}</a>`).join('')}<strong>Subtotal ${money(subtotal)}</strong></div>`:''}
    <div class="fare-tools">
      <div class="date-strip">${dates.map(d=>{
        const fares=optionsFor(db,{...route,date:d},allowStops,after).map(fare)
        return `<button data-action="day" data-date="${d}" aria-pressed="${d===date}" ${d<min?'disabled':''}>
          ${pretty(d,{weekday:'short',day:'numeric',month:'short'})}<strong>${fares.length?money(Math.min(...fares)):'—'}</strong></button>`
      }).join('')}</div>
      ${button('Fare calendar','calendar','calendar','plain')}
    </div>
    <div class="result-grid">
      <button class="secondary filter-toggle" aria-expanded="false" aria-controls="filters">Filters ${icon('down')}</button>
      <form class="card filters" id="filters">
        <div class="heading"><h2>Filters</h2>${button('Reset','reset','','plain')}</div>
        ${allowStops?controls('Stops','stops',[['','Any stops'],['direct','Non-stop'],['via','1 stop']]):''}
        ${controls('Airline','airline',[['','All airlines'],...airlines])}
        ${controls('Departure','period',times)}
        ${controls('Arrival','arrival',times)}
        ${range('Max fare per adult','ceiling',maximum)}
        ${range('Max flight time','lengthLimit',longest)}
      </form>
      <section class="stack">
        <div id="ranking" aria-label="Compare fares"></div>
        <div class="heading"><p id="found" role="status"></p>
          ${controls('Sort by','sort',[['best','Best match'],['fare','Lowest price'],['duration','Shortest flight'],['time','Earliest departure'],['arrival','Earliest arrival']])}</div>
        <div class="offers"></div>
      </section>
    </div>
  </div>`
  const filters=$('.filters')
  const toggle=$('.filter-toggle')
  toggle.onclick=()=>toggle.setAttribute('aria-expanded',toggle.getAttribute('aria-expanded')==='false')
  const {airline,period:depart,arrival,ceiling,lengthLimit}=filters.elements
  const order=$('[name=sort]')
  const ranks={fare,duration,time:f=>Date.parse(f.departure_at),arrival:f=>Date.parse(f.arrival_at)}
  // Score relative price and travel time on comparable scales.
  const lowest=Math.max(1,Math.min(...rows.map(fare)))
  const shortest=Math.max(1,Math.min(...rows.map(duration)))
  ranks.best=f=>.6*fare(f)/lowest+.4*duration(f)/shortest
  const compare=key=>(a,b)=>ranks[key](a)-ranks[key](b)||fare(a)-fare(b)||duration(a)-duration(b)
  function draw(){
    $('[for=ceiling]').textContent=money(ceiling.value*100)
    $('[for=lengthLimit]').textContent=elapsed(Number(lengthLimit.value))
    const filtered=rows.filter(f=>{
      const start=clock(db,from,f.departure_at).slice(11,13)
      const end=clock(db,to,f.arrival_at).slice(11,13)
      const stops=filters.elements.stops?.value
      return (!stops||stops===(f.parts?'via':'direct'))&&(!airline.value||(f.parts||[f]).some(r=>r.airline_id===airline.value))&&(!depart.value||period(start)===depart.value)
        &&(!arrival.value||period(end)===arrival.value)&&fare(f)<=ceiling.value*100&&duration(f)<=lengthLimit.value
    }).sort(compare(order.value))
    $('#ranking').innerHTML=filtered.length?[
      ['best','Best match','star'],['fare','Cheapest','rupee'],['duration','Fastest','speed']
    ].map(([key,label,symbol])=>{
      const top=[...filtered].sort(compare(key))[0]
      return `<button data-rank="${key}" aria-pressed="${order.value===key}"><span>${icon(symbol)}${label}</span>
        <strong>${money(fare(top))}</strong><small>${elapsed(duration(top))}</small></button>`
    }).join(''):''
    $('#found').textContent=filtered.length+(filtered.length===1?' flight':' flights')+' · '+pretty(date)+' · Local times · Tax included'
    $('.offers').innerHTML=filtered.map(f=>offer(db,f,count,subtotal)).join('')||`<div class="card empty">
      <h2>No flights found</h2><p>${rows.length?'Reset the filters to see all departures.':index?'Choose a date after your previous flight arrives.':'Try the fare calendar or search a route through Delhi.'}</p>
      <a href="#search">Change search</a></div>`
  }
  filters.oninput=e=>{if(e.target.type==='range')draw()}
  filters.onchange=draw
  filters.onsubmit=e=>e.preventDefault()
  order.onchange=draw
  $('#ranking').onclick=e=>{
    const el=e.target.closest('button')
    if(!el)return
    order.value=el.dataset.rank
    draw()
    $(`[data-rank="${order.value}"]`).focus({preventScroll:true})
  }
  $('[data-action=reset]').onclick=()=>{filters.reset();order.value='best';draw()}
  $('[data-action=calendar]').onclick=()=>calendar(db,route,after,chooseDay,allowStops)
  bindWatch(db,route)
  draw()
  const strip=$('.date-strip')
  strip.scrollLeft=(strip.scrollWidth-strip.clientWidth)/2
}
