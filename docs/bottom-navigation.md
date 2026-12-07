# Navegación inferior
Orden lógico fijo: Inicio, Gestiones, Perfil, Asistencia. Solo origen visible y destino se animan, exactamente un ancho de pantalla en 280 ms. Al avanzar, el destino entra por derecha; al retroceder, por izquierda; nunca se muestran pestañas intermedias. Cabecera y footer fijos. Cada vista mantiene su scroll propio y estado; las inactivas son inertes. Se conservan los flujos y los avisos; no se añade swipe. Respeta movimiento reducido. No se modifica Figma.

La navegación inferior permanece operativa con menú o notificaciones abiertos. Seleccionar una pestaña cierra el panel y activa su destino; solo se bloquea durante los diálogos modales que requieren resolver o cerrar el aviso. La campana alterna apertura y cierre de notificaciones.

Se elimina el botón flotante DEV y los 44 px de espacio adicional en cada panel. Los avisos de perfil quedan a 12 px del borde inferior de su contenedor; el área segura y el espacio de la navegación inferior se conservan.

## Coordinación de transiciones
Una sola transición entre dos vistas montadas. Si hay menú/notificaciones abiertos y se toca otra pestaña, el panel visible sale directamente y el destino entra según el índice de la pestaña que estaba activa: derecha si aumenta, izquierda si disminuye (dirección del contenido inversa). No se revela la pestaña de origen ni se cierra primero el panel. Si se toca la misma pestaña, se cierra el panel en su dirección natural y se conserva el subflujo. Abrir y cerrar mediante cabecera respeta el lado físico del panel. El último destino solicitado durante el movimiento se conserva. Duración 280 ms, animationend con respaldo 340ms, movimiento reducido respetado. Las seis vistas permanecen montadas, pero solo el par de transición es visible y ninguna es interactiva durante el movimiento. La navegación inferior y la cabecera siguen disponibles.

## Cabecera compacta
Cabecera común sin saludo ni CGM, con logo, hamburguesa/flecha y campana centrados verticalmente. Padding vertical 16px (más safe area superior), altura de fila 52px. El saludo dinámico se muestra únicamente dentro del contenido blanco de Inicio, antes del buscador, como título 24px. El CGM existente de prueba (Lomas) se traslada a una fila informativa de solo lectura en Cuenta > Mi perfil; no se inventa asignación geográfica ni se añade un flujo de edición. No se modifica la navegación horizontal.
