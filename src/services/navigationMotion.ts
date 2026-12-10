import type { ProfilePage } from '../screens/Profile'
import type { BookingPage } from '../screens/Reservations'

// Tab indexes follow the visual order of the global bottom navigation.
export const TAB={inicio:0,tramites:1,gestiones:2,asistencia:3} as const
export type SidePanel='notifications'
export type View=number|SidePanel|'profile'|'agenda'
export type NavIntent={kind:'tab';tab:number;profilePage?:ProfilePage;bookingPage?:BookingPage}|{kind:'side';side:SidePanel|null}|{kind:'profile';page:ProfilePage}|{kind:'agenda'}
export type Motion={from:View;to:View;direction:'left'|'right'}
export type NavigationState={tab:number;side:SidePanel|null;profileOpen:boolean;agendaOpen:boolean;profilePage:ProfilePage;bookingPage:BookingPage;motion:Motion|null;pending:NavIntent|null;revision:number}
export const initialNavigation:NavigationState={tab:TAB.inicio,side:null,profileOpen:false,agendaOpen:false,profilePage:'main',bookingPage:'gestiones',motion:null,pending:null,revision:0}
type Action={type:'request';intent:NavIntent}|{type:'finish';revision:number}
export function visibleView(state:NavigationState):View{return state.side??(state.agendaOpen?'agenda':state.profileOpen?'profile':state.tab)}
function apply(state:NavigationState,intent:NavIntent):NavigationState{
  const from=visibleView(state)
  if(intent.kind==='side'){
    if(state.side===intent.side)return {...state,pending:null,motion:null}
    const to=intent.side??(state.agendaOpen?'agenda':state.profileOpen?'profile':state.tab)
    // Opening a panel respects its physical side; closing reverses that direction.
    const direction=intent.side?'left':'right'
    return {...state,side:intent.side,pending:null,motion:{from,to,direction},revision:state.revision+1}
  }
  if(intent.kind==='profile'){
    const next={...state,side:null,profileOpen:true,agendaOpen:false,profilePage:intent.page,pending:null}
    return from==='profile'?{...next,motion:null}:{...next,motion:{from,to:'profile',direction:'right'},revision:state.revision+1}
  }
  if(intent.kind==='agenda'){
    const next={...state,side:null,profileOpen:false,agendaOpen:true,pending:null}
    return from==='agenda'?{...next,motion:null}:{...next,motion:{from,to:'agenda',direction:'left'},revision:state.revision+1}
  }
  const to=intent.tab
  const next={...state,side:null,profileOpen:false,agendaOpen:false,tab:to,profilePage:intent.profilePage??state.profilePage,bookingPage:intent.bookingPage??state.bookingPage,pending:null}
  if(from===to)return {...next,motion:null}
  // The underlying tab stays selected when a side panel is open. Its index,
  // not the panel's physical location, determines the direction of tab changes.
  const direction=to>state.tab?'left':to<state.tab?'right':from==='profile'?'left':'right'
  return {...next,motion:{from,to,direction},revision:state.revision+1}
}
export function navigationReducer(state:NavigationState,action:Action):NavigationState{
  if(action.type==='request'){
    if(state.motion)return {...state,pending:action.intent}
    return apply(state,action.intent)
  }
  if(!state.motion||action.revision!==state.revision)return state
  const settled:NavigationState={...state,motion:null,pending:null}
  return state.pending?apply(settled,state.pending):settled
}
export function viewRole(state:NavigationState,view:View):'enter'|'exit'|'current'|'hidden'{
  if(state.motion)return view===state.motion.to?'enter':view===state.motion.from?'exit':'hidden'
  return visibleView(state)===view?'current':'hidden'
}
