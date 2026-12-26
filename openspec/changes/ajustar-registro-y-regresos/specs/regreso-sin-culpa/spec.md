# Spec Delta

## Purpose
Recibir con calidez a quien vuelve y ofrecer, solo si lo elige, una invitación tras una semana.

## ADDED Requirements

### Requirement: Mensaje al volver
Tras 3 días o más sin abrir la app, Inicio SHALL mostrar "Me alegra que hayas vuelto, [Nombre]. ¿Cómo te va hoy?" con acceso al check-in y una forma de cerrarlo. MUST NOT mencionar cuántos días pasaron ni presentar la ausencia como una falta.

#### Scenario: Volver después de cuatro días
- **WHEN** abre la app cuatro días después de la última vez
- **THEN** ve el mensaje con su nombre, sin el número de días, y puede ir al check-in

#### Scenario: Sin nombre
- **WHEN** vuelve y no había indicado un nombre
- **THEN** el mensaje se lee completo sin un espacio o una coma sobrante

#### Scenario: Volver al día siguiente
- **WHEN** abre la app al día siguiente
- **THEN** no ve el mensaje

#### Scenario: App en segundo plano
- **WHEN** trae la app de segundo plano tras cuatro días, sin conexión
- **THEN** ve el mensaje una vez y puede cerrarlo

### Requirement: Aviso semanal elegido
El sistema SHALL ofrecer en los recordatorios un aviso para cuando pase una semana sin abrir la app en ese teléfono. SHALL estar apagado por defecto y SHALL pedir permiso solo al activarlo. La web MUST NOT ofrecerlo.

#### Scenario: Sin activarlo
- **WHEN** termina la bienvenida sin tocar esta opción
- **THEN** no se pide permiso ni se programa el aviso

#### Scenario: Permiso negado
- **WHEN** lo activa y niega el permiso
- **THEN** la opción queda apagada, ve cómo cambiarlo y el resto de la app sigue funcionando

### Requirement: Un solo aviso
El sistema SHALL programar como máximo un aviso de regreso, para el séptimo día desde la última apertura a las 10:00 del teléfono. SHALL reemplazarlo en cada apertura y MUST NOT repetirlo si no vuelve. Al tocarlo SHALL abrir el check-in.

#### Scenario: Abrir antes de la semana
- **WHEN** abre la app el sexto día
- **THEN** el aviso anterior se cancela y queda uno para siete días después

#### Scenario: No volver
- **WHEN** pasan tres semanas sin abrir la app
- **THEN** recibió un solo aviso

#### Scenario: Cambiar otros recordatorios
- **WHEN** cambia la hora de un recordatorio diario
- **THEN** el aviso semanal sigue programado, y desactivar el semanal no cancela los diarios

#### Scenario: Borrar los datos
- **WHEN** borra sus datos
- **THEN** no queda ningún aviso programado

### Requirement: Texto aprobado del aviso
El aviso MUST NOT publicarse hasta que el equipo clínico apruebe su texto, y MUST NOT usar urgencia, rachas ni culpa.

#### Scenario: Texto sin aprobar
- **WHEN** falta la aprobación del texto
- **THEN** la opción no se muestra y la tarea de publicación sigue pendiente
