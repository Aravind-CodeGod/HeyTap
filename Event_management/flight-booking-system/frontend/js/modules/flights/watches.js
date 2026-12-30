import {$,icon,button,toast} from '../../components/ui.js'
import {esc,money} from '../../utils/format.js'
import {trackFare,untrackFare} from '../../api.js'
import {city,pretty} from './planner.js'
import {search,fare} from './inventory.js'

function current(db,w){
  return Math.min(...search(db,w).map(fare))
}
export function updateBadge(db){
  const link=$('[href="#saved"]')
  const drops=(db.watches||[]).filter(w=>current(db,w)<w.baseline).length
  link.querySelector('span')?.remove()
  if(drops)link.insertAdjacentHTML('beforeend',`<span aria-label="${drops} price drops">${drops}</span>`)
}

export function bindWatch(db,route){
  const control=$('[data-action=watch]')
  db.watches??=[]
  const matches=w=>Object.keys(route).every(k=>route[k]===w[k])
  let watch=db.watches.find(matches)
  function draw(){
    control.innerHTML=icon(watch?'check':'bell')+(watch?'Tracking non-stop':'Track non-stop fare')
    control.setAttribute('aria-pressed',Boolean(watch))
    control.title='Lowest non-stop price for this route, date, cabin and group size, before other filters'
    control.disabled=!watch&&!search(db,route).length
    control.hidden=control.disabled
    updateBadge(db)
  }
  control.onclick=async()=>{
    control.disabled=true
    try{
      if(watch){
        await untrackFare(watch.id)
        db.watches=db.watches.filter(w=>w.id!==watch.id)
        watch=null
        toast('Fare tracking stopped')
      }else{
        watch=await trackFare(route)
        db.watches.unshift(watch)
        toast('Tracking the lowest one-way fare. View changes in Tracked fares.')
      }
    }catch(error){toast(error.message)}
    finally{if(control.isConnected)draw()}
  }
  draw()
}
export function saved(db,open,refresh){
  const rows=db.watches||[]
  $('#main').innerHTML=`<div class="wrap journey">
    <div class="heading"><h1>Tracked fares</h1>${button('Refresh prices','refresh','audit','secondary')}</div>
    <p>Compare the lowest non-stop fare now with the price when you started tracking. Prices are per person, before search filters.</p>
    <div class="stack" id="watches">${rows.map(w=>{
      const value=current(db,w)
      const change=value-w.baseline
      const label=!Number.isFinite(value)?'Unavailable':change===0?'No change':
        (change<0?'Down ':'Up ')+money(Math.abs(change))
      return `<article class="card watched">
        <div><h2>${city(db,w.from)} ${icon('arrow')} ${city(db,w.to)}</h2>
        <p>${pretty(w.date)} · ${esc(w.cabin)} · ${w.count} traveller${w.count===1?'':'s'}</p></div>
        <div><strong>${Number.isFinite(value)?money(value):'—'}</strong>
        <small>Started at ${money(w.baseline)}</small></div>
        <span class="badge ${change<0?'confirmed':'inactive'}">${label}</span>
        <div class="actions" data-watch="${esc(w.id)}">
          ${button('View flights','view','right')}${button('Remove','remove','','plain')}
        </div>
      </article>`
    }).join('')||`<section class="card empty"><h2>Track your first fare</h2>
      <p>Choose “Track fare” in flight results. Changes appear here when you visit or refresh.</p>
      <a href="#search">Find flights</a></section>`}</div>
  </div>`
  $('[data-action=refresh]').onclick=async e=>{
    e.currentTarget.disabled=true
    await refresh()
    toast('Prices refreshed')
  }
  $('#watches').onclick=async e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const w=rows.find(r=>r.id===btn.closest('[data-watch]').dataset.watch)
    if(btn.dataset.action==='view')return open(w)
    btn.disabled=true
    try{
      await untrackFare(w.id)
      await refresh()
      toast('Fare tracking stopped')
    }catch(error){btn.disabled=false;toast(error.message)}
  }
}
