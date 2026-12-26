# Proposal

## Why
La interfaz actual no refleja la marca Amía y reparte la atención entre demasiados elementos. Con 14 días registrados y una pantalla de 390 × 844, "Me está costando" empieza en el píxel 903: la función más importante queda fuera de la primera vista. La responsable del producto pidió una interfaz actual, profesional y minimalista, vio las maquetas, eligió la gama de colores y dio su visto bueno a la dirección visual. El documento de contenido con la actualización del 26-11-2026 pide además nuevos colores, botones "flotando", una estética menos plana y Herramientas a pantalla completa.

## What Changes
- Gama Linen #F7F5F2, Sky #D2DDE7, Berry #D5A0A8, Sunrise #EE9F80 y Watermelon #E37E7F, con texto carbón #38373C. Sustituye al verde, crema y terracota.
- DM Serif Display para títulos y preguntas; DM Sans para el resto.
- Iconos de trazo propios en SVG en lugar de emojis en pestañas, emociones y bosque.
- Controles flotantes: color pleno, esquinas redondas y sombra suave.
- Inicio reordenado: saludo, frase, "Me está costando" circular con el abrazo de Amía, check-in, Mi bosque, pausa y lección. Al deslizar, "Me está costando" sigue visible como botón flotante.
- Herramientas a pantalla completa con tarjetas grandes.
- Check-in en los tres pasos de la sección 8, con las mismas preguntas, opciones y datos guardados. El tercero muestra la respuesta de cuidado y el texto opcional.
- Mi bosque con el árbol primero, solo días registrados, fechas en palabras y leyenda siempre visible.
- Confirmación de borrado con el texto entregado el 26-11-2026.
- Mismo estilo en Aprende, Perfil, Progreso, Me está costando, Respira, Cuenta y bienvenida, sin cambiar su recorrido.

## Capabilities
### New Capabilities
- `identidad-visual`: colores, letra, iconos, legibilidad y jerarquía de Inicio.
- `check-in-por-pasos`: recorrido del check-in en tres pasos.
- `presentacion-bosque`: presentación de los días, el resumen y la leyenda.
### Modified Capabilities
Ninguna especificación principal. `me-esta-costando` conserva sus requisitos. Los cambios pendientes `actualizar-marca-amia-feria` y `actualizar-v1-contenido-y-bosque` siguen vigentes: botón circular y centrado, logo completo, hoja por fecha y leyenda accesible.

## Impact
`src/theme.js`, `src/components/`, `src/screens/`, pestañas, `app/bosque.js`, carga de fuentes y pruebas de pantallas. Dependencia nueva: `expo-font` y los archivos de las dos fuentes (ver design.md). Sin cambios en datos, sincronización, reglas de Firestore, notificaciones ni versión.

Principios de la constitución: 1, 2 y 8 (sin rachas, huecos ni metas), 5 (contenido clínico), 6 (tono), 18 (dependencias justificadas) y 19 (accesible y móvil).

**Requiere revisión del equipo clínico:** los iconos de emociones, que sustituyen a emojis también provisionales. Los colores de emociones no cambian y siguen pendientes. No se modifica ningún texto clínico.

**Requiere visto bueno de marca:** el dibujo del abrazo, que reinterpreta el símbolo del logo.

**Diferencia con el documento por confirmar:** la sección 7 coloca el árbol antes que los botones; aquí "Me está costando" va primero para que se vea al abrir.

Fuera de alcance: opción "Otro", varios momentos, varios estilos de frases, enlace por hambre emocional y aviso semanal, que cambian datos o comportamiento y van en su propia propuesta (ver `docs/PLAN-V1-NOVIEMBRE.md`); textos clínicos, colores de emociones, nuevas especies, modo oscuro, funciones nuevas, cambio del logo, versión y publicación.
