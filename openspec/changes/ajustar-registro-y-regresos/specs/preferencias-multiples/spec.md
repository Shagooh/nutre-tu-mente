# Spec Delta

## Purpose
Reflejar mejor cuándo le cuesta y qué frases la acompañan, sin activar nada que no haya elegido.

## ADDED Requirements

### Requirement: Varios momentos difíciles
La encuesta inicial SHALL permitir elegir uno o varios momentos entre mañana, mediodía, tarde y noche, y quitar una elección. SHALL exigir al menos uno, como hasta ahora.

#### Scenario: Elegir dos momentos
- **WHEN** elige "En la tarde" y "En la noche" y termina la encuesta
- **THEN** el perfil conserva ambos

#### Scenario: Quitar el único momento
- **WHEN** quita el único momento elegido
- **THEN** "Continuar" queda desactivado

### Requirement: Momentos sin activación automática
El paso de recordatorios SHALL señalar con texto los que coinciden con los momentos elegidos y MUST NOT activarlos sin que la persona lo haga.

#### Scenario: Recordatorio que coincide
- **WHEN** elige "En la tarde" y llega a los recordatorios
- **THEN** el de la tarde aparece señalado y apagado

### Requirement: Uno o dos estilos de frases
La bienvenida y Perfil SHALL permitir uno o dos estilos, explicar el máximo y comunicar qué opciones están elegidas. MUST NOT dejar el perfil sin estilo.

#### Scenario: Elegir dos estilos
- **WHEN** elige Motivacionales y Afirmaciones
- **THEN** Inicio alterna cada día una frase de un estilo y otra del otro

#### Scenario: Intentar un tercer estilo
- **WHEN** ya tiene dos estilos y toca un tercero
- **THEN** conserva los dos elegidos y se le indica que puede elegir hasta dos

#### Scenario: Quitar el último estilo
- **WHEN** toca el único estilo elegido
- **THEN** el estilo sigue elegido

#### Scenario: Agotar un estilo
- **WHEN** consulta Inicio en días seguidos del mismo año
- **THEN** no se repite una frase de un estilo antes de mostrar todas las de ese estilo

### Requirement: Compatibilidad del perfil
El sistema SHALL usar el momento y el estilo únicos de los perfiles anteriores mientras no exista una elección nueva, sin modificarlos al abrir la app. La sincronización SHALL conservar ambos formatos y aceptar solo opciones conocidas, sin repetir y dentro del máximo.

#### Scenario: Perfil anterior
- **WHEN** abre la app con el estilo "De autocuidado" guardado antes de este cambio
- **THEN** ve ese estilo elegido y la misma frase del día que vería sin este cambio

#### Scenario: Misma elección en dos teléfonos
- **WHEN** dos teléfonos de la misma cuenta eligen los mismos dos estilos en distinto orden
- **THEN** se sincronizan sin conflicto

#### Scenario: Lista inválida en la nube
- **WHEN** se intenta guardar un perfil con tres estilos o con un momento desconocido
- **THEN** las reglas lo rechazan
