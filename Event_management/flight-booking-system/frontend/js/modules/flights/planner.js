import {$,icon,modal,dialog,button,options} from '../../components/ui.js'
import {esc,find,money,local,day} from '../../utils/format.js'
import {available,fare,flightDate,optionsFor} from './inventory.js'

export const pages=['outbound','inbound','third','fourth']
export const shift=(date,n)=>day(Date.parse(date+'T00:00Z')+n*86400000)
export const pretty=(date,format={day:'numeric',month:'short',year:'numeric'})=>
  new Date(date+'T00:00Z').toLocaleDateString('en-GB',{...format,timeZone:'UTC'})
export const city=(db,id)=>esc(find(db.airports,id).city)
export const legName=(q,i)=>q.multi||q.connection?'Flight '+(i+1):i?'Return':'Outbound'

export function routes(q){
  const {from,to,date,count,cabin}=q
  const plan=[{from,to,date,count,cabin}]
  if(q.round)plan.push({from:to,to:from,date:q.back,count,cabin})
  for(const stop of q.multi||[])plan.push({...stop,from:plan.at(-1).to,count,cabin})
  return plan
}
export function setDate(q,index,date){
  if(index===0)q.date=date
  else if(q.round)q.back=date
  else q.multi[index-1].date=date
  if(q.back<q.date)q.back=shift(q.date,1)
  let last=q.date
  for(const stop of q.multi||[]){
    if(stop.date<last)stop.date=shift(last,1)
    last=stop.date
  }
}

export function addStop(db,q){
  const prev=routes(q).at(-1)
  const date=shift(prev.date,2)
  const choices=db.flights.filter(f=>f.origin_id===prev.to && f.cabin_class===q.cabin &&
    flightDate(db,f)===date && available(db,f,q.count)).map(f=>f.destination_id)
  const to=choices.find(id=>id!==prev.from)||choices[0]||prev.from
  q.multi.push({to,date})
}

export function multiRows(db,q){
  return routes(q).slice(1).map(({from,to,date},i)=>{
    const choices=db.airports.filter(a=>a.active&&a.id!==from).map(a=>[a.id,a.city+' · '+a.iata])
    return `<div class="extra-leg">
      <strong>Flight ${i+2}</strong>
      <div>${city(db,from)} ${icon('arrow')}</div>
      <label>To<select name="stop${i}" data-stop="${i}" required>${options([['','Choose a city'],...choices],to)}</select></label>
      <label>Departure<input type="date" name="date${i}" data-date-index="${i+1}" value="${date}" min="${i?q.multi[i-1].date:q.date}" required></label>
      ${q.multi.length>1?`<button type="button" class="plain" data-remove="${i}" aria-label="Remove flight ${i+2}">${icon('close')}</button>`:''}
    </div>`
  }).join('')
}

// Daily minima exclude departed, inactive, sold-out and incompatible flights.
export function calendar(db,route,after,choose,includeStops=false){
  let month=route.date.slice(0,7)+'-01'
  const prices=new Map()
  for(const f of optionsFor(db,{...route,date:null},includeStops,after)){
    const d=flightDate(db,f)
    prices.set(d,Math.min(prices.get(d)??Infinity,fare(f)))
  }
  modal('Fare calendar',`<p>${city(db,route.from)} → ${city(db,route.to)} · ${esc(route.cabin)} · ${includeStops?'Up to one stop':'Non-stop'}<br>Lowest one-way fare per traveller, including taxes</p><div id="calendar"></div>`)
  const panel=$('#calendar')
  const move=n=>new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5,7))-1+n,1)).toISOString().slice(0,10)
  function paint(){
    const start=(new Date(month).getUTCDay()+6)%7
    const count=new Date(Date.parse(move(1))-86400000).getUTCDate()
    const dates=Array.from({length:count},(_,i)=>shift(month,i))
    const best=Math.min(...dates.map(d=>prices.get(d)??Infinity))
    const floor=local(Date.now(),find(db.airports,route.from).timezone).slice(0,7)+'-01'
    panel.innerHTML=`<div class="heading">
        <button type="button" class="plain" data-month="-1" aria-label="Previous month" ${month<=floor?'disabled':''}>${icon('left')}</button>
        <h3 aria-live="polite">${pretty(month,{month:'long',year:'numeric'})}</h3>
        <button type="button" class="plain" data-month="1" aria-label="Next month" ${month.startsWith('9999-12')?'disabled':''}>${icon('right')}</button>
      </div>
      <div class="month-grid">
      ${['Mo','Tu','We','Th','Fr','Sa','Su'].map(s=>'<small>'+s+'</small>').join('')}
      ${'<span></span>'.repeat(start)}
      ${dates.map((d,i)=>{
        const price=prices.get(d)
        return `<button type="button" data-pick="${d}" aria-pressed="${d===route.date}" class="${price===best?'low':''}" ${price===undefined?'disabled':''}>
          ${i+1}<small>${price===undefined?'—':money(price)}</small></button>`
      }).join('')}</div>
      <p class="calendar-key">${Number.isFinite(best)?'Lowest this month · '+money(best):'No departures this month'}</p>`
  }
  panel.onclick=e=>{
    const el=e.target.closest('button')
    if(!el)return
    if(el.dataset.month){
      month=move(Number(el.dataset.month))
      paint()
      $(`[data-month="${el.dataset.month}"]`).focus()
    }else{
      dialog.close()
      choose(el.dataset.pick)
    }
  }
  paint()
}

export function everywhere(db,q,choose){
  modal('Explore everywhere',`<p>One way from ${city(db,q.from)} · ${pretty(q.date)} · ${esc(q.cabin)}</p>
    <div class="filters">
      <label>Where<select name="region">${options([['','All destinations'],['local','Domestic'],['abroad','International']])}</select></label>
      <label>Budget per person (₹)<input type="number" min="0" placeholder="Any fare" name="budget"></label>
    </div><div class="airport-list" id="discover"></div>`)
  const origin=find(db.airports,q.from)
  const choices=optionsFor(db,{...q,to:null},true)
  const picks=db.airports.filter(a=>a.active && a.id!==q.from).map(a=>{
    const best=choices.filter(f=>f.destination_id===a.id).sort((a,b)=>fare(a)-fare(b))[0]
    return {a,price:best?fare(best):Infinity,stops:best?.parts?'1 stop':'Non-stop',region:a.country===origin.country?'local':'abroad'}
  }).filter(p=>Number.isFinite(p.price)).sort((a,b)=>a.price-b.price)
  const form=$('dialog form')
  const list=$('#discover')
  form.oninput=()=>{
    const {region,budget}=form.elements
    list.innerHTML=picks.filter(p=>(!region.value||p.region===region.value)&&
      (!budget.value||p.price<=Number(budget.value)*100)).map(({a,price,stops})=>
      `<button type="button" data-id="${esc(a.id)}">${icon('pin')}<span>${esc(a.city)}<small>${esc(a.country)} · ${esc(a.iata)} · ${stops}</small></span><strong>${money(price)}</strong>${icon('right')}</button>`
    ).join('')||'<p>No matching departures. Try another date or budget.</p>'
  }
  list.onclick=e=>{
    const hit=e.target.closest('button')
    if(!hit)return
    dialog.close()
    choose(hit.dataset.id)
  }
  form.oninput()
}
