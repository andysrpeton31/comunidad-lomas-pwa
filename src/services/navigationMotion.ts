import type { ProfilePage } from '../screens/Profile'
import type { BookingPage } from '../screens/Reservations'

export type SidePanel='menu'|'notifications'
export type NavIntent={kind:'tab';tab:number;profilePage?:ProfilePage;bookingPage?:BookingPage}|{kind:'side';side:SidePanel|null}
export type NavigationState={tab:number;side:SidePanel|null;profilePage:ProfilePage;bookingPage:BookingPage;phase:'idle'|'tabs'|'panel';pending:NavIntent|null;revision:number}
export const initialNavigation:NavigationState={tab:0,side:null,profilePage:'main',bookingPage:'gestiones',phase:'idle',pending:null,revision:0}
type Action={type:'request';intent:NavIntent}|{type:'finish';revision:number}
function apply(state:NavigationState,intent:NavIntent):NavigationState{
  if(intent.kind==='side'){
    if(state.side===intent.side)return {...state,pending:null,phase:'idle'}
    return {...state,side:intent.side,pending:null,phase:'panel',revision:state.revision+1}
  }
  // Close the side panel before moving the inner track. Simultaneous nested transforms
  // otherwise cancel, double the distance, or expose an intermediate blank strip.
  if(state.side)return {...state,side:null,pending:intent,phase:'panel',revision:state.revision+1}
  const moved=state.tab!==intent.tab
  return {...state,tab:intent.tab,profilePage:intent.profilePage??state.profilePage,bookingPage:intent.bookingPage??state.bookingPage,pending:null,phase:moved?'tabs':'idle',revision:state.revision+(moved?1:0)}
}
export function navigationReducer(state:NavigationState,action:Action):NavigationState{
  if(action.type==='request'){
    if(state.phase!=='idle')return {...state,pending:action.intent}
    return apply(state,action.intent)
  }
  if(state.phase==='idle'||action.revision!==state.revision)return state
  const settled:NavigationState={...state,phase:'idle',pending:null}
  return state.pending?apply(settled,state.pending):settled
}
