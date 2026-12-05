// This is a client-side demo, not authentication or access control.
export const DEMO = { dni: '00000000', password: 'Demo1234', code: '123456', email: 'vecino@example.invalid', firstName: 'Vecino', lastName: 'De prueba' } as const
const prefix = 'lomas.demo.'
export function readOnboarding() { return localStorage.getItem(prefix + 'onboarding') === '1' }
export function markOnboarding() { localStorage.setItem(prefix + 'onboarding', '1') }
export function hasSession() { return localStorage.getItem(prefix + 'session') === '1' || sessionStorage.getItem(prefix + 'session') === '1' }
export function signIn(remember = true) { signOut(); (remember ? localStorage : sessionStorage).setItem(prefix + 'session', '1'); markOnboarding() }
export function signOut() { localStorage.removeItem(prefix + 'session'); sessionStorage.removeItem(prefix + 'session') }
export function resetDemo() { signOut(); localStorage.removeItem(prefix + 'onboarding'); localStorage.removeItem(prefix + 'profile'); localStorage.removeItem(prefix+'bookings'); localStorage.removeItem(prefix+'bookingCooldown'); restoreDemoAccount() }
export function isDemoDeleted(){return localStorage.getItem(prefix+'deleted')==='1'}
export function restoreDemoAccount(){localStorage.removeItem(prefix+'deleted')}
export function deleteDemoAccount(){signOut();localStorage.removeItem(prefix+'profile');localStorage.removeItem(prefix+'bookings');localStorage.removeItem(prefix+'bookingCooldown');localStorage.setItem(prefix+'deleted','1')}
export function passwordChecks(value: string) { return [value.length >= 8, /[A-Z]/.test(value), /[a-z]/.test(value), /[0-9]/.test(value)] }
