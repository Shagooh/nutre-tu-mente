# Spec Delta

## ADDED Requirements

### Requirement: Lección sobre hambre emocional
Al elegir "Hambre emocional", el sistema SHALL ofrecer un enlace opcional a la lección "¿Hambre física o emocional?". Abrirlo MUST NOT borrar las respuestas, guardar el registro ni impedir continuar el flujo.

#### Scenario: Leer y volver
- **WHEN** elige "Hambre emocional", abre la lección y vuelve
- **THEN** está en el mismo paso, con "Hambre emocional" elegida y su calma inicial conservada

#### Scenario: No abrir la lección
- **WHEN** elige "Hambre emocional" y pulsa "Continuar"
- **THEN** avanza al siguiente paso sin abrir la lección

#### Scenario: Otra respuesta
- **WHEN** elige "Hambre física" o "No lo sé"
- **THEN** no ve el enlace
