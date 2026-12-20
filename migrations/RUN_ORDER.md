# Cómo desplegar IKIBOARD en Supabase (paso a paso)

Todo el código de IKIBOARD está listo. Lo único que falta es aplicar las
migraciones en Supabase y conceder el permiso. Regla de oro: **migración antes que
código**. Todas las migraciones son **idempotentes** (se pueden ejecutar varias
veces sin romper nada).

## Parte A — Ejecutar las migraciones (SQL Editor de Supabase)

1. Entra en **supabase.com** → tu proyecto → menú izquierdo **SQL Editor** → **New query**.
2. Para cada archivo de la lista, EN ESTE ORDEN: ábrelo en el repo, copia TODO su
   contenido, pégalo en el editor y pulsa **Run**. Espera el "Success" antes del siguiente.

   1. `migrations/platform.sql`  *(catálogo de herramientas + permisos + get_my_tools; probablemente ya está de PASO — correrlo de nuevo no hace daño)*
   2. `migrations/estrellas.sql`  *(crea estrella_results)*
   3. `migrations/camino.sql`     *(crea camino_results)*
   4. `migrations/masks.sql`      *(crea mask_results)*
   5. `migrations/ikiboard.sql`   *(registra la herramienta + tabla ikiboard)*
   6. `migrations/ikiboard_items.sql`   *(ikiboard_items + ikiboard_item_reviews)*
   7. `migrations/ikiboard_storage.sql` *(bucket privado ikiboard + RLS de Storage)*
   8. `migrations/heridas.sql`    *(registra la herramienta + crea herida_results)*

   IKIBOARD LEE de estrella_results / camino_results / mask_results / paso_results,
   por eso esas van antes. (paso.sql ya está en producción.)

   `heridas.sql` es independiente: crea su propia tabla y solo LEE mask_results
   para el cruce herida × máscara (opcional; funciona sin él). Puede correrse en
   cualquier momento después de `platform.sql`.

   `inventario.sql` (Inventario honesto, test de entrada sin cuenta) también es
   independiente: crea `inventario_leads` e `inventario_attempts` (RLS sin
   políticas, solo service_role). **No necesita permiso** en `entitlements`:
   `/inventario` es pública, como PASO. Ejecutarla antes de desplegar el código.

   `foco.sql` (Test FOCO, del especialista al multipotencial) es
   independiente: registra la herramienta `foco` (ruta `/foco`), crea
   `foco_results` (RLS por usuario) y da el permiso gratis a todos, como
   PASO (trigger de alta + backfill). `/foco` también funciona sin cuenta.

   `programa.sql` («Un mes conociendo tu ikigai») va **después** de
   `inventario.sql`: crea `programa_inscripciones`, `programa_envios` y
   `programa_encuentros`. Tampoco necesita permisos. Los encuentros se dan de
   alta a mano en `programa_encuentros` (ver `docs/programa.md`).

   `programa-confirmacion.sql` va **después** de `programa.sql`: añade el
   estado «pendiente» y `confirmed_at` (doble confirmación: la persona entra
   al pulsar «Confirmar mi plaza» en el correo de su devolución).

   `programa-panel.sql` va **después** de `programa-confirmacion.sql`: registra
   la herramienta `programa` (ruta `/mes`), deja a cada persona ver su propia
   inscripción y crea `programa_respuestas` (su libreta, RLS por usuario).

## Parte B — Conceder acceso a IKIBOARD

Con las tablas creadas, la app sigue redirigiendo al dashboard a quien no tenga la
herramienta desbloqueada. Hay que dar el permiso en la tabla `entitlements`.

### Para TU usuario (pruebas) — cambia el correo:

```sql
insert into entitlements (user_id, tool_id, source)
select u.id, t.id, 'manual'
from auth.users u
cross join tools t
where u.email = 'TU_CORREO@ejemplo.com'
  and t.code = 'ikiboard'
  and not exists (
    select 1 from entitlements e
    where e.user_id = u.id and e.tool_id = t.id
  );
```

### Para TODOS los usuarios actuales (cuando quieras abrirlo a todos):

```sql
insert into entitlements (user_id, tool_id, source)
select u.id, t.id, 'manual'
from auth.users u
cross join tools t
where t.code = 'ikiboard'
  and not exists (
    select 1 from entitlements e
    where e.user_id = u.id and e.tool_id = t.id
  );
```

## Parte C — Comprobar que funciona

1. En Supabase → **Storage**: confirma que existe el bucket **ikiboard** y que NO es público.
2. Entra en la app con tu usuario → el dashboard debe mostrar **IKIBOARD**.
3. Abre `/ikiboard`, completa un paso (autoguarda) y sube una foto de prueba en el
   álbum. Si la foto se ve y persiste al recargar, Storage + RLS están bien.

## Nota

No hace falta redeploy de la web para esto: las migraciones son cambios en la base
de datos. El código que las usa ya está desplegado.

---

## Parte D — Conceder acceso a "La herida dominante" (`/heridas`)

`heridas.sql` ya está en la lista de la Parte A (paso 8) — solo falta el
permiso, igual que con IKIBOARD en la Parte B pero con `t.code = 'heridas'`:

```sql
insert into entitlements (user_id, tool_id, source)
select u.id, t.id, 'manual'
from auth.users u
cross join tools t
where u.email = 'TU_CORREO@ejemplo.com'
  and t.code = 'heridas'
  and not exists (
    select 1 from entitlements e
    where e.user_id = u.id and e.tool_id = t.id
  );
```

Entra en la app con tu usuario → el dashboard debe mostrar **La herida
dominante** → abre `/heridas`, completa el test y confirma que el resultado
persiste al recargar (RLS + `herida_results`).

(Nota: hubo una segunda versión de esta misma herramienta, "pains", con las
mismas 15 frases pero construida en paralelo y sin el cruce con Máscaras.
Se retiró del repo el 2026-08-31 — no ejecutes `migrations/pains.sql`, ya no existe.)

## Seguimiento del Inventario (19-11-2026)

Ejecutar `migrations/inventario-seguimiento.sql` en el SQL editor de Supabase
**antes** de desplegar el código del seguimiento. Crea `inventario_seguimientos`
(RLS activada, sin políticas: solo el servidor lee y escribe).

## Seguimiento del Inventario dentro del programa (04-12-2026)

Ejecutar `migrations/inventario-seguimiento-programa.sql` **antes** de desplegar
el código. Añade `inscripcion_id` a `inventario_seguimientos` (un seguimiento
por inscripción) y permite filas sin `lead_id`.

## Eventos de correo (04-12-2026)

Ejecutar `migrations/email-eventos.sql` **antes** de desplegar. Crea
`email_eventos` (RLS, sin políticas) y la vista `email_resumen`. Después, en
Resend: crear el webhook a `https://app.ikigaier.com/api/resend/webhook` con
todos los eventos de correo, copiar su «signing secret» a la variable
`RESEND_WEBHOOK_SECRET` de Vercel, y activar Open/Click tracking en el dominio.

## Test del miedo (19-12-2026)

Ejecutar `migrations/miedo.sql` en el SQL editor de Supabase **antes** de
desplegar el código de `/miedo`. Registra la herramienta `miedo` en `tools` y
crea `miedo_results` (RLS, política "own miedo result"). Después, dar el
permiso `miedo` a quien deba verlo desde `/admin`. Comprobar: abrir `/miedo`,
completar el test y confirmar que el resultado persiste al recargar.
