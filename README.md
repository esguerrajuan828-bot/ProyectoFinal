# M&D Lujos y Accesorios — Página web (versión local)

Landing page tipo catálogo para el taller **M&D Lujos y Accesorios** (Calle 20 # 17D-69 Esquina, Belalcázar, Cali).

## Descripción del proyecto

La idea principal fue transformar un negocio que ya tenía experiencia y reconocimiento físico en una herramienta digital que le permitiera mostrar sus productos, generar confianza y facilitar el contacto con sus clientes.

De esta manera, se busca fortalecer la presencia del negocio en internet, mejorar la presentación de sus productos y ofrecer un canal de comunicación más accesible, organizado y moderno.

## Problemática

El negocio no contaba con una herramienta digital para exponer sus productos y servicios, lo que dificultaba que nuevos clientes conocieran su catálogo, consultaran precios, identificaran las opciones disponibles y se comunicaran fácilmente con el taller.

Además, la falta de presencia digital limitaba su alcance comercial, ya que dependía principalmente de los clientes que conocían físicamente el establecimiento o que llegaban por recomendaciones de otras personas.

## Propuesta de solución

Implementar y desarrollar una página web que funcione como catálogo digital del taller, donde los usuarios y clientes puedan conocer los productos y servicios ofrecidos, consultar información de interés y comunicarse directamente con el negocio.

La página también incorpora un formulario de cotización y un panel de administración que permite registrar y organizar las solicitudes recibidas, facilitando el seguimiento de las necesidades de los clientes.

## Tecnologías utilizadas

Para el desarrollo del proyecto se utilizaron las siguientes tecnologías y herramientas:

- **HTML5:** estructura y organización del contenido de la página web.
- **CSS3:** diseño visual, estilos, distribución de elementos y presentación de los componentes.
- **JavaScript:** programación de las funcionalidades, interacciones y comportamiento dinámico de la página.
- **LocalStorage:** almacenamiento local de la información de las cotizaciones en el navegador, permitiendo registrar y consultar solicitudes.
- **CSS Media Queries:** implementación del diseño responsivo para adaptar la visualización de la página a diferentes tamaños de pantalla, como celulares, tabletas y computadores.
- **JSON:** almacenamiento y organización de la información de los productos, precios, tiempos, datos de contacto y marcas, facilitando su consulta y actualización.

## Cómo abrirla

La página carga los productos con `fetch` desde `data/productos.json`, así que **necesita un servidor local** (si das doble clic al `index.html` el catálogo no carga).

**Opción A — VS Code:** instala la extensión *Live Server*, clic derecho en `index.html` → *Open with Live Server*.

**Opción B — Terminal (Node):**
```bash
npm.cmd start
```
(en PowerShell usa `npm.cmd` porque `npm` está bloqueado por la política de scripts) y abre http://localhost:5500

## Estructura

```text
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
