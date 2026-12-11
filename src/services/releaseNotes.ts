// Includes pending changes since last successful deployment (6CC).
export const releaseNotes=[
 {title:'DEV y apariencia de Trámites',description:'Autocompletado únicamente para formularios y datos de prueba, no para selección de fechas, canchas, tipo de juego, especie, sexo, categorías ni aceptación simple. Cartelera conserva autocompletado solo si hay acompañantes; Trámites usa Primary 50 y Lightbulb 2 de Google.'},
 {title:'Cartelera teatral · filtros',description:'Buscador, categoría y Más filtros con el mismo drawer de Agenda: categoría, mes de función y switch de entradas disponibles, selección combinable, contador y limpieza.'},
 {title:'Navegación y buscador de Inicio',description:'Flecha superior para volver un paso; Cancelar gestión al confirmar un trámite, y Conservar reserva/turno al cancelar una gestión registrada. Inicio conserva el texto escrito al seleccionar una sugerencia y se limpia al regresar; X en Primary 600.'},
 {title:'Cartelera teatral · flujo funcional de prueba',description:'Ingreso, catálogo, búsqueda, ficha, selección de función, acompañantes, resumen, confirmación y cancelación en Mis gestiones. Fotografías pendientes; datos y entradas de demostración, sin QR ni correo reales.'},
 {title:'Desarrollo 2 · Pádel y Agenda',description:'Tres estados iniciales de Pádel, preferencia local de aviso, progreso de tres pasos y acceso a la gestión vigente. Agenda abre directamente el listado y actualiza filtros por tipo de actividad.'},
 {title:'Reinicio de trámites y disponibilidad DEV',description:'Pádel informa desde el ingreso si existe una reserva vigente o no hay horarios. Cancelar libera la restricción; DEV respeta las reglas y permite finalizar únicamente la simulación de falta de turnos. Castración informa si no hay cupos. Los tres trámites reinician borradores al volver a ingresar y conservan gestiones confirmadas.'},
 {title:'Envío de reportes vecinales',description:'Autocompletado final con imagen liviana, envío con la foto incluida y mensajes visibles ante datos inválidos o problemas de guardado; permite reintentar. El resumen final muestra el texto del vecino, igual que Mis gestiones.'},
 {title:'Ajustes de iconografía',description:'CGM con edificio Apartment de Google Outlined 400, 20 px centrado dentro de círculo blanco de 32 px. Mascotas en Primary 600 en la vista previa de horarios; tinta neutra únicamente en resumen final, comprobante y Mis gestiones. Selección conserva colores originales.'},
 {title:'Autocompletado DEV',description:'Botón reutilizable para login, registro, recuperación, perfil, correo y códigos, newsletter, reservas, castración y reportes. Datos ficticios válidos y turnos disponibles; no envía ni confirma automáticamente.'},
 {title:'Inputs y dropdowns',description:'Estados unificados: 56 px de altura, radio 16 px y Montserrat 16 px.'},
 {title:'Contenido y foco',description:'Texto regular, fondo blanco y borde fino al completar; foco Primary 600 y error rojo con trazo de 2 px visuales.'},
 {title:'Iconografía global',description:'Material Symbols Outlined 400; navbar, campana y flecha de retorno originales. Perro y gato recuperan sus pictogramas originales en selección, resumen, ticket y detalle.'},
 {title:'Buscadores',description:'Lupa oficial Google search en Inicio y Trámites, 24 px.'},
 {title:'Ayuda de favoritos',description:'Tooltip con Light Bulb Circle de Google, mismo comportamiento.'},
 {title:'Menú DEV y publicación',description:'Chevron centrado que gira 180° sin desplazarse; corregida la prueba de transición del estado deshabilitado.'}
] as const
