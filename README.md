<<<<<<< HEAD
﻿# M&D Lujos y Accesorios — Página web (versión local)

Landing page tipo catálogo para el taller **M&D Lujos y Accesorios** (Calle 20 # 17D-69 Esquina, Belalcázar, Cali).

## Cómo abrirla

La página carga los productos con `fetch` desde `data/productos.json`, así que **necesita un servidor local** (si das doble clic al `index.html` el catálogo no carga).

**Opción A — VS Code:** instala la extensión *Live Server*, clic derecho en `index.html` → *Open with Live Server*.

**Opción B — Terminal (Node):**
```
npm.cmd start
```
(en PowerShell usa `npm.cmd` porque `npm` está bloqueado por la política de scripts) y abre http://localhost:5500

## Estructura

```
index.html            Página pública (5 bloques + formulario de cotización)
admin.html            Panel del taller (CRUD de cotizaciones) — no está enlazado en el menú
css/styles.css        Estilos generales + responsive
css/admin.css         Estilos del panel
js/cotizaciones.js    Lógica CRUD en LocalStorage + utilidades (fetch, WhatsApp, precios)
js/main.js            Página pública: pinta catálogo, tabla, marcas y maneja el formulario
js/admin.js           Panel: ingreso, filtros, cambiar estado, notas, eliminar, registrar
data/productos.json   ÚNICO lugar para cambiar precios, tiempos, contacto y marcas
img/                  Aquí van las fotos reales (ver img/LEEME.md)
```

## Panel del taller

- Dirección: `admin.html` (ej. http://localhost:5500/admin.html)
- Clave: `12345` (se cambia en `js/admin.js`, constante `CLAVE_ADMIN`). Es solo simbólica.
- Las cotizaciones se guardan en el LocalStorage **del navegador donde se llenan**. En esta versión local, el panel solo ve las cotizaciones hechas desde ese mismo navegador.

## ⚠️ Pendiente de confirmar con el dueño

Todo está en `data/productos.json` (campos `"provisional": true`):

- [ ] Días exactos del bumper (escribió "1t días"; quedó **aprox. 15 días**).
- [ ] Tiempos de parrillas y estribos (quedó **3 a 5 días**).
- [ ] Precios "Desde $" de los 4 productos y de los servicios (son de ejemplo).
- [ ] Logo en buena calidad (`img/logo.png`).
- [ ] Fotos y video reales (ver `img/LEEME.md`).
- [ ] Link de Instagram (si lo quiere en la página).
=======
# ProyectoFinal
Pagina web para taller
>>>>>>> fb3ad0c03605b2d4a3da7a6b21a1234c964ff670
