# Spec Delta

## Purpose
Permitir que la persona nombre una necesidad que no está en la lista, sin exigirle que escriba.

## ADDED Requirements

### Requirement: Opción Otro
El segundo paso del check-in SHALL ofrecer "Otro" al final de las necesidades. Al elegirlo, SHALL mostrar un texto opcional de hasta 280 caracteres y MUST NOT exigirlo para continuar.

#### Scenario: Escribir una necesidad propia
- **WHEN** elige "Otro", escribe "Silencio", continúa y guarda
- **THEN** el registro conserva la necesidad "Otro" y el texto "Silencio"

#### Scenario: Elegir Otro sin escribir
- **WHEN** elige "Otro" y no escribe nada
- **THEN** puede continuar y guardar, y el registro no incluye un texto vacío

#### Scenario: Cambiar de opción
- **WHEN** escribe en "Otro" y después elige "Descansar"
- **THEN** el registro guardado contiene "Descansar" y no contiene el texto

#### Scenario: Volver al paso anterior
- **WHEN** escribe en "Otro", va al tercer paso y vuelve
- **THEN** encuentra "Otro" elegido y su texto

### Requirement: Respuesta sin contenido inventado
Al elegir "Otro", el tercer paso SHALL mostrar la validación de la emoción y el acceso a "Me está costando" según la regla de intensidad vigente. MUST NOT mostrar una acción que el equipo clínico no haya entregado.

#### Scenario: Ansiosa, mucho y Otro
- **WHEN** elige Ansiosa, mucho y "Otro"
- **THEN** ve la validación de Ansiosa y el acceso a "Me está costando", sin otra acción

### Requirement: Consulta y privacidad del texto
Mi bosque SHALL mostrar el texto en el detalle del día. El texto SHALL sincronizarse solo con la cuenta de la persona, SHALL eliminarse al borrar sus datos y MUST NOT incluirse en reportes de errores ni en analítica.

#### Scenario: Leer el día
- **WHEN** abre en Mi bosque un día guardado con "Otro" y texto
- **THEN** lee "Otro" y lo que escribió

#### Scenario: Error durante el guardado
- **WHEN** falla el guardado y se envía un reporte
- **THEN** el reporte no contiene el texto y el formulario lo conserva

### Requirement: Compatibilidad de registros
El sistema SHALL conservar sin cambios los registros anteriores. SHALL rechazar un texto de más de 280 caracteres o asociado a una necesidad distinta de "Otro", tanto en el teléfono como en las reglas de la nube.

#### Scenario: Abrir datos anteriores
- **WHEN** abre la app con check-ins guardados antes de este cambio
- **THEN** los ve igual y no quedan marcados como pendientes de subir por esta causa

#### Scenario: Registro inválido en la nube
- **WHEN** se intenta crear un check-in "Descansar" con texto de "Otro"
- **THEN** las reglas lo rechazan

#### Scenario: Retirar la opción
- **WHEN** se retira la opción de la pantalla y se mantiene la lectura
- **THEN** los registros "Otro" existentes se siguen abriendo y sincronizando
