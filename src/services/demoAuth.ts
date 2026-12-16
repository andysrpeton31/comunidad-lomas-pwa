// This is a client-side demo, not authentication or access control.
export const DEMO = { dni: '00000000', password: 'Demo1234', code: '1234', email: 'vecino@example.invalid', firstName: 'Vecino', lastName: 'De prueba' } as const
const prefix = 'lomas.demo.'
export function readOnboarding() { return localStorage.getItem(prefix + 'onboarding') === '1' }
export function markOnboarding() { localStorage.setItem(prefix + 'onboarding', '1') }
export function hasSession() { return localStorage.getItem(prefix + 'session') === '1' || sessionStorage.getItem(prefix + 'session') === '1' }
export function signIn(remember = true, provider:'dni'|'google'='dni') { signOut(); const storage=remember?localStorage:sessionStorage;storage.setItem(prefix + 'session', '1');storage.setItem(prefix+'provider',provider);markOnboarding() }
export function signOut() { localStorage.removeItem(prefix + 'session'); sessionStorage.removeItem(prefix + 'session');localStorage.removeItem(prefix+'provider');sessionStorage.removeItem(prefix+'provider') }
/** Replay onboarding without deleting confirmed demo gestiones or profile data. */
export function simulateFirstEntry(){signOut();localStorage.removeItem(prefix+'onboarding');restoreDemoAccount()}
export function resetDemo() { signOut(); localStorage.removeItem(prefix + 'onboarding'); localStorage.removeItem(prefix + 'profile'); localStorage.removeItem(prefix+'bookings');localStorage.removeItem(prefix+'sports-enrollments');localStorage.removeItem(prefix+'reports');localStorage.removeItem(prefix+'castrations');localStorage.removeItem(prefix+'castrationNotice');localStorage.removeItem(prefix+'favorites'); localStorage.removeItem(prefix+'bookingCooldown'); restoreDemoAccount() }
export function isDemoDeleted(){return localStorage.getItem(prefix+'deleted')==='1'}
export function restoreDemoAccount(){localStorage.removeItem(prefix+'deleted')}
export function deleteDemoAccount(){signOut();localStorage.removeItem(prefix+'profile');localStorage.removeItem(prefix+'bookings');localStorage.removeItem(prefix+'sports-enrollments');localStorage.removeItem(prefix+'reports');localStorage.removeItem(prefix+'castrations');localStorage.removeItem(prefix+'castrationNotice');localStorage.removeItem(prefix+'favorites');localStorage.removeItem(prefix+'bookingCooldown');localStorage.setItem(prefix+'deleted','1')}
export function passwordChecks(value: string) { return [value.length >= 8, /[A-Z]/.test(value), /[a-z]/.test(value), /[0-9]/.test(value)] }

// Remove the obsolete local credential link from the retired WebAuthn experiment.
try { localStorage.removeItem('lomas.demo.device-access.v1') } catch { /* storage unavailable */ }
