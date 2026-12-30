import {day,instant,find} from '../../utils/format.js'

// One inventory for the two static previews. Each row is a single cabin.
export function extendSchedule(db){
  const routes=[
    ['DEL','BOM',130,3899],['DEL','GOI',155,4699],['DEL','DXB',230,12599],
    ['DEL','SIN',350,16990],['DEL','BLR',165,4490],['DEL','HYD',135,4200],
    ['DEL','COK',190,5900],['DEL','MAA',175,4900],['DEL','CCU',145,3850],
    ['BOM','GOI',70,2650],['BOM','BLR',110,3650],['BLR','SIN',280,14000],
    ['BOM','DXB',185,11500],['BLR','GOI',75,3100],['BLR','HYD',70,3250]
  ]
  const carriers=['6E','AI','QP','SG']
  routes.forEach(([a,b,duration,price],i)=>{
    for(const [origin_id,destination_id] of [[a,b],[b,a]]){
      const origin=find(db.airports,origin_id)
      const direction=origin_id===a?0:1
      for(let d=0;d<=14;d++){
        const date=day(Date.now()+86400000*d)
        const cabins=['Economy','Economy','Economy','Business']
        cabins.forEach((cabin_class,j)=>{
          const airline_id=carriers[(i+j)%4]
          const number=1100+i*10+direction*5+j
          const time=['07:20','12:40','18:15','15:30'][j]
          const departure_at=instant(date+'T'+time,origin.timezone)
          const arrival_at=new Date(Date.parse(departure_at)+(duration+[0,15,-5,10][j])*60000).toISOString()
          const taxes=54000
          const amount=price+[0,720,395,4800][j]+((d+i)%4)*100
          db.flights.push({
            id:'D'+number+date,flight_no:airline_id+' '+number,airline_id,origin_id,destination_id,
            departure_at,arrival_at,cabin_class,total_seats:j===3?24:72,booked_seats:0,
            base_fare:amount*100-taxes,taxes,currency:'INR',status:'scheduled'
          })
        })
      }
    }
  })
}
