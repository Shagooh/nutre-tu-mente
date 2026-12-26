# Spec Delta

## Purpose
Dar a Amía una presentación coherente, legible y con el apoyo siempre a la vista.

## ADDED Requirements

### Requirement: Gama y legibilidad
La interfaz SHALL usar la gama Linen, Sky, Berry, Sunrise y Watermelon con texto carbón. El texto SHALL alcanzar un contraste mínimo de 4,5:1, y MUST NOT usarse texto blanco sobre Berry, Sunrise ni Watermelon.

#### Scenario: Comprobar contrastes
- **WHEN** se ejecutan las pruebas de los pares de texto y fondo definidos en el tema
- **THEN** todos alcanzan al menos 4,5:1

### Requirement: Letra con respaldo
La interfaz SHALL usar DM Serif Display en títulos y preguntas y DM Sans en el resto, y SHALL funcionar con la letra del sistema si no se pueden cargar.

#### Scenario: Fallo de carga
- **WHEN** las fuentes no se cargan
- **THEN** la app muestra todas sus pantallas con la letra del sistema

### Requirement: Iconos coherentes
Pestañas y emociones SHALL usar iconos de una misma familia acompañados de su nombre visible o accesible. Los iconos de emociones SHALL identificarse como provisionales hasta la aprobación del equipo clínico.

#### Scenario: Recorrer con lector de pantalla
- **WHEN** una persona recorre las pestañas y las emociones con un lector de pantalla
- **THEN** escucha el nombre de cada una y no la descripción del dibujo

### Requirement: Apoyo visible en Inicio
Inicio SHALL mostrar completo el botón "Me está costando" sin deslizar en una pantalla de 390 × 844 con tamaño de letra normal, sin importar cuántos días haya registrados y cuando no haya un aviso de regreso.

#### Scenario: Árbol con muchos días
- **WHEN** abre Inicio con 14 días registrados en una pantalla de 390 × 844
- **THEN** ve el botón circular completo por encima de las pestañas

#### Scenario: Pantalla estrecha y letra ampliada
- **WHEN** abre Inicio a 320 px de ancho con letra ampliada
- **THEN** la etiqueta del botón se lee completa, el abrazo no tapa contenido y no hay desplazamiento horizontal
