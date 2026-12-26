# Proposal

## Why
La actualización de contenido del 26-11-2026 pide cinco ajustes que cambian lo que la app guarda o cómo recibe a la persona. En ella el equipo propone que se pueda escribir una necesidad que no está en la lista, elegir más de un momento difícil y más de un estilo de frases, llegar a la lección cuando el hambre es emocional y recibir con calidez a quien vuelve. Hoy la app solo admite una opción cerrada en cada caso, y el aviso de regreso dice "Tu planta te estuvo esperando", que puede sonar a reproche.

## What Changes
- **"Otro" en "¿Qué necesito?"**, con un texto opcional de hasta 280 caracteres. El texto se guarda con el check-in y se lee en Mi bosque.
- **Uno o varios momentos difíciles** en la encuesta inicial. En el paso de recordatorios se señala cuáles coinciden con esos momentos. Ninguno se activa solo.
- **Uno o dos estilos de frases**, en la bienvenida y en Perfil. Con dos, se alternan por día.
- **Enlace a la lección "¿Hambre física o emocional?"** en "Me está costando" al elegir hambre emocional, sin perder lo respondido.
- **Mensaje al volver tras 3 días o más** con el texto del documento: "Me alegra que hayas vuelto, [Nombre]. ¿Cómo te va hoy?", y acceso al check-in.
- **Aviso tras una semana sin abrir la app**, apagado por defecto. Se envía una sola vez y no se repite.

## Capabilities
### New Capabilities
- `necesidad-propia`: opción "Otro" en el check-in, su texto y su conservación.
- `preferencias-multiples`: varios momentos y uno o dos estilos de frases.
- `regreso-sin-culpa`: mensaje al volver y aviso opcional tras una semana.
### Modified Capabilities
- `me-esta-costando`: añade el enlace a la lección. Sus requisitos actuales no cambian.

## Impact
- **Datos del teléfono y la nube:** valor `otro` y campo `necesidadTexto` en el check-in; campos `momentos`, `estilos` y `avisoRegreso` en el perfil. Los datos anteriores se conservan sin reescribirlos.
- **Reglas de Firestore:** deben publicarse antes que la app. El pipeline no las publica: es un paso manual y requiere autorización.
- **Código:** contratos de check-in y sincronización, `CheckIn`, `DiasBosque`, `MeCuesta`, `Onboarding`, `Ajustes`, `Hoy`, `store`, `notifications`.
- **Dependencias:** ninguna nueva. Sin cambio de versión.

Principios de la constitución: 2 (volver sin culpa), 5 (textos clínicos), 6 (tono), 7 (ella decide los avisos), 9 (datos mínimos), 10 (borrado total) y 11 (funciona sin cuenta).

**Requiere decisión del equipo clínico:**
1. El texto del aviso semanal. La nota propone "te extraño, ¿quieres chequear cómo estás?". Se recomienda "Cuando quieras, aquí estoy.", que ya está en la sección 5 del documento, porque "te extraño" puede hacer sentir que falló al no entrar.
2. Qué mostrar en el tercer paso al elegir "Otro". El documento no da una acción; se propone solo la validación de la emoción, sin inventar texto.
3. Si el texto libre necesita un acceso visible a ayuda. La app no lo lee ni detecta riesgo.

**Fuera de alcance:** color de hojas personalizado y sección de autoconocimiento (falta definirlos); textos de la pausa, la ola del impulso y los ejercicios de comer con presencia (los redacta el equipo); estilo "Calma" y banco de frases nuevo (entrega 7); frases en los horarios difíciles y las demás notificaciones (entrega 8); editar los momentos en Perfil y el diagnóstico de 12 preguntas (entrega 5); versión y publicación.
