// Isolated fixtures for the static preview. Never used for API responses.
import {day,zone,next,find} from '../../utils/format.js'
import {extendSchedule} from './schedule.js'
import {available,fare,seatPlan,search} from './inventory.js'
const key='heytap.flights.preview.v1'
const iso = ms=>new Date(ms).toISOString()
function seed(){
  const now=Date.now()
  const airports=[
    ['DEL','Delhi','Indira Gandhi International'],['BOM','Mumbai','Chhatrapati Shivaji Maharaj International'],
    ['BLR','Bengaluru','Kempegowda International'],['MAA','Chennai','Chennai International'],
    ['HYD','Hyderabad','Rajiv Gandhi International'],['GOI','Goa','Dabolim'],
    ['CCU','Kolkata','Netaji Subhas Chandra Bose International'],['COK','Kochi','Cochin International'],
    ['DXB','Dubai','Dubai International'],['SIN','Singapore','Changi']
  ].map(([iata,city,name])=>({id:iata,iata,city,name,timezone:({DXB:'Asia/Dubai',SIN:'Asia/Singapore'})[iata]||zone,country:({DXB:'UAE',SIN:'Singapore'})[iata]||'India',active:true}))
  const airlines=[['6E','IndiGo'],['AI','Air India'],['QP','Akasa Air'],['SG','SpiceJet'],['IX','Air India Express'],['EK','Emirates'],['SQ','Singapore Airlines']]
    .map(([code,name])=>({id:code,code,name,active:true}))
  const flights=[], bookings=[], audit=[]
  for(let d=-6;d<=2;d++){
    const date=day(now+d*86400000)
    const count=[8,11,7,14,10,13,16,15,10][d+6]
    for(let i=0;i<count;i++){
      const n=flights.length, id='F'+(1000+n)
      const [origin_id,destination_id]=['DEL BOM','BLR DEL','BOM GOI','MAA HYD','HYD BLR','DEL DXB','BLR SIN','CCU BOM','COK DEL','GOI MAA'][i%10].split(' ')
      const airline_id=airlines[i%7].id
      const departure=Date.parse(date+'T06:00:00+05:30')+i*3900000
      const base_fare=350000+i*25000,taxes=54000
      const f={id,origin_id,destination_id,airline_id,flight_no:airline_id+' '+(201+i*37),departure_at:iso(departure),arrival_at:iso(departure+(i===6?280:135)*60000),cabin_class:'Economy',total_seats:180,booked_seats:0,base_fare,taxes,currency:'INR',status:d<0?'departed':i===2?'delayed':'scheduled'}
      flights.push(f)
      if(d<0) continue
      for(let j=0;j<5;j++){
        const b=bookings.length
        const daysAgo=[0,3,1,5,2,0,6,2,4,0,1,3,4,0,2,6,5][b%17]
        const created_at=iso(now-(b<6?b*420000+120000:daysAgo*86400000+b*60000))
        const status=['confirmed','pending','confirmed','cancelled','confirmed','confirmed','pending','confirmed','failed','confirmed'][b%10]
        const passengers=[['Aarav Shah','Diya Rao','Kabir Das','Maya Kumar','Arjun Patel','Sara Roy','Nila Singh'][b%7]]
        if(b%4===0) passengers.push('Ishan Mehta')
        if(next[status].length) f.booked_seats+=passengers.length
        const status_history=[{status:'pending',at:created_at}]
        if(status!=='pending') status_history.push({status,at:iso(Date.parse(created_at)+60000),reason:status==='failed'?'Hold expired':status==='cancelled'?'Passenger request':''})
        const reference='HT'+(85231+b)
        bookings.push({id:reference,reference,flight_id:id,passengers,amount:(taxes+base_fare)*passengers.length,base_fare,taxes,status,created_at,status_history})
        if(b<6&&status!=='pending') audit.push({id:'A'+b,actor_id:'Demo admin',action:'Booking '+status,target_id:reference,at:status_history.at(-1).at,changes:{old:{status:'pending'},new:status_history.at(-1)}})
      }
    }
  }
  return {airports,airlines,flights,bookings,audit}
}
export function load(){
  const raw=sessionStorage.getItem(key)
  const data=raw?JSON.parse(raw):seed()
  if(!data.scheduleVersion){
    extendSchedule(data)
    data.scheduleVersion=1
    sessionStorage.setItem(key,JSON.stringify(data))
  }
  return data
}
export function change(resource,id,values,actor='Demo admin'){
  const db=load(), rows=db[resource], old=find(rows,id)
  const at=iso(Date.now())
  const record={...old,...values,id:id||crypto.randomUUID()}
  if(resource==='flights' && old?.booked_seats){
    const {seats,occupied}=seatPlan(db,record)
    if([...occupied].some(seat=>!seats.includes(seat))){
      throw Error('This cabin layout would remove a reserved seat. Keep the original layout or increase capacity.')
    }
  }
  if(resource==='bookings'){
    if(!next[old.status].includes(values.status)) throw Error('This booking can no longer be changed.')
    record.status_history=[...old.status_history,{...values,at}]
    if(!next[values.status].length){
      const f=find(db.flights,old.flight_id)
      const before={booked_seats:f.booked_seats}
      f.booked_seats-=old.passengers.length
      log('Seats released',f.id,before,{booked_seats:f.booked_seats})
    }
  }
  function log(action,target_id,previous,current){
    db.audit.unshift({id:crypto.randomUUID(),actor_id:actor,action,target_id,at,changes:{old:previous??null,new:current}})
  }
  const type={flights:'Flight',airlines:'Airline',airports:'Airport',bookings:'Booking'}[resource]
  log(type+' '+(!old?'added':values.status && old.status!==values.status?values.status:values.active===false?'deactivated':'updated'),record.id,old,record)
  if(old) rows[rows.indexOf(old)]=record
  else rows.unshift(record)
  sessionStorage.setItem(key,JSON.stringify(db))
  return db
}

const customer='demo-traveller'
export const myBookings=db=>db.bookings.filter(b=>b.user_id===customer)

export function cancel(reference,reason){
  const db=load()
  const booking=find(myBookings(db),reference)
  if(!booking || !reason.trim())throw Error('Check the booking and enter a cancellation reason.')
  if(Date.parse(find(db.flights,booking.flight_id).departure_at)<=Date.now())throw Error('This flight has already departed.')
  return change('bookings',reference,{status:'cancelled',reason},'Demo traveller')
}

export function changeWatch(query,id){
  const db=load()
  db.watches??=[]
  if(!query){
    db.watches=db.watches.filter(w=>w.id!==id)
    sessionStorage.setItem(key,JSON.stringify(db))
    return
  }
  const existing=db.watches.find(w=>Object.keys(query).every(k=>w[k]===query[k]))
  if(existing)return existing
  const prices=search(db,query).map(fare)
  if(!prices.length)throw Error('No fares available for this date.')
  const watch={...query,id:crypto.randomUUID(),baseline:Math.min(...prices)}
  db.watches.unshift(watch)
  sessionStorage.setItem(key,JSON.stringify(db))
  return watch
}

// Commit all legs together after rechecking availability and the displayed fares.
export function reserve({legs,passengers,selections,requestId,q}){
  const db=load()
  const existing=myBookings(db).find(b=>b.trip_id===requestId)
  if(existing)return db
  const count=passengers.length
  if(!count || !legs.length || passengers.some(p=>!p.name.trim()))throw Error('Check your traveller details.')
  const at=iso(Date.now())
  let previous
  function record(action,target_id,old,value){
    db.audit.unshift({id:crypto.randomUUID(),actor_id:'Demo traveller',action,target_id,at,changes:{old,new:value}})
  }
  for(const [i,leg] of legs.entries()){
    const f=find(db.flights,leg.id)
    if(!available(db,f,count) || fare(f)!==fare(leg) || f.departure_at!==leg.departure_at ||
       (previous && (previous.destination_id!==f.origin_id || Date.parse(f.departure_at)<=Date.parse(previous.arrival_at)))){
      throw Error('The schedule or fare has changed. Please search again.')
    }
    const {seats,occupied}=seatPlan(db,f)
    const selected=selections[i]
    if(selected.length!==count || new Set(selected).size!==count || selected.some(s=>occupied.has(s)||!seats.includes(s))){
      throw Error('Choose an available seat for each traveller.')
    }
    const reference='HT'+crypto.randomUUID().slice(0,8).toUpperCase()
    if(find(db.bookings,reference))throw Error('Please try again for a new reference.')
    const booking={
      id:reference,reference,trip_id:requestId,user_id:customer,flight_id:f.id,passengers,seats:selected,
      leg_index:i,trip_type:q.connection?'connection':q.multi?'multi_city':q.round?'round_trip':'one_way',
      amount:fare(f)*count,base_fare:f.base_fare,taxes:f.taxes,status:'confirmed',created_at:at,
      status_history:[{status:'pending',at},{status:'confirmed',at,reason:'Demo confirmation'}]
    }
    const before=f.booked_seats
    f.booked_seats+=count
    db.bookings.unshift(booking)
    record('Seats reserved',f.id,{booked_seats:before},{booked_seats:f.booked_seats})
    record('Demo booking confirmed',reference,null,booking)
    previous=f
  }
  sessionStorage.setItem(key,JSON.stringify(db))
  return db
}
