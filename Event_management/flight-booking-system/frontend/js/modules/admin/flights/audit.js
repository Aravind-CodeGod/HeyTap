import {table} from '../../../components/table.js'
import {button,modal} from '../../../components/ui.js'
import {esc,stamp,matches,day} from '../../../utils/format.js'
export function audit(db,initial){
 table({heading:'Audit log',initial,placeholder:'Search activity, ID or admin',
 filters:[['action','All actions',[...new Set(db.audit.map(a=>a.action))]],['date','Date · IST']],
 columns:['Time · IST','Admin','Action','Record ID','Changes'],rows:db.audit,
 match:(r,f)=>matches(f.q,r.actor_id,r.action,r.target_id)&&(!f.date||day(r.at)===f.date)&&(!f.action||f.action===r.action),
 render:r=>[stamp(r.at),esc(r.actor_id),esc(r.action),esc(r.target_id),button('View changes','audit:'+r.id,'','plain')]})
}
export function inspect(row){
 modal(row.action,`<p>${esc(row.actor_id)} · ${stamp(row.at)} IST · ${esc(row.target_id)}</p>`+
 ['old','new'].map((k,i)=>`<h3>${i?'After':'Before'}</h3><pre>${esc(JSON.stringify(row.changes[k],null,2))}</pre>`).join(''))
}
