# Spec Delta

## Purpose
Registrar el check-in en pasos cortos sin cambiar las preguntas, las opciones ni los datos guardados.

## ADDED Requirements

### Requirement: Tres pasos
El check-in SHALL presentar emoción e intensidad, después necesidad y por último la respuesta de cuidado con un texto opcional, indicando el paso actual. SHALL exigir emoción, intensidad y necesidad, y MUST NOT exigir el cuidado escrito.

#### Scenario: Completar sin escribir
- **WHEN** elige emoción, intensidad y necesidad y guarda sin escribir un cuidado
- **THEN** se guarda un registro con los mismos campos que antes de este cambio

#### Scenario: Falta una respuesta obligatoria
- **WHEN** no ha elegido la intensidad en el primer paso
- **THEN** "Siguiente" permanece desactivado

### Requirement: Respuesta en el tercer paso
El tercer paso SHALL mostrar la validación de la emoción y la acción disponible para la necesidad, y SHALL ofrecer "Me está costando" según la regla de intensidad vigente. MUST NOT anunciar recursos que no existen. El agradecimiento SHALL aparecer solo tras guardar.

#### Scenario: Ansiosa con intensidad mucho
- **WHEN** elige Ansiosa, mucho y No sé
- **THEN** ve la validación, la invitación a respirar un minuto y el acceso a "Me está costando"

#### Scenario: Recurso pendiente
- **WHEN** la acción necesita un audio que aún no se ha entregado
- **THEN** ve la validación sin un enlace ni una promesa de audio

### Requirement: Volver sin perder respuestas
El check-in SHALL permitir volver al paso anterior conservando lo elegido y lo escrito.

#### Scenario: Volver desde el último paso
- **WHEN** escribe un cuidado, vuelve al paso anterior y avanza de nuevo
- **THEN** encuentra su necesidad elegida y su texto

#### Scenario: Fallo al guardar
- **WHEN** el guardado falla
- **THEN** permanece en el último paso con sus respuestas y puede intentarlo otra vez

#### Scenario: Salir antes de guardar
- **WHEN** cierra el check-in antes de guardar
- **THEN** no se guarda ningún registro
