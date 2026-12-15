# Comunidad Lomas PWA

Prototipo funcional de referencia para el equipo de desarrollo móvil. No es la aplicación oficial ni un entorno de producción.

## Desarrollo local
Node.js 22 (22.12 o superior).
```sh
npm install
npm run dev
npm run build
npm run preview
```

## Flujo de trabajo
- `dev`: iteraciones de diseño y testeo. La primera publicación de Pages corresponde a esta rama.
- `main`: versiones revisadas; no recibe cambios automáticamente.
- Revisar los cambios mediante pull requests.
- Usar exclusivamente datos ficticios. No publicar datos de vecinos, claves, enlaces internos ni material sin autorización.

La pantalla inicial, el icono y los colores son provisionales. Se sustituirán por los componentes y flujos acordados en Figma.

El build muestra su identificador de commit. En la versión publicada, el botón de actualización consulta el identificador del servidor y recarga cuando detecta cambios. La instalación depende del navegador. La caché es de red primero; no se promete soporte offline completo.

## Pendientes técnicos
Confirmar compilación y despliegue en GitHub Actions, generar y versionar package-lock.json, validar instalación en Android e iOS y acordar publicación de la versión estable con el equipo.


## Dependencias reproducibles

El `package-lock.json` forma parte del repositorio. Las compilaciones usan `npm ci` y no resuelven nuevas versiones automáticamente. Playwright también forma parte del lockfile. El job de inicialización solo crea el lockfile si todavía no existe, y valida su instalación antes de guardarlo. Para actualizar dependencias de manera intencional, regenerar el lockfile con Node 22.23.5, revisar el diff y ejecutar todas las pruebas. No eliminar el lockfile ni actualizar paquetes como parte de un cambio de interfaz. Si una dependencia deja de estar disponible, la compilación debe detenerse sin publicar una versión no validada.
