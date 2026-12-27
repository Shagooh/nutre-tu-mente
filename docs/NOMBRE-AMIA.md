# Cambio de nombre: de "Nutre tu mente" a Amía

La app se llama **Amía** desde la versión 2.0.0. Nutrimind sigue siendo el nombre de quien la crea. Este documento dice
qué se renombró, qué **no** se debe renombrar y qué queda por hacer fuera del código.

## Qué ya dice Amía

- Lo que ven las personas: nombre de la app (`app.json`), título web, logo, bienvenida, avisos y Perfil.
- Documentos principales: `README.md`, `openspec/constitution.md`, `openspec/config.yaml`, `docs/lean-canvas.md`, el
  comentario de `firestore.rules` y el laboratorio del roble (`roble/`).
- Los cambios archivados de `openspec/changes/` y `docs/referencias/` conservan el nombre anterior a propósito: son
  historia.

## Identificadores que NO se cambian

Son nombres internos que nadie ve. Cambiarlos rompe datos o servicios a cambio de nada:

| Identificador | Dónde | Qué se rompe si se cambia |
| --- | --- | --- |
| `nutre-tu-mente:v1` | `src/store.js` | Cada persona perdería lo guardado en su teléfono o navegador: la app buscaría otra clave. |
| Ids de los proyectos de Firebase | Consola de Firebase y variables de GitHub | No se pueden cambiar. Solo se cambia el **nombre público**. |
| `slug` (`tareas-app`) | `app.json` | EAS identifica el proyecto por este nombre: cambiarlo crea otro proyecto distinto. |
| Proyecto de Sentry | `app.json` y variables `*_SENTRY_PROJECT` | La subida de source maps en la pipeline. |
| `nutre-tu-mente-web` | `.github/workflows/pipeline.yml` | Nada visible; es el nombre del paquete entre etapas. Puede quedarse. |

El esquema `nutretumente` (`app.json`) solo se podría cambiar **antes** de la primera build publicada en tiendas; después,
los enlaces que ya abren la app dejarían de funcionar.

## Fuera del código (lo hace la persona responsable)

1. **Firebase**, en cada proyecto: Configuración del proyecto → General → **Nombre público** = Amía. Ese nombre aparece
   en los correos de recuperar contraseña.
2. **GitHub**: Settings → General → Repository name. GitHub redirige los enlaces y los `git push` del nombre anterior,
   pero conviene actualizar cada copia local con `git remote set-url origin <nueva URL>`. Los secrets y variables se
   conservan. No vuelvas a crear un repositorio con el nombre anterior: rompería la redirección.
3. **Vercel**: el nombre del proyecto se puede cambiar sin riesgo (la pipeline usa su id, no su nombre). La dirección
   web es otra cosa: ver abajo.

### Antes de cambiar la dirección web

El navegador guarda los datos **por dirección**. Si la app pasa de una dirección a otra, en la nueva cada persona
empieza vacía y sin sesión: quien no sincronizó con su cuenta pierde su historial de ese navegador. Por eso:

- Añade la nueva dirección **sin quitar ni redirigir** la anterior durante un tiempo, y autorízala en Firebase →
  Authentication → Configuración → Dominios autorizados.
- Avisa a las personas de que inicien sesión y sincronicen antes de pasar a la nueva dirección.
- Si se cambia la dirección fija de staging, actualiza `STAGING_ALIAS` en `.github/workflows/pipeline.yml`.
