import {MaterialIcon} from './MaterialIcon'
const aliases={calendar:'event_available',clock:'schedule',pin:'location_on',share:'share',sort:'sort',filter:'filter_list',chevron:'chevron_right',expand:'expand_more',accessible:'accessible',registration:'confirmation_number',rain:'rainy',artists:'theater_comedy',star:'star',search:'search',close:'close',list:'list',external:'open_in_new',empty:'event_busy'} as const
export function AgendaIcon({name}:{name:keyof typeof aliases}){return <MaterialIcon name={aliases[name]} className="agenda-icon"/>}
