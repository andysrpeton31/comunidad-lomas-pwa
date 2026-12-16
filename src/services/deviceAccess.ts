// WebAuthn experience for the LOCAL demo only. Local storage is not a trust boundary.
// Production must issue and verify challenges, credentials and sessions on the backend.
const key='lomas.demo.device-access.v1'
type DeviceCredential={id:string;spki:string}
const encode=(v:ArrayBuffer|Uint8Array)=>btoa(String.fromCharCode(...(v instanceof Uint8Array?v:new Uint8Array(v)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
const decode=(v:string):ArrayBuffer=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)).buffer
function stored():DeviceCredential|null{try{const v=JSON.parse(localStorage.getItem(key)||'null');return v&&typeof v.id==='string'&&typeof v.spki==='string'?v:null}catch{return null}}
export const hasDeviceAccess=()=>!!stored()
export function forgetDeviceAccess(){localStorage.removeItem(key)}
export async function deviceAccessAvailable(){try{return window.isSecureContext&&!!window.PublicKeyCredential&&!!navigator.credentials&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()}catch{return false}}
const fresh=()=>crypto.getRandomValues(new Uint8Array(32))
const text=new TextEncoder()
async function checkResponse(client:ArrayBuffer,auth:ArrayBuffer,challenge:Uint8Array,type:string){
 const data=JSON.parse(new TextDecoder().decode(client)),bytes=new Uint8Array(auth)
 if(data.type!==type||data.origin!==location.origin||data.challenge!==encode(challenge)||data.crossOrigin||bytes.length<37||(bytes[32]&5)!==5)throw Error('No se pudo verificar el dispositivo.')
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',text.encode(location.hostname)))
 if(!hash.every((b,i)=>bytes[i]===b))throw Error('La credencial no corresponde a esta aplicación.')
}
// WebAuthn ES256 signatures are ASN.1 DER; Web Crypto expects fixed-width r||s.
function rawSignature(signature:ArrayBuffer):ArrayBuffer{
 const d=new Uint8Array(signature),out=new Uint8Array(64)
 if(d[0]!==48||d[1]!==d.length-2)throw Error('Firma no válida.')
 let p=2
 for(let i=0;i<2;i++){if(d[p++]!==2)throw Error('Firma no válida.');const n=d[p++];if(!n||n>33||p+n>d.length)throw Error('Firma no válida.');let v=d.slice(p,p+n);p+=n;if(v.length===33){if(v[0]!==0)throw Error('Firma no válida.');v=v.slice(1)}out.set(v,i*32+32-v.length)}
 if(p!==d.length)throw Error('Firma no válida.')
 return out.buffer
}
export async function activateDeviceAccess(signal:AbortSignal){
 const challenge=fresh()
 const credential=await navigator.credentials.create({signal,publicKey:{challenge,rp:{name:'Comunidad Lomas · Prototipo',id:location.hostname},user:{id:text.encode('comunidad-lomas-demo-00000000'),name:'vecino-demo',displayName:'Vecino de prueba'},pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'preferred',userVerification:'required'},attestation:'none',timeout:60000}}) as PublicKeyCredential|null
 if(!credential||signal.aborted)throw Error('No se activó el acceso.')
 const response=credential.response as AuthenticatorAttestationResponse
 const spki=response.getPublicKey()
 if(!spki||response.getPublicKeyAlgorithm()!==-7)throw Error('Este dispositivo no admite la credencial de prueba.')
 await checkResponse(response.clientDataJSON,response.getAuthenticatorData(),challenge,'webauthn.create')
 if(signal.aborted)throw Error('Operación cancelada.')
 localStorage.setItem(key,JSON.stringify({id:encode(credential.rawId),spki:encode(spki)}))
}
export async function verifyDeviceAccess(signal:AbortSignal){
 const saved=stored();if(!saved)throw Error('Activá el acceso desde tu cuenta.')
 const challenge=fresh()
 const credential=await navigator.credentials.get({signal,publicKey:{challenge,rpId:location.hostname,allowCredentials:[{type:'public-key',id:decode(saved.id),transports:['internal']}],userVerification:'required',timeout:60000}}) as PublicKeyCredential|null
 if(!credential||encode(credential.rawId)!==saved.id||signal.aborted)throw Error('No se verificó el dispositivo.')
 const response=credential.response as AuthenticatorAssertionResponse
 await checkResponse(response.clientDataJSON,response.authenticatorData,challenge,'webauthn.get')
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',response.clientDataJSON))
 const auth=new Uint8Array(response.authenticatorData),signed=new Uint8Array(auth.length+digest.length)
 signed.set(auth);signed.set(digest,auth.length)
 const pub=await crypto.subtle.importKey('spki',decode(saved.spki),{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,rawSignature(response.signature),signed)||signal.aborted||stored()?.id!==saved.id)throw Error('No se pudo verificar la credencial.')
}
export function deviceAccessError(e:unknown){return e instanceof DOMException&&['NotAllowedError','AbortError'].includes(e.name)?'No se completó la verificación. Podés volver a intentar o ingresar con tu contraseña.':e instanceof DOMException&&e.name==='InvalidStateError'?'Ya existe una credencial para esta cuenta. Revisá las claves de acceso guardadas en tu dispositivo.':'No pudimos verificar el dispositivo. Probá nuevamente o ingresá con tu contraseña.'}
