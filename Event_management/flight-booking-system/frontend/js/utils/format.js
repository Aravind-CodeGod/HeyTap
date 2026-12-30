export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';')
export const title = s => s.charAt(0).toUpperCase()+s.slice(1)
export const money = paise => (paise/100).toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:paise%100?2:0})
export const zone = 'Asia/Kolkata'
const clocks = new Map()
export function local(at, timeZone=zone) {
  if(!clocks.has(timeZone)) clocks.set(timeZone,new Intl.DateTimeFormat('sv-SE',{timeZone,dateStyle:'short',timeStyle:'short'}))
  return clocks.get(timeZone).format(new Date(at)).slice(0,16).replace(' ','T')
}
export const day = at => local(at).slice(0,10)
export const today = () => day(Date.now())
export const stamp = at => new Date(at).toLocaleString('en-GB',{timeZone:zone, day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
export function instant(value,timeZone) {
  const target = Date.parse(value+'Z')
  let guess = target
  for(let i=0;i<3;i++) guess += target-Date.parse(local(guess,timeZone)+'Z')
  if(local(guess,timeZone)!==value) throw Error('This local time does not exist. Check the airport time zone.')
  return new Date(guess).toISOString()
}
export const states=['confirmed','pending','cancelled','failed']
export const next={pending:['confirmed','cancelled','failed'],confirmed:['cancelled'],cancelled:[],failed:[]}
export const badge = state => `<span class="badge ${esc(state)}">${esc(title(state))}</span>`
export const find = (rows,id) => rows.find(row=>row.id===id)
export const matches = (term,...values) => values.join(' ').toLowerCase().includes(term.trim().toLowerCase())
