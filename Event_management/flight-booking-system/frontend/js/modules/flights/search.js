import {$,icon,button,modal,options} from '../../components/ui.js'
import {esc,find,local,matches,money} from '../../utils/format.js'
import {fare,search} from './inventory.js'
import {pretty,shift,addStop,multiRows,calendar,everywhere,routes,setDate} from './planner.js'

const airport=(db,id)=>find(db.airports,id)
const current=(db,id)=>local(Date.now(),airport(db,id).timezone).slice(0,10)
export function initialQuery(db){
  const active=db.airports.filter(a=>a.active)
  if(active.length<2)throw Error('At least two active airports are needed to search.')
  const from=active.find(a=>a.id==='DEL')||active[0]
  const to=active.find(a=>a.id==='BOM'&&a!==from)||active.find(a=>a!==from)
  const date=shift(current(db,from.id),1)
  return {from:from.id,to:to.id,date,back:shift(date,3),round:false,count:1,cabin:'Economy'}
}

function locationControl(db,q,key,label){
  const a=airport(db,q[key])
  return `<button class="box place" data-action="${key}" type="button">
    <span>${icon('pin')}${label}</span><strong>${esc(a.city)}</strong>
    <small>${esc(a.iata)} · ${esc(a.name)}</small></button>`
}
function dateControl(key,label,value,min){
  return `<label class="box when">
    <span>${icon('calendar')}${label}</span>
    <strong>${value?pretty(value):'Add return'}</strong>
    <small>${value?pretty(value,{weekday:'long'}):'Round trip'}</small>
    <input type="date" name="${key}" aria-label="${label}" min="${min}" value="${value}" ${value?'required':''}>
  </label>`
}
export function home(db,q){
  const mode=q.multi?'multi':q.round?'round':'one'
  const trip=(value,text)=>`<label><input type="radio" name="trip" value="${value}" ${value===mode?'checked':''}>${text}</label>`
  const picks=['GOI','BOM','DXB','SIN'].map((id,i)=>{
    if(id===q.from)return ''
    const flights=search(db,{...q,to:id})
    if(!flights.length)return ''
    const price=Math.min(...flights.map(fare))
    return `<button class="destination image-${i}" data-action="explore" data-id="${id}">
      <span><strong>${esc(airport(db,id).city)}</strong><span>From ${money(price)}</span></span>${icon('arrow')}</button>`
  }).join('')
  return `<section class="sky"><div class="wrap">
    <h1>Where to <span>next?</span></h1>
    <p>Find the right flight for your next trip.</p>
  </div></section>
  <div class="wrap landing">
    <form class="card booking-search" aria-label="Find flights">
      <div class="preferences">
        <div class="trip-types">${trip('one','One way')}${trip('round','Round trip')}${trip('multi','Multi-city')}</div>
        <label>${icon('people')}<select name="count" aria-label="Travellers">${options(Array.from({length:6},(_,i)=>[i+1,(i+1)+' traveller'+(i?'s':'')]),q.count)}</select></label>
        <label>${icon('bag')}<select name="cabin" aria-label="Cabin class">${options([...new Set(db.flights.map(f=>f.cabin_class))],q.cabin)}</select></label>
      </div>
      <div class="search-grid ${q.multi?'multi-first':''}">
        <div class="places">${locationControl(db,q,'from','From')}
          <button type="button" class="swap" data-action="swap" aria-label="Swap airports">${icon('swap')}</button>
          ${locationControl(db,q,'to','To')}</div>
        ${dateControl('date','Departure',q.date,current(db,q.from))}
        ${q.multi?'':dateControl('back','Return',q.round?q.back:'',q.date)}
        ${q.multi?'':'<button class="primary find">'+icon('search')+'Search flights</button>'}
      </div>
      ${q.multi?multiRows(db,q):''}
      <div class="search-tools">
        ${q.multi?(q.multi.length<3?button('Add flight','more','plus','plain'):''):button('Explore everywhere','everywhere','globe','plain')}
        ${button(q.multi?'First flight fares':'Fare calendar','calendar','calendar','plain')}
        ${q.multi?'<button class="primary find">'+icon('search')+'Search flights</button>':''}
      </div>
    </form>
    ${picks&&!q.multi?`<section class="popular">
      <h2>Popular destinations</h2>
      <p>One-way fares from ${esc(airport(db,q.from).city)} on ${pretty(q.date)} · per traveller</p>
      <div class="destinations">${picks}</div>
    </section>`:''}
  </div>`
}

export function bindHome(db,q,refresh,start){
  const form=$('.booking-search')
  form.onsubmit=e=>{e.preventDefault();start()}
  form.onchange=event=>{
    const {name,value}=event.target
    if(name==='trip'){
      q.round=value==='round'
      q.multi=value==='multi'?[]:null
      if(q.multi)addStop(db,q)
    }
    if(name==='count')q.count=Number(value)
    if(name==='cabin')q.cabin=value
    if(name==='date'&&value)setDate(q,0,value)
    if(event.target.dataset.stop!==undefined)q.multi[Number(event.target.dataset.stop)].to=value
    if(event.target.dataset.dateIndex&&value)setDate(q,Number(event.target.dataset.dateIndex),value)
    if(name==='back'){
      q.round=Boolean(value)
      if(value)q.back=value
    }
    if(q.back<q.date)q.back=shift(q.date,1)
    refresh()
    $(`[name="${name}"]${name==='trip'?':checked':''}`).focus({preventScroll:true})
  }
  $('[data-action=calendar]').onclick=()=>calendar(db,routes(q)[0],0,d=>{
    setDate(q,0,d)
    refresh()
  },!q.multi&&!q.round)
  if(q.multi){
    const add=$('[data-action=more]')
    if(add)add.onclick=()=>{addStop(db,q);refresh()}
    form.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>{
      q.multi.splice(Number(el.dataset.remove),1)
      refresh()
    })
  }else{
    $('[data-action=everywhere]').onclick=()=>everywhere(db,q,id=>{
      q.to=id
      q.round=false
      start()
    })
  }
  form.querySelectorAll('.when input[type=date]').forEach(input=>{
    input.onclick=()=>{if(input.showPicker && navigator.userActivation.isActive)input.showPicker()}
  })
  function swap(){
    ;[q.from,q.to]=[q.to,q.from]
    refresh()
    $('[data-action=swap]').focus({preventScroll:true})
  }
  $('[data-action=swap]').onclick=swap
  for(const key of ['from','to']){
    $(`[data-action=${key}]`).onclick=()=>{
      modal(key==='from'?'Flying from':'Flying to',
        '<label class="search">'+icon('search')+'<input autofocus type="search" placeholder="City, airport or code" aria-label="City, airport or code"></label><div class="airport-list"></div>')
      const input=$('dialog input')
      const list=$('.airport-list')
      input.oninput=()=>{
        list.innerHTML=db.airports.filter(a=>a.active&&matches(input.value,a.iata,a.name,a.city,a.country)).map(a=>
          `<button type="button" data-id="${esc(a.id)}">${icon('pin')}<span>${esc(a.city)}, ${esc(a.country)}<small>${esc(a.name)}</small></span><strong>${esc(a.iata)}</strong></button>`
        ).join('')||'<p>No matching airports</p>'
      }
      input.oninput()
      list.onclick=e=>{
        const hit=e.target.closest('button')
        if(!hit)return
        $('dialog').close()
        if(hit.dataset.id===q[key==='from'?'to':'from'])swap()
        else {q[key]=hit.dataset.id;refresh()}
        $(`[data-action=${key}]`).focus({preventScroll:true})
      }
      input.onkeydown=e=>{
        if(e.key==='Enter'){e.preventDefault();$('button',list)?.click()}
      }
    }
  }
}
