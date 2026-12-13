import {useId} from 'react'
export type OnboardingConcept='services'|'culture'|'account'

// Original conceptual vector artwork. No UI screenshots or text embedded in the art.
export function OnboardingIllustration({concept}:{concept:OnboardingConcept}){
 const clip=useId()
 return <svg className="onboarding-art" viewBox="0 0 340 300" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" data-concept={concept}>
  <defs><clipPath id={clip}><rect x="14" y="14" width="312" height="272" rx="52"/></clipPath></defs>
  <rect x="14" y="14" width="312" height="272" rx="52" fill="#F3F7FC"/>
  <g clipPath={'url(#'+clip+')'}>
   <circle cx="170" cy="151" r="111" fill="#E5F0F9"/>
   <path d="M-9 264Q55 222 108 251T223 250Q290 222 350 252V300H-9Z" fill="#D4E8F6"/>
   <g stroke="#8FC3E3" strokeWidth="2.5" strokeLinecap="round"><path d="M43 69v16m-8-8h16M293 205v16m-8-8h16M278 42v12m-6-6h12"/><circle cx="53" cy="191" r="4"/><circle cx="286" cy="101" r="4"/></g>
   {concept==='services'&&<>
    <ellipse cx="172" cy="254" rx="116" ry="12" fill="#BBD9EB" opacity=".65"/>
    {/* Document and municipal calendar, not an interface. */}
    <g transform="rotate(-10 142 149)"><rect x="86" y="54" width="126" height="166" rx="14" fill="#B6D6EB"/><path d="M91 47h89l31 31v128a12 12 0 0 1-12 12H91a12 12 0 0 1-12-12V59a12 12 0 0 1 12-12Z" fill="white" stroke="#236999" strokeWidth="2.5" strokeLinejoin="round"/><path d="M180 47v23a8 8 0 0 0 8 8h23" fill="#E5F0F9" stroke="#236999" strokeWidth="2.5" strokeLinejoin="round"/><rect x="99" y="90" width="39" height="8" rx="4" fill="#236999"/><path d="M100 118h78m-78 16h60m-60 16h66" stroke="#8FC3E3" strokeWidth="5" strokeLinecap="round"/><circle cx="113" cy="184" r="13" fill="#E5F0F9"/><path d="m106 184 5 5 9-11" stroke="#236999" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d="M136 184h38" stroke="#B6D6EB" strokeWidth="5" strokeLinecap="round"/></g>
    <g transform="rotate(9 230 156)"><rect x="172" y="103" width="111" height="115" rx="16" fill="#236999"/><rect x="172" y="124" width="111" height="94" rx="14" fill="#fff" stroke="#236999" strokeWidth="2.5"/><path d="M192 96v18m70-18v18" stroke="#174B72" strokeWidth="6" strokeLinecap="round"/><g fill="#D4E8F6">{[0,1,2].flatMap(y=>[0,1,2,3].map(x=><rect key={y+'-'+x} x={185+x*23} y={143+y*23} width="14" height="14" rx="4"/>))}</g><rect x="231" y="166" width="14" height="14" rx="4" fill="#4CA5D6"/><circle cx="265" cy="204" r="23" fill="#236999"/><path d="m254 204 8 8 14-16" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g transform="translate(40 164)"><path d="M26 82C17 64 13 48 16 25m10 57C36 54 48 41 62 33m-36 49C12 65 2 59-10 54" stroke="#236999" strokeWidth="3" strokeLinecap="round"/><path d="M16 44C-1 36-4 18 7 3 23 11 30 29 16 44Zm24 10c-4-18 7-30 27-31 4 16-5 28-27 31Z" fill="#8FC3E3"/><path d="M7 64C-9 66-21 57-23 43-8 39 4 46 7 64Z" fill="#4CA5D6"/></g>
   </>}
   {concept==='culture'&&<>
    <ellipse cx="170" cy="256" rx="116" ry="12" fill="#BBD9EB" opacity=".65"/>
    {/* A small theater stage, tickets and music represent cultural life. */}
    <rect x="53" y="46" width="234" height="171" rx="23" fill="#174B72"/>
    <rect x="68" y="61" width="204" height="141" rx="15" fill="#236999"/>
    <path d="M68 61h70c-3 44-25 74-70 93V61Zm204 0h-70c3 44 25 74 70 93V61Z" fill="#5BA8D5"/>
    <path d="M68 61q40 22 102 5 62 17 102-5v22q-52 28-102 2-50 26-102-2V61Z" fill="#8FC3E3"/>
    <path d="M68 61v141h32l-10-65q30-28 35-76M272 61v141h-32l10-65q-30-28-35-76" stroke="#174B72" strokeWidth="2" strokeLinecap="round"/>
    <path d="M147 92 111 181h118l-36-89" fill="#E5F0F9" opacity=".22"/>
    <g transform="rotate(-12 146 147)"><path d="M110 115q36-17 69 0l-3 36q-5 33-32 40-27-7-32-40Z" fill="#fff" stroke="#174B72" strokeWidth="2.5"/><path d="M122 135q8-8 16 0m13 0q8-8 16 0m-37 19q14 18 29 0" stroke="#236999" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g transform="rotate(14 192 148)"><path d="M166 113q27-14 57 0l-3 31q-4 28-25 35-24-7-27-35Z" fill="#B6D6EB" stroke="#174B72" strokeWidth="2.5"/><path d="m177 135 12-3m13 0 11 3m-31 22q13-13 25 0" stroke="#236999" strokeWidth="2.5" strokeLinecap="round"/></g>
    <rect x="46" y="203" width="248" height="16" rx="8" fill="#174B72"/>
    <g transform="rotate(-13 112 222)"><path d="M66 200h100v14a9 9 0 0 0 0 18v15H66v-15a9 9 0 0 0 0-18Z" fill="#fff" stroke="#236999" strokeWidth="2.5" strokeLinejoin="round"/><path d="M139 203v40" stroke="#8FC3E3" strokeWidth="2" strokeDasharray="4 4"/><path d="m104 209 5 10 11 2-8 8 2 11-10-6-10 6 2-11-8-8 11-2Z" fill="#5BA8D5"/></g>
    <g transform="translate(242 177)" stroke="#236999" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 43V9l23-6v31" fill="none"/><ellipse cx="10" cy="43" rx="8" ry="6" fill="#236999"/><ellipse cx="33" cy="34" rx="8" ry="6" fill="#236999"/></g>
   </>}
   {concept==='account'&&<>
    <ellipse cx="172" cy="254" rx="116" ry="12" fill="#BBD9EB" opacity=".65"/>
    {/* A portrait medallion, shield and key communicate a personal digital identity. */}
    <circle cx="159" cy="143" r="88" fill="#fff" stroke="#236999" strokeWidth="3"/>
    <circle cx="159" cy="143" r="77" fill="#B6D6EB"/>
    <path d="M89 185q12-30 41-38l29 22 28-22q30 8 42 38a77 77 0 0 1-140 0Z" fill="#236999"/>
    <path d="M144 132h30v31l-15 11-15-11Z" fill="#E1B99C"/>
    <path d="M125 106q0-32 33-34 36 0 36 34l-7 22h-55Z" fill="#174B72"/>
    <path d="M133 107q6-4 13-18 19 19 40 16v19c0 18-11 33-27 33s-26-15-26-33Z" fill="#F0C9AB"/>
    <path d="M145 120h.1m28 0h.1m-21 14q7 6 14 0" stroke="#174B72" strokeWidth="2.7" strokeLinecap="round"/>
    <path d="M144 162l15 12 15-12" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    <g transform="translate(206 133)"><path d="M44 0c13 10 27 13 43 17v35c0 27-17 44-43 59C18 96 1 79 1 52V17C17 13 31 10 44 0Z" fill="#236999" stroke="#fff" strokeWidth="5" strokeLinejoin="round"/><path d="m25 52 13 13 24-29" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/></g>
    <g transform="rotate(-24 78 215)"><circle cx="69" cy="206" r="23" fill="#fff" stroke="#236999" strokeWidth="3"/><circle cx="69" cy="206" r="8" stroke="#5BA8D5" strokeWidth="4"/><path d="M92 206h57v12h-12v10h-13v-10H92Z" fill="#5BA8D5" stroke="#236999" strokeWidth="3" strokeLinejoin="round"/></g>
    <circle cx="240" cy="66" r="21" fill="#fff" stroke="#8FC3E3" strokeWidth="2"/><path d="M231 66h18m-9-9v18" stroke="#236999" strokeWidth="3" strokeLinecap="round"/>
   </>}
  </g>
 </svg>
}
