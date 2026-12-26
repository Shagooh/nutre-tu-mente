# Design

## Context
- El check-in vigente usa `schemaVersion: 2`. `validarCalendario` rechaza una necesidad desconocida o un campo extra, y `prepararDatos` detiene la carga con `storage/invalid`. Una versión de la app que no conozca "Otro" no podría abrir ni sincronizar datos que lo contengan.
- `perfil.momento` y `perfil.estilo` son textos únicos. `momento` se guarda, pero hoy no se usa en ninguna pantalla.
- `fusionarPerfil` compara campo por campo y conserva los campos remotos que no conoce.
- `programarRecordatorios` cancela todos los avisos programados antes de crear los suyos.
- El regreso se calcula solo al arrancar la app, no al traerla de segundo plano.

## Goals / Non-Goals
Goals: escuchar necesidades propias, permitir elecciones múltiples, recibir sin culpa y no perder datos entre versiones.
Non-Goals: analizar el texto libre, migrar registros antiguos, enviar notificaciones desde un servidor o redactar contenido clínico.

## Decisions
1. **"Otro" amplía la versión 2.** Se añade `otro` a las necesidades y un campo opcional `necesidadTexto` (1 a 280 caracteres, sin espacios sobrantes), válido solo con `otro`. Una versión 3 no evitaría el problema con apps antiguas y obligaría a duplicar validaciones. No se reutiliza `cuidado`: responde a otra pregunta.
2. **El texto es opcional.** "Siguiente" se activa al elegir "Otro", aunque no escriba. Si cambia a otra necesidad, el texto se conserva mientras siga en el check-in, pero no se guarda.
3. **Respuesta de cuidado.** Con "Otro" se muestra la validación de la emoción, sin acción, y "Me está costando" según la regla de intensidad vigente.
4. **Primero leer, después ofrecer.** Una entrega acepta los campos nuevos en contratos, reglas y pantallas de consulta; la siguiente añade las opciones. Así se puede retirar la segunda sin dejar datos ilegibles.
5. **Listas nuevas junto a los campos antiguos.** `momentos` (1 a 4) y `estilos` (1 o 2) tienen prioridad. Si faltan, se usa `momento` o `estilo`. Los campos antiguos no se borran ni se reescriben, y un perfil antiguo no se marca como modificado por abrir la app. Las listas se guardan en el orden del catálogo, para que la misma elección en dos teléfonos no parezca un conflicto.
6. **Momentos con utilidad inmediata.** Señalan en la bienvenida el recordatorio que coincide. Si no aportaran nada, no se guardarían (principio 9).
7. **Alternancia de estilos.** Con un estilo, la frase de cada día es la misma que hoy. Con dos, se alterna el estilo por día y se recorre cada lista completa antes de repetir.
8. **Regreso.** Se evalúa al arrancar y al volver de segundo plano, sin depender de la red. Sustituye el texto de la tarjeta actual en Inicio. Se recomienda la tarjeta frente a una pantalla previa, para que "Me está costando" siga cerca. No se menciona cuántos días pasaron. Si no dio nombre, se omite.
9. **Aviso semanal local.** Al abrir la app o traerla de segundo plano se reemplaza un único aviso con identificador propio, fijado para el séptimo día a las 10:00 del teléfono, fuera del horario de descanso del documento (22:00 a 7:30). Se programa con un disparador de fecha de `expo-notifications`, ya instalado. Los recordatorios pasan a cancelarse por identificador para no borrar este aviso, y al revés. Se comprueba en la documentación del SDK 57 antes de escribir código.
10. **Permiso.** Solo se pide al activar el aviso. Si se niega, la opción vuelve a apagarse y se explica cómo cambiarlo. La web no programa avisos y no ofrece esta opción.
11. **Preferencia en el perfil.** `avisoRegreso` es verdadero o falso; si falta, está apagado. Cada teléfono programa el suyo.
12. **Enlace a la lección.** Se abre encima del flujo, que sigue montado; al volver continúa en el mismo paso. Usa el título de la lección como texto, sin redactar contenido nuevo.
13. **Privacidad.** `necesidadTexto` no se incluye en reportes de errores ni en la analítica, y se elimina con el borrado de datos existente.

## Risks / Trade-offs
- Otro teléfono con una versión anterior no podrá sincronizar una cuenta que tenga un registro "Otro" → entregar primero la lectura, publicar la segunda parte cuando la primera esté en uso y comprobar que el fallo conserva la copia local.
- Reglas publicadas tarde → la nube rechazaría los perfiles y check-ins nuevos; quedarían pendientes en el teléfono, sin perderse.
- Texto libre con señales de riesgo → la app no lo interpreta; queda como decisión del equipo clínico.
- Aviso mientras usa otro teléfono → cada teléfono solo conoce sus propias aperturas; se explica al activarlo.
- Dos teléfonos eligen listas distintas sin conexión → se conserva el conflicto de perfil existente, sin elegir por hora.

## Migration Plan
1. Aprobar esta propuesta y las decisiones del equipo clínico.
2. Entrega A: contratos, lectura y reglas, con pruebas del emulador.
3. Con autorización, publicar las reglas en staging y comprobar un perfil antiguo y uno nuevo.
4. Entrega B: opciones, textos y avisos.
5. Repetir en producción en el mismo orden, solo cuando se solicite.

Vuelta atrás: retirar la entrega B y mantener A y las reglas. No volver a una versión anterior a A si existen registros "Otro".

## Open Questions
- [EQUIPO CLÍNICO] ¿Qué texto lleva el aviso semanal? Recomendado: "Cuando quieras, aquí estoy."
- [EQUIPO CLÍNICO] ¿Aprueban mostrar solo la validación al elegir "Otro"?
- [EQUIPO CLÍNICO] ¿Hace falta un acceso a ayuda junto al texto libre?
- [PRODUCTO] El documento de octubre propone el aviso "Volver sin culpa" a los 3 días y la nota de noviembre, a la semana. Se propone solo el de la semana. ¿Se confirma?
- [PRODUCTO] ¿El mensaje de regreso va como tarjeta en Inicio o como pantalla previa? Recomendado: tarjeta.
