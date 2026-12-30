import {$,icon,button,field} from '../../components/ui.js'
import {esc,money} from '../../utils/format.js'
import {fare,seatPlan} from './inventory.js'
import {segment} from './results.js'
import {legName,pages} from './planner.js'

export const seatLabel=(p,s)=>`<span>${esc(p.name)} · Adult</span> <strong>Seat ${esc(s)}</strong>`
function totals(legs,count,multi,connection){
  const sum=key=>legs.reduce((v,f)=>v+f[key]*count,0)
  return `<div class="totals">
    <h2>Fare summary</h2>
    <p>${count} adult${count===1?'':'s'} · ${connection?'One way · Self-transfer':multi?'Multi-city · '+legs.length+' flights':legs.length===1?'One way':'Round trip'}</p>
    <div>Base fare<strong>${money(sum('base_fare'))}</strong></div>
    <div>Taxes<strong>${money(sum('taxes'))}</strong></div>
    <div class="total">Total<strong>${money(sum('base_fare')+sum('taxes'))}</strong></div>
  </div>`
}

export function checkout(db,state,step,navigate){
  const {legs,passengers,selections,q}=state
  const stages=['travellers','seats','review']
  const idx=stages.indexOf(step)
  const back=[q.connection?'outbound':pages[legs.length-1],'travellers','seats'][idx]
  const summary=legs.map((f,i)=>`<article class="card itinerary">
    <div class="heading"><strong>${legName(q,i)} · ${money(fare(f)*q.count)}</strong>
    <a href="#${q.connection?'outbound':pages[i]}">Change${q.connection?' trip':''}</a></div>
    ${segment(db,f)}
    ${idx===2?passengers.map((p,j)=>'<div class="assignment">'+seatLabel(p,selections[i][j])+'</div>').join(''):''}
  </article>`).join('')
  $('#main').innerHTML=`<div class="wrap journey">
    <div class="steps">${['Travellers','Seats','Review'].map((s,i)=>`<span class="${idx===i?'active-step':''}">${i+1}. ${s}</span>`).join(icon('right'))}</div>
    <h1>${['Traveller details','Choose seats','Review your trip'][idx]}</h1>
    <div class="checkout">
      <div class="stack">${idx===2?summary:'<section class="card panel" id="editor"></section>'}</div>
      <div class="stack">
        ${idx===2?'':summary}
        <section class="card panel">
          ${totals(legs,q.count,q.multi,q.connection)}
          ${q.connection?'<p class="notice">Self-transfer with separate booking references. Each flight must be managed separately.</p>':''}
          ${idx===2?'<div class="heading"><a href="#travellers">Edit travellers</a><a href="#seats">Edit seats</a></div><p class="notice">Demo checkout only. No payment will be taken and no airline ticket will be issued.</p>':''}
          <p class="error" role="alert"></p>
          ${button(['Continue to seats','Review trip','Confirm demo booking'][idx],'next','arrow')}
          <a class="back" href="#${back}">Go back</a>
        </section>
      </div>
    </div>
  </div>`
  const next=$('[data-action=next]')
  if(idx===0){
    $('#editor').innerHTML=`<h2>Passengers</h2><p>Use fictional names for this demo. All travellers are adults.</p>
      <form id="names">${Array.from({length:q.count},(_,i)=>field('Adult '+(i+1)+' · Full name','passenger'+i,passengers[i]?.name,'text','autocomplete="off" maxlength="80" minlength="2" placeholder="Full name"')).join('')}</form>`
    const form=$('#names')
    form.oninput=e=>e.target.setCustomValidity('')
    form.onsubmit=e=>{
      e.preventDefault()
      const names=[...form.elements].map(el=>el.value.trim())
      const invalid=names.findIndex(name=>!/^\p{L}[\p{L}\p{M} .’'-]+$/u.test(name))
      if(invalid!==-1){
        const input=form.elements[invalid]
        input.setCustomValidity('Enter a name with letters, spaces or punctuation.')
        input.reportValidity()
        return
      }
      state.passengers=names.map(name=>({name}))
      navigate('seats')
    }
    next.onclick=()=>form.requestSubmit()
  }
  if(idx===1)seatEditor(db,state,navigate,next)
}
function seatEditor(db,state,navigate,next){
  const {legs,selections,passengers,q}=state
  let leg=0
  const editor=$('#editor')
  function draw(){
    const f=legs[leg]
    const {width,seats,occupied}=seatPlan(db,f)
    const chosen=selections[leg]
    const labels=passengers.map((p,i)=>`<div class="assignment">${seatLabel(p,chosen[i]||'—')}</div>`).join('')
    const rows=[]
    for(let i=0;i<seats.length;i+=width){
      rows.push('<div class="seat-row">'+seats.slice(i,i+width).map((seat,j)=>
        (j===width/2?'<span aria-hidden="true">'+(i/width+1)+'</span>':'')+
        `<button aria-label="Seat ${seat}" data-seat="${seat}" ${occupied.has(seat)?'disabled':''} aria-pressed="${chosen.includes(seat)}">${seat}</button>`).join('')+'</div>')
    }
    editor.innerHTML=`<div class="actions">${legs.map((r,i)=>`<button class="${leg===i?'primary':'secondary'}" data-leg="${i}">${legName(q,i)} · ${esc(r.flight_no)}</button>`).join('')}</div>
      <p>Pick seats in passenger order or use automatic assignment.</p>
      <div aria-live="polite">${labels}</div>
      <div class="heading">${button('Auto-assign','auto','check','plain')}${button('Clear seats','clear','','plain')}</div>
      <div class="seat-key"><span>Available</span><span>Selected</span><span>Taken</span></div>
      <p class="error" role="alert"></p>
      <div class="seat-map">${rows.join('')}</div>`
    next.innerHTML=(selections.some((s,i)=>i!==leg&&s.length!==q.count)?'Next flight':'Review trip')+' '+icon('arrow')
    $('.error').textContent=''
  }
  editor.onclick=e=>{
    const hit=e.target.closest('button')
    if(!hit)return
    const {seat,action}=hit.dataset
    const chosen=selections[leg]
    const scroll=$('.seat-map').scrollTop
    if(hit.dataset.leg!==undefined)leg=Number(hit.dataset.leg)
    if(action==='auto'){
      const {seats,occupied}=seatPlan(db,legs[leg])
      selections[leg]=seats.filter(s=>!occupied.has(s)).slice(0,q.count)
    }
    if(action==='clear')selections[leg]=[]
    if(seat){
      if(chosen.includes(seat))chosen.splice(chosen.indexOf(seat),1)
      else if(chosen.length<q.count)chosen.push(seat)
      else chosen.splice(-1,1,seat)
    }
    draw()
    if(seat){
      $('.seat-map').scrollTop=scroll
      $(`[data-seat="${seat}"]`).focus({preventScroll:true})
    }
  }
  next.onclick=()=>{
    if(selections[leg].length!==q.count){
      $('.error').textContent='Select a seat for each traveller, or use Auto-assign.'
      editor.scrollIntoView({block:'start'})
    }else if(selections.some(s=>s.length!==q.count)){
      leg=selections.findIndex(s=>s.length!==q.count)
      draw()
      editor.scrollIntoView({block:'start'})
    }else navigate('review')
  }
  draw()
}
