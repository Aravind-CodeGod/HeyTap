import {find,local,next} from '../../utils/format.js'
export const fare=f=>f.base_fare+f.taxes
export const flightDate=(db,f)=>local(f.departure_at,find(db.airports,f.origin_id).timezone).slice(0,10)
export function available(db,f,count){
  return f && ['scheduled','delayed'].includes(f.status) && Date.parse(f.departure_at)>Date.now()
    && f.total_seats-f.booked_seats>=count && find(db.airlines,f.airline_id)?.active
    && find(db.airports,f.origin_id)?.active && find(db.airports,f.destination_id)?.active
}
export function search(db,q,returning=false,after=0){
  const [from,to,date]=returning?[q.to,q.from,q.back]:[q.from,q.to,q.date]
  return db.flights.filter(f=>f.origin_id===from && f.destination_id===to
    && f.cabin_class===q.cabin && Date.parse(f.departure_at)>after
    && flightDate(db,f)===date && available(db,f,q.count))
}

// Index second departures by transfer airport. The summary is for comparison
// only. Seat selection and checkout always operate on the original flights.
export function optionsFor(db,q,includeStops,after=0){
  const first=[], onward=new Map(), choices=[]
  for(const f of db.flights){
    const starts=f.origin_id===q.from
    if(!starts&&(!includeStops||q.to&&f.destination_id!==q.to))continue
    if(f.cabin_class!==q.cabin||Date.parse(f.departure_at)<=after||!available(db,f,q.count))continue
    if(starts){
      if(q.date&&flightDate(db,f)!==q.date)continue
      if(!q.to||f.destination_id===q.to)choices.push(f)
      if(includeStops&&f.destination_id!==q.to)first.push(f)
    }else if(f.destination_id!==q.from){
      if(!onward.has(f.origin_id))onward.set(f.origin_id,[])
      onward.get(f.origin_id).push(f)
    }
  }
  for(const a of first){
    for(const b of onward.get(a.destination_id)||[]){
      const wait=(Date.parse(b.departure_at)-Date.parse(a.arrival_at))/60000
      if(wait<90||wait>360)continue
      choices.push({
        ...a,parts:[a,b],wait,destination_id:b.destination_id,arrival_at:b.arrival_at,
        base_fare:a.base_fare+b.base_fare,taxes:a.taxes+b.taxes,
        status:b.status==='delayed'?'delayed':a.status
      })
    }
  }
  return choices
}
export function seatPlan(db,f){
  const width=f.cabin_class==='Business'?4:6
  const seats=Array.from({length:f.total_seats},(_,i)=>Math.floor(i/width)+1+'ABCDEF'[i%width])
  const occupied=new Set(db.occupied?.[f.id]??db.bookings.filter(b=>b.flight_id===f.id && next[b.status].length).flatMap(b=>b.seats||[]))
  // Older sample bookings carry counts only. Reserve the remaining holds in row order.
  for(const seat of seats){
    if(occupied.size>=f.booked_seats)break
    occupied.add(seat)
  }
  return {width,seats,occupied}
}
