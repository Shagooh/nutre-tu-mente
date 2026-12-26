# Spec Delta

## Purpose
Mostrar el árbol y los días registrados con claridad y sin señalar ausencias.

## ADDED Requirements

### Requirement: Solo días registrados
Mi bosque SHALL mostrar los días con registro del mes elegido y MUST NOT mostrar casillas, huecos ni marcas para los días sin registro.

#### Scenario: Mes con ausencias
- **WHEN** abre un mes con registros los días 1, 2 y 4
- **THEN** ve esos tres días seguidos y ninguna señal del día 3

### Requirement: Detalle comprensible
Al tocar un día, el sistema SHALL mostrar la fecha en palabras, emoción, intensidad, necesidad, cuidado escrito y estado de la fecha y sincronización. Los registros históricos SHALL conservar su ánimo original.

#### Scenario: Consultar un día
- **WHEN** toca el día 24 de diciembre
- **THEN** lee "24 de diciembre" con los datos de ese registro

### Requirement: Resumen y leyenda
Mi bosque SHALL mostrar las tres emociones más frecuentes del mes y una leyenda siempre visible con el nombre, color e icono de cada emoción. Inicio y Progreso SHALL mostrar el árbol sin la leyenda completa y con acceso a Mi bosque.

#### Scenario: Consultar la leyenda
- **WHEN** recorre Mi bosque
- **THEN** encuentra, sin abrir nada, las diez emociones con su nombre, color e icono

#### Scenario: Abrir Inicio o Progreso
- **WHEN** abre Inicio o Progreso con días registrados
- **THEN** ve su árbol y un acceso a Mi bosque, sin la leyenda completa
