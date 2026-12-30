import {field} from '../../../components/ui.js'
import {editDirectory} from './airlines.js'
export function editAirport(db,row,save){
 const zones=[...new Set(['Asia/Kolkata',...Intl.supportedValuesOf('timeZone')])]
 editDirectory(db,'airports',row,save,field('City','city',row.city)+field('Country','country',row.country)+
 field('Time zone','timezone',row.timezone||'Asia/Kolkata','text','list="zones"')+
 '<datalist id="zones">'+zones.map(z=>'<option>'+z+'</option>').join('')+'</datalist>')
}
