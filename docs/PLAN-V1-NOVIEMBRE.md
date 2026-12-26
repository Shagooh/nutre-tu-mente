# Plan V1 con la actualización del 26-11-2026

Estado: propuesta del 25-12-2026. No declara funciones implementadas.

El documento "App Nutrimind — Contenido para desarrollo" recibido en PDF mantiene el mismo texto que
`docs/referencias/contenido-desarrollo-2026-10-26.md` (comparado por recuento de palabras) y añade 13 observaciones y una
imagen con la gama de colores. La Fase 2 queda fuera.

## Observaciones del 26-11-2026

| Observación | Destino |
| --- | --- |
| Nuevos colores; botones flotantes; Herramientas a pantalla completa; aviso al borrar | Entregas 1 a 3, `redisenar-interfaz-amia` |
| "Otro" con texto en ¿Qué necesito?; varios momentos difíciles; uno o dos estilos de frases | Entrega 4. Cambian datos y reglas de Firestore |
| Enlace a la lección cuando el hambre es emocional; texto del regreso tras 3 días; aviso tras una semana | Entrega 4 |
| Color de hojas normal o personalizado | Por aclarar: la nota dice "no aún" y también "vamos a poner" |
| Sección de autoconocimiento | Falta definir su contenido |
| Pausa, ola del impulso y ejercicios de comer con presencia | Faltan textos del equipo |

"Te extraño" en el aviso semanal debe revisarse frente al principio 2 de la constitución (volver sin culpa).

## Entregas

| Entrega | Contenido | Qué la bloquea |
| --- | --- | --- |
| 1. Base visual | Colores, letra, iconos, controles flotantes, Herramientas, aviso de borrado | Nada externo |
| 2. Inicio y check-in | Nuevo Inicio y tres pasos | Marca: abrazo. Equipo clínico: iconos |
| 3. Bosque y progreso | Días, resumen y leyenda | Nada externo; las seis especies siguen pendientes de sus SVG |
| 4. Ajustes de noviembre | "Otro", momentos, estilos, enlace, regresos | Aprobar `ajustar-registro-y-regresos`; equipo clínico: aviso semanal y "Otro"; reglas publicadas antes que la app |
| 5. Diagnóstico y preferencias | 12 preguntas, resultado, siete preferencias, derivación y edad | Acuerdo sobre datos (tarea 5.1), textos de derivación y menores |
| 6. Herramientas nuevas | Me está costando completo, ¿Tengo hambre?, Acabo de comer, Diario | Aprobación clínica, protocolo de crisis, acuerdo sobre datos |
| 7. Contenido y seguimiento | Audios, cápsulas 1 a 4, frases, Mi semana, Mis logros | Archivos de audio y textos |
| 8. Notificaciones y salida | Categorías, no molestar, pruebas en teléfonos y staging | Entregas anteriores |

Las entregas 5 a 8 ya tienen criterios en `docs/HOJA-DE-RUTA-V1.md`. Cada una necesita su propuesta OpenSpec antes del código.
