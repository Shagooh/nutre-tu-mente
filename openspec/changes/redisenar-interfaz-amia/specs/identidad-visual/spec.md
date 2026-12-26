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

#### Scenario: Deslizar Inicio
- **WHEN** el botón circular sale de la vista al deslizar
- **THEN** aparece un botón flotante "Me está costando" que abre el mismo flujo y no tapa el último contenido

#### Scenario: Pantalla estrecha y letra ampliada
- **WHEN** abre Inicio a 320 px de ancho con letra ampliada
- **THEN** la etiqueta del botón se lee completa, el abrazo no tapa contenido y no hay desplazamiento horizontal

### Requirement: Controles flotantes
Los botones y opciones principales SHALL mostrarse con color pleno, esquinas redondeadas y sombra suave en iOS, Android y web. Un control desactivado SHALL distinguirse sin depender solo de la sombra.

#### Scenario: Botón desactivado
- **WHEN** un botón principal está desactivado
- **THEN** cambia de color, pierde la sombra y comunica su estado al lector de pantalla

### Requirement: Herramientas a pantalla completa
Herramientas SHALL repartir en toda la pantalla las herramientas disponibles como tarjetas grandes y MUST NOT mostrar herramientas que aún no existen.

#### Scenario: Abrir Herramientas
- **WHEN** abre Herramientas en una pantalla de 390 × 844
- **THEN** las tarjetas ocupan el alto disponible y cada una abre su herramienta

#### Scenario: Letra ampliada
- **WHEN** abre Herramientas a 320 px con letra ampliada
- **THEN** puede deslizar y leer completo el nombre de cada herramienta

### Requirement: Confirmación de borrado
Antes de borrar, el sistema SHALL mostrar "Al borrar tus datos se borrará también tu progreso dentro de la app, eso incluye tus check-in y anotaciones", con las opciones "Sí, borrar" y "No borrar". Con cuenta, SHALL avisar también de la copia en la nube y del cierre de sesión.

#### Scenario: Cancelar
- **WHEN** toca "No borrar"
- **THEN** no se borra ningún dato y vuelve a Perfil
