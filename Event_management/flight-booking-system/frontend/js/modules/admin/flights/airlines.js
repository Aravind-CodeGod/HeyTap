import {field,modal,button} from '../../../components/ui.js'
import {table} from '../../../components/table.js'
import {esc,badge,matches} from '../../../utils/format.js'

export function directory(db,key,initial){
 const airport=key==='airports'
 const type=airport?'airport':'airline'
 const code=airport?'iata':'code'
 return table({heading:airport?'Airports':'Airlines',placeholder:'Search by name or code',initial,add:'Add '+type,
   filters:[['status','All statuses',['active','inactive']]],
   columns:[airport?'IATA':'Code','Name',...airport?['City','Country','Time zone']:[],'Status','Actions'],
   rows:db[key],match:(r,f)=>matches(f.q,r.name,r[code],r.city,r.country)&&(!f.status||f.status===(r.active?'active':'inactive')),
   render:r=>[esc(r[code]),esc(r.name),...airport?[esc(r.city),esc(r.country),esc(r.timezone)]:[],badge(r.active?'active':'inactive'),button('Edit','edit:'+r.id,'edit','plain')]
 })
}
export function editDirectory(db,key,row,save,extra=''){
 const airport=key==='airports', code=airport?'iata':'code'
 const length=airport?3:2
 modal((row.id?'Edit ':'Add ')+(airport?'airport':'airline'),
 field('Name','name',row.name,'text','maxlength="100"')+'<div class="fields">'+
 field(airport?'IATA code':'Airline code',code,row[code],'text',`maxlength="${length}" pattern="[a-zA-Z${airport?'':'0-9'}]{${length}}" title="Enter ${length} ${airport?'letters':'letters or numbers'}"`)+
 field('Status','active',row.active??true,[['true','Active'],['false','Inactive']])+extra+'</div>',
 row.id?'Save changes':'Add '+(airport?'airport':'airline'),async data=>{
  data[code]=data[code].toUpperCase()
  data.active=data.active==='true'
  if(db[key].some(r=>r.id!==row.id&&r[code]===data[code])) throw Error('That code is already in use.')
  if(airport){
    try{new Intl.DateTimeFormat('en',{timeZone:data.timezone})}catch{throw Error('Enter a valid IANA time zone.')}
  }
  await save(key,row.id,data)
 })
}
