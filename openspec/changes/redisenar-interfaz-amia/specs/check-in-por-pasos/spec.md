# Spec Delta

## Purpose
Registrar el check-in en pasos cortos sin cambiar las preguntas, las opciones ni los datos guardados.

## ADDED Requirements

### Requirement: Tres pasos
El check-in SHALL presentar emoción e intensidad, después necesidad y por último el cuidado opcional, indicando el paso actual. SHALL exigir emoción, intensidad y necesidad, y MUST NOT exigir el cuidado escrito.

#### Scenario: Completar sin escribir
- **WHEN** elige emoción, intensidad y necesidad y guarda sin escribir un cuidado
- **THEN** se guarda un registro con los mismos campos que antes de este cambio

#### Scenario: Falta una respuesta obligatoria
- **WHEN** no ha elegido la intensidad en el primer paso
- **THEN** "Siguiente" permanece desactivado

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
