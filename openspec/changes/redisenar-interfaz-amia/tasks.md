# Tasks

Cada tarea técnica dura como máximo dos horas. No empezar antes de aprobar esta propuesta.

## 1. Base visual (primer Pull Request)
- [x] 1.1 Leer la documentación de Expo SDK 57 sobre fuentes, instalar con `npx expo install expo-font` y cargar las dos fuentes con respaldo del sistema; probar carga y fallo.
- [x] 1.2 Definir colores por función en `src/theme.js` y probar automáticamente los contrastes de texto; definir la sombra de los controles flotantes en iOS, Android y web.
- [x] 1.3 Crear `Icono` y sustituir los emojis de las pestañas, con etiqueta accesible.
- [x] 1.4 Adaptar botones, tarjetas, opciones, escala y textos de `ui.js`.
- [x] 1.5 Aplicar la base a Aprende, Perfil y Cuenta, y usar el texto de borrado del 26-11-2026 conservando el aviso de cierre de sesión.
- [x] 1.6 Aplicar la base a Me está costando, Respira y bienvenida sin cambiar pasos ni textos.
- [x] 1.7 Rehacer Herramientas a pantalla completa solo con herramientas disponibles.
- [x] 1.8 Ejecutar lint, typecheck y `npm test`.

## 2. Inicio y check-in (segundo Pull Request)
- [x] 2.1 [MARCA] Registrar la decisión sobre el abrazo: aprobado por el equipo de producto el 25-12-2026.
- [ ] 2.2 [EQUIPO CLÍNICO] Registrar la revisión de los iconos de emociones; mantener el aviso de provisional mientras falte.
- [x] 2.3 Reordenar Inicio con el botón circular visible en la primera pantalla y conservar los avisos condicionales; añadir el botón flotante al deslizar.
- [x] 2.4 Dividir el check-in en tres pasos con la respuesta de cuidado en el tercero y adaptar sus pruebas, sin cambiar el registro guardado.
- [x] 2.5 Probar vuelta atrás, error de guardado y botón Atrás de Android.

## 3. Bosque y progreso (tercer Pull Request)
- [ ] 3.1 Separar árbol, días, resumen y leyenda de `RobleMensual`.
- [ ] 3.2 Mostrar días registrados, fechas en palabras y detalle con estado de sincronización.
- [ ] 3.3 Simplificar el árbol en Inicio y Progreso y aplicar la base a Progreso.

## 4. Verificación
- [ ] 4.1 Ejecutar lint, typecheck, `npm test` y `npx @fission-ai/openspec@1.14.3 validate --all --strict`.
- [ ] 4.2 Revisar los escenarios a 320 y 390 px y con letra ampliada en web.
- [ ] 4.3 Revisar en Android y en iPhone con Expo Go; anotar lo que quede pendiente.
