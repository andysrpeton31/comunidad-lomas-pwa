// Provisional taxonomy. Replace this single table with the approved spreadsheet.
export const reportCategories:Record<string,string[]>={
 'Alumbrado Público':['Luminaria intermitente encendida 24 hs','Luminaria no enciende','Parques Municipales - Luminarias'],
 'Arbolado':['Rama caída','Árbol en riesgo','Solicitud de poda'],
 'Automotores':['Vehículo abandonado','Vehículo obstruyendo el paso'],
 'Defensa Civil':['Riesgo en la vía pública','Inundación'],
 'Hacienda':['Consulta de tasas','Inconveniente de pago'],
 'Inspecciones':['Ruidos molestos','Ocupación de vía pública'],
 'Licencias de conducir':['Consulta de atención','Inconveniente con turno'],
 'Higiene urbana':['Residuos sin recolectar','Microbasural','Contenedor dañado'],
 'Vía pública':['Bache','Vereda deteriorada','Señalización dañada'],
 'Espacios verdes':['Juegos dañados','Mantenimiento de plaza'],
 'Desagües':['Sumidero tapado','Desborde de agua'],
 'Tránsito':['Semáforo fuera de servicio','Señal de tránsito dañada']
}
export type ReportStatus='registered'|'pending'|'resolved'|'cancelled'
export type LocalReport={id:string;status:ReportStatus;category?:string;subtype?:string;address?:string;description?:string;createdAt?:number;photos?:string[]}
export const REPORT_KEY='lomas.demo.reports'
export function loadReports():LocalReport[]{try{const v=JSON.parse(localStorage.getItem(REPORT_KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
export function saveReport(report:LocalReport){localStorage.setItem(REPORT_KEY,JSON.stringify([...loadReports(),report]))}
