# Publicación y vuelta atrás

El pipeline publica la app, pero **no** publica `firestore.rules`. Cada paso remoto requiere autorización expresa.

## Orden
1. Unir la entrega A. La app lee los datos nuevos y todavía no los crea.
2. Comprobar que las reglas pasan en el emulador: `npm run test:rules`.
3. Publicar las reglas en staging. El proyecto debe ser exactamente el de la variable `EXPO_PUBLIC_FIREBASE_PROJECT_ID` de GitHub, no uno de nombre parecido:
   `npx firebase deploy --only firestore:rules --project <proyecto-de-staging>`
4. Con una cuenta de prueba, sincronizar un perfil anterior y guardar un check-in normal. Ambos deben funcionar igual.
5. Unir la entrega B y repetir la prueba con "Otro", dos momentos y dos estilos.
6. En producción, repetir el mismo orden: app con la entrega A, reglas y entrega B.

## Vuelta atrás
- Entrega B: se puede retirar. La entrega A sigue leyendo los registros y perfiles nuevos.
- Entrega A y reglas: mantenerlas si existe algún registro "Otro". Una versión anterior no puede abrirlo y mostraría el aviso de datos no recuperados. La copia del teléfono se conserva.
- No borrar datos ni cambiar la clave de almacenamiento para resolver un fallo.

## Señal de que faltan las reglas
La app guarda en el teléfono, pero la sincronización falla con `permission-denied`. Publicar las reglas y volver a sincronizar; no hace falta repetir el registro.
