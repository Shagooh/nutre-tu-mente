# Tasks

## 1. Decisiones
- [ ] 1.1 [EQUIPO CLÍNICO] Registrar el texto aprobado del aviso semanal.
- [ ] 1.2 [EQUIPO CLÍNICO] Confirmar la respuesta de "Otro" y si el texto libre necesita un acceso a ayuda.
- [x] 1.3 [PRODUCTO] Confirmar un solo aviso a la semana y la tarjeta de regreso en Inicio: aprobado con la propuesta el 25-12-2026.

## 2. Entrega A: lectura, contratos y reglas
- [x] 2.1 Aceptar `otro` y `necesidadTexto` en los contratos del check-in, sin ofrecerlos todavía, con pruebas de registros antiguos e inválidos.
- [x] 2.2 Mostrar "Otro" y su texto en Mi bosque.
- [x] 2.3 Añadir lectura, orden y validación de `momentos`, `estilos` y `avisoRegreso`, con respaldo en los campos antiguos.
- [x] 2.4 Probar la fusión de perfiles: antiguo con nuevo, misma lista en otro orden y conflicto real.
- [x] 2.5 Ampliar las reglas de Firestore y sus pruebas en el emulador, incluidos los rechazos.
- [x] 2.6 Comprobar que los reportes de errores no incluyen el texto libre.
- [x] 2.7 Escribir los pasos de publicación de reglas y de vuelta atrás.

## 3. Publicación de reglas
- [x] 3.1 [AUTORIZACIÓN] Publicar las reglas en staging: publicadas con autorización y leídas de nuevo (idénticas al repositorio); la usuaria confirmó la sincronización en la app. La prueba con datos anteriores en otro teléfono sigue en 6.4.

## 4. Entrega B: opciones y textos
- [ ] 4.1 Añadir "Otro" y su texto al segundo paso, con vuelta atrás y error de guardado (depende de 1.2).
- [x] 4.2 Permitir varios momentos en la encuesta y señalar los recordatorios que coinciden.
- [x] 4.3 Permitir uno o dos estilos en la bienvenida y en Perfil, y alternar la frase del día.
- [x] 4.4 Añadir el enlace a la lección en "Me está costando" y probar el regreso al mismo paso.
- [x] 4.5 Cambiar el mensaje de regreso y evaluarlo también al volver de segundo plano.

## 5. Entrega C: aviso semanal
- [ ] 5.1 Consultar la documentación de `expo-notifications` para el SDK instalado y cancelar los recordatorios por identificador.
- [ ] 5.2 Programar, reemplazar y cancelar el aviso único, con pruebas de fecha y de borrado.
- [ ] 5.3 Añadir la opción en la bienvenida y en Perfil, con permiso negado (depende de 1.1).

## 6. Verificación
- [ ] 6.1 Ejecutar lint, typecheck, `npm test`, `npm run test:rules` y `npx @fission-ai/openspec@1.14.3 validate --all --strict`.
- [ ] 6.2 Revisar los escenarios en web a 320 y 390 px.
- [ ] 6.3 Probar en un Android y un iPhone reales el aviso, el permiso negado y el regreso desde segundo plano.
- [ ] 6.4 Probar en staging dos teléfonos con la misma cuenta, uno con datos anteriores.
