import {$,icon,options,button,modal,field} from './ui.js'
import {esc} from '../utils/format.js'
import {demo,exportURL} from '../api.js'

export function report(datasets,filters={}){
 modal('Export report',field('Dataset','dataset','',datasets)+'<p>Download all matching records as a UTF-8 CSV file.</p>','Download CSV',({dataset})=>{
   const link=document.createElement('a')
   if(!demo) link.href=exportURL(dataset,filters)
   else {
     const rows=datasets.find(([name])=>name===dataset)[2]()
     const cell=value=>'"'+String(value??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
     const csv=rows.map(row=>row.map(cell).join(',')).join('\r\n')
     link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
     link.download=dataset+'-demo.csv'
     setTimeout(()=>URL.revokeObjectURL(link.href),10000)
   }
   link.click()
 })
}
export function table({heading,placeholder,filters=[],columns,rows,match,render,add,datasets,initial={}}){
 $('#main').innerHTML=`<div class="heading"><h1>${heading}</h1><div class="actions">${datasets?button('Export CSV','export','download','secondary'):''}${add?button(add,'add','plus'):''}</div></div>
 <section class="card"><form class="toolbar"><label class="search">${icon('search')}<input name="q" type="search" aria-label="${placeholder}" placeholder="${placeholder}"></label>
 ${filters.map(([key,label,list])=>list?`<select name="${key}" aria-label="${label}">${options([['',label],...list])}</select>`:`<label class="date">${label}<input name="${key}" type="date"></label>`).join('')}
 <button type="reset" class="plain">Reset</button></form>
 <div class="scroll" tabindex="0"><table aria-label="${heading}"><thead><tr>${columns.map(c=>'<th>'+c+'</th>').join('')}</tr></thead><tbody></tbody></table></div>
 <footer class="pager"><span role="status"></span><button aria-label="Previous page">${icon('left')}</button><button aria-label="Next page">${icon('right')}</button></footer></section>`
 const form=$('.toolbar')
 for(const [k,v] of Object.entries(initial)) if(form.elements.namedItem(k)) form.elements.namedItem(k).value=v
 let page=Number(initial.page)||0,filtered,criteria
 const prev=$('.pager button'),next=prev.nextElementSibling
 function draw(){
   criteria=Object.fromEntries(new FormData(form))
   filtered=rows.filter(row=>match(row,criteria))
   page=Math.max(0,Math.min(Math.floor(page),Math.ceil(filtered.length/10)-1))
   form.dataset.page=page
   const start=page*10
   $('tbody').innerHTML=filtered.slice(start,start+10).map(row=>'<tr>'+render(row).map((c,i)=>'<td data-label="'+esc(columns[i])+'">'+c+'</td>').join('')+'</tr>').join('')||
     `<tr><td colspan="${columns.length}" class="empty">No results. Try changing the filters.</td></tr>`
   $('.pager span').textContent=filtered.length?`${start+1}–${Math.min(start+10,filtered.length)} of ${filtered.length}`:'0 results'
   prev.disabled=!page
   next.disabled=start+10>=filtered.length
 }
 prev.onclick=()=>{page--;draw()}
 next.onclick=()=>{page++;draw()}
 form.onsubmit=e=>e.preventDefault()
 form.oninput=()=>{page=0;draw()}
 form.onreset=()=>queueMicrotask(form.oninput)
 if(datasets) $('[data-action="export"]').onclick=()=>report(datasets(filtered),criteria)
 draw()
}
