# Design

## Context
Los colores viven en `src/theme.js`, pero varias pantallas los aplican con estilos propios. Los iconos son emojis en `Text`. No hay fuentes propias. `CheckIn` muestra todo en una página y valida al guardar. `RobleMensual` se usa en Inicio, Progreso y Mi bosque, y en los tres pinta la leyenda completa. `react-native-svg` ya está instalado.

## Goals / Non-Goals
Goals: marca reconocible, una acción clara por pantalla, apoyo visible al abrir y contraste AA.
Non-Goals: cambiar datos, contenido clínico, rutas o reglas del árbol.

## Decisions
1. **Colores por función.** Linen: fondo. Sky: bienvenida de Inicio y detalle del día. Berry: selección y pestaña activa. Sunrise: solo "Me está costando". Watermelon: solo dibujo, nunca errores. Carbón: texto y botones principales. Contraste medido del carbón: Linen 10,84; Sky 8,56; Sunrise 5,57; Berry 5,29; Watermelon 4,25. El blanco da entre 2,12 y 2,78 sobre Berry, Sunrise y Watermelon, por lo que no se usa ahí.
2. **Selección con más de una señal.** Berry, borde carbón, letra más gruesa y estado accesible.
3. **Fuentes con `expo-font` y `useFonts`.** La documentación de SDK 57 lo indica como incluido en Expo Go; el complemento de configuración necesita compilar de nuevo. Los archivos se guardan en el repositorio para funcionar sin conexión, junto con su licencia. Si fallan, la app sigue con la letra del sistema y no se bloquea.
4. **Iconos propios.** Un componente `Icono` con `react-native-svg`, sin añadir una biblioteca. El campo `icono` del contenido se conserva para no tocar datos ni textos.
5. **Abrazo.** Trazo SVG decorativo, oculto a lectores de pantalla. El botón mantiene el diámetro de 160 y su ajuste al tamaño de letra; si crece, el dibujo crece con él y no tapa contenido.
6. **Check-in.** Un solo componente con estado de paso. Paso 1: emoción e intensidad. Paso 2: necesidad. Paso 3: cuidado opcional y Guardar. El registro, la captura de fecha y el reintento no cambian. El botón Atrás de Android retrocede un paso antes de cerrar.
7. **Bosque.** `RobleMensual` separa árbol, días, resumen y leyenda. Inicio y Progreso muestran solo el árbol y el acceso a Mi bosque.

## Risks / Trade-offs
- Tres pasos piden más toques → menos decisiones a la vez y vuelta atrás sin perder respuestas.
- Las pruebas buscan emojis, `Chip` y el formulario completo → se adaptan al recorrido, sin quitar comprobaciones de datos.
- Letra ampliada en 320 px → el contenido se desliza y ninguna etiqueta se corta.
- Mezcla temporal de estilos entre entregas → la primera entrega aplica la base a todas las pantallas.

## Open Questions
- [EQUIPO CLÍNICO] ¿Aprueban los diez iconos de emociones?
- [MARCA] ¿Se aprueba el abrazo como dibujo de Inicio?
