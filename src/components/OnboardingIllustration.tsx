import services from '../assets/onboarding/services.webp'
import culture from '../assets/onboarding/culture.webp'
import account from '../assets/onboarding/account.webp'

export type OnboardingConcept='services'|'culture'|'account'
const artwork:Record<OnboardingConcept,string>={services,culture,account}

// Approved Fluent 3D illustrations, bundled locally for offline use.
export function OnboardingIllustration({concept}:{concept:OnboardingConcept}){
 return <img className="onboarding-art" src={artwork[concept]} alt="" aria-hidden="true" data-concept={concept} width={768} height={768} decoding="async" draggable={false}/>
}
