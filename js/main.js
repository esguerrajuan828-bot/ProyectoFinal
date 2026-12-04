/* =========================================================
   main.js — Página pública de M&D Lujos y Accesorios
   ========================================================= */

let NEGOCIO = {
  whatsapp: '573152674965'
}; // se actualiza con los datos de productos.json

document.addEventListener('DOMContentLoaded', () => {
  actualizarAnios();
  activarMenuMovil();
  activarFormulario();
  cargarCiudadesAPI();
  iniciar();
});

/* ---------- Consumo de API externa (API Colombia - Municipios del Valle) ---------- */
async function cargarCiudadesAPI() {
  const datalist = document.getElementById('ciudades');
  if (!datalist) return;
  try {
    const respuesta = await fetch('https://api-colombia.com/api/v1/Department/31/cities');
    if (!respuesta.ok) return;
    const ciudades = await respuesta.json();
    if (!Array.isArray(ciudades) || ciudades.length === 0) return;

    const nombres = ciudades
      .map((c) => c.name)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'es'));

    datalist.innerHTML = '';
    nombres.forEach((nombre) => {
      const opcion = document.createElement('option');
      opcion.value = nombre;
      datalist.appendChild(opcion);
    });
  } catch (error) {
    // Si no hay internet, se mantienen las ciudades locales por defecto del HTML
    console.warn('No se pudo consultar la API de ciudades:', error);
  }
}

async function iniciar() {
  try {
    const datos = await cargarDatos();
    NEGOCIO = datos.negocio;

    actualizarEnlacesContacto(datos.negocio);
    pintarProductos(datos.productos);
    pintarServicios(datos.servicios);
    pintarMarcas(datos.marcas);
    llenarFormulario(datos);
  } catch (error) {
    console.error(error);
    document.getElementById('productGrid').innerHTML =
      '<p class="load-error">No se pudo cargar el catálogo. Abra la página con un servidor local (Live Server o <code>npx serve</code>).</p>';
    document.getElementById('servicesBody').innerHTML =
      '<tr><td colspan="4">No se pudieron cargar los servicios.</td></tr>';
  }
}

/* ---------- Años de experiencia y año actual ---------- */
function actualizarAnios() {
  const anioActual = new Date().getFullYear();
  const inicio = 2019;
  document.querySelectorAll('[data-anios]').forEach((el) => {
    el.textContent = anioActual - inicio;
  });
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = anioActual;
  });
}

/* ---------- Menú en celulares ---------- */
function activarMenuMovil() {
  const boton = document.getElementById('menuToggle');
  const menu = document.getElementById('menuPrincipal');

  boton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('is-open');
    boton.setAttribute('aria-expanded', String(abierto));
  });

  // Cerrar el menú al tocar un enlace
  menu.querySelectorAll('a').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      menu.classList.remove('is-open');
      boton.setAttribute('aria-expanded', 'false');
    });
  });
}

/* ---------- Enlaces de WhatsApp y Facebook desde el JSON ---------- */
function actualizarEnlacesContacto(negocio) {
  document.querySelectorAll('[data-wa]').forEach((enlace) => {
    enlace.href = enlaceWhatsApp(negocio.whatsapp, enlace.dataset.wa);
  });
  document.querySelectorAll('[data-fb]').forEach((enlace) => {
    enlace.href = negocio.facebook;
  });
}

/* ---------- Bloque de imagen con espacio reservado ---------- */
function crearMedia(rutaImagen, alt, textoPlaceholder) {
  const media = document.createElement('div');
  media.className = 'media';

  const ph = document.createElement('div');
  ph.className = 'ph';
  ph.innerHTML = `<svg class="ico"><use href="#i-image"/></svg>`;
  const texto = document.createElement('span');
  texto.textContent = textoPlaceholder;
  const ruta = document.createElement('small');
  ruta.textContent = rutaImagen;
  ph.append(texto, ruta);

  const img = document.createElement('img');
  img.src = rutaImagen;
  img.alt = alt;
  img.loading = 'lazy';
  img.addEventListener('error', () => img.remove()); // si no existe la foto, queda el espacio

  media.append(ph, img);
  return media;
}

/* ---------- Catálogo: 4 productos estrella ---------- */
function pintarProductos(productos) {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';

  productos.forEach((producto) => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'product-card';
    tarjeta.id = `producto-${producto.id}`;

    const cuerpo = document.createElement('div');
    cuerpo.className = 'product-body';

    if (producto.etiqueta) {
      const etiqueta = document.createElement('span');
      etiqueta.className = 'tag';
      etiqueta.textContent = producto.etiqueta;
      cuerpo.appendChild(etiqueta);
    }

    const titulo = document.createElement('h3');
    titulo.textContent = producto.nombre;

    const descripcion = document.createElement('p');
    descripcion.textContent = producto.descripcion;

    const specs = document.createElement('ul');
    specs.className = 'specs';
    specs.innerHTML = `
      <li><svg class="ico"><use href="#i-layers"/></svg><span><strong>Material:</strong> ${producto.material}</span></li>
      <li><svg class="ico"><use href="#i-clock"/></svg><span><strong>Entrega:</strong> ${producto.tiempo}</span></li>
      <li><svg class="ico"><use href="#i-shield"/></svg><span><strong>Garantía</strong> en fabricación</span></li>`;

    const precio = document.createElement('p');
    precio.className = 'price';
    const valor = formatearPrecio(producto.precioDesde);
    precio.innerHTML = valor
      ? `<span class="price-from">Desde</span> <span class="price-value">${valor}</span>`
      : `<span class="price-value">Cotizar</span>`;

    const boton = document.createElement('a');
    boton.className = 'btn btn-wa btn-lg btn-block';
    boton.href = enlaceWhatsApp(NEGOCIO.whatsapp, producto.mensaje);
    boton.target = '_blank';
    boton.rel = 'noopener';
    boton.innerHTML = `<svg class="ico"><use href="#i-wa"/></svg> Cotizar ${producto.nombre.toLowerCase()}`;

    cuerpo.append(titulo, descripcion, specs, precio, boton);
    tarjeta.append(crearMedia(producto.imagen, producto.alt, producto.placeholder), cuerpo);
    grid.appendChild(tarjeta);
  });
}

/* ---------- Tabla de lujos e instalación ---------- */
function pintarServicios(servicios) {
  const tbody = document.getElementById('servicesBody');
  tbody.innerHTML = '';

  servicios.forEach((servicio) => {
    const fila = document.createElement('tr');

    const celdaNombre = document.createElement('th');
    celdaNombre.scope = 'row';
    celdaNombre.textContent = servicio.nombre;

    const celdaDetalle = document.createElement('td');
    celdaDetalle.textContent = servicio.detalle;
    celdaDetalle.dataset.label = 'Detalle';

    const celdaPrecio = document.createElement('td');
    celdaPrecio.className = 'td-price';
    celdaPrecio.dataset.label = 'Precio';
    const valor = formatearPrecio(servicio.precioDesde);
    celdaPrecio.innerHTML = valor ? `<small>Desde</small> ${valor}` : 'A cotizar';

    const celdaAccion = document.createElement('td');
    const enlace = document.createElement('a');
    enlace.className = 'btn btn-wa btn-sm';
    enlace.href = enlaceWhatsApp(
      NEGOCIO.whatsapp,
      `Hola M&D, vi su página web y quiero cotizar: ${servicio.nombre}.`
    );
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    enlace.innerHTML = `<svg class="ico"><use href="#i-wa"/></svg> Cotizar`;
    celdaAccion.appendChild(enlace);

    fila.append(celdaNombre, celdaDetalle, celdaPrecio, celdaAccion);
    tbody.appendChild(fila);
  });
}

/* ---------- Franja de marcas ---------- */
function pintarMarcas(marcas) {
  const lista = document.getElementById('brandList');
  lista.innerHTML = '';
  marcas.forEach((marca) => {
    const li = document.createElement('li');
    li.textContent = marca;
    lista.appendChild(li);
  });
}

/* ---------- Opciones del formulario ---------- */
function llenarFormulario(datos) {
  const selectMarca = document.getElementById('fMarca');
  selectMarca.innerHTML = '<option value="">Elija la marca</option>';
  const listaMarcas = datos.marcasFormulario || datos.marcas;
  listaMarcas.forEach((marca) => {
    selectMarca.add(new Option(marca, marca));
  });
  selectMarca.add(new Option('Agregar otra respuesta', '__otra__'));

  const selectProducto = document.getElementById('fProducto');
  selectProducto.innerHTML = '<option value="">Elija una opción</option>';

  const grupoProductos = document.createElement('optgroup');
  grupoProductos.label = 'Fabricación a medida';
  datos.productos.forEach((p) => grupoProductos.appendChild(new Option(p.nombre, p.nombre)));

  const grupoServicios = document.createElement('optgroup');
  grupoServicios.label = 'Lujos e instalación';
  datos.servicios.forEach((s) => grupoServicios.appendChild(new Option(s.nombre, s.nombre)));

  selectProducto.append(grupoProductos, grupoServicios);
  selectProducto.add(new Option('Escribir otra respuesta', '__otra__'));
}

/* ---------- Envío del formulario: CREAR cotización + abrir WhatsApp ---------- */
function activarFormulario() {
  const form = document.getElementById('quoteForm');
  const error = document.getElementById('formError');
  const ok = document.getElementById('formOk');
  const wrapMarcaOtra = document.getElementById('wrapMarcaOtra');
  const wrapProductoOtro = document.getElementById('wrapProductoOtro');

  // Mostrar/ocultar el campo de texto cuando elige "otra respuesta"
  function sincronizarExtras() {
    const otraMarca = form.marca.value === '__otra__';
    wrapMarcaOtra.hidden = !otraMarca;
    form.marcaOtra.required = otraMarca;
    if (!otraMarca) form.marcaOtra.classList.remove('is-invalid');

    const otroProducto = form.producto.value === '__otra__';
    wrapProductoOtro.hidden = !otroProducto;
    form.productoOtro.required = otroProducto;
    if (!otroProducto) form.productoOtro.classList.remove('is-invalid');
  }

  form.marca.addEventListener('change', () => {
    sincronizarExtras();
    if (form.marca.value === '__otra__') form.marcaOtra.focus();
  });

  form.producto.addEventListener('change', () => {
    sincronizarExtras();
    if (form.producto.value === '__otra__') form.productoOtro.focus();
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    error.hidden = true;
    ok.hidden = true;
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

    const usaOtraMarca = form.marca.value === '__otra__';
    const usaOtroProducto = form.producto.value === '__otra__';

    const datos = {
      nombre: form.nombre.value,
      marca: usaOtraMarca ? form.marcaOtra.value : form.marca.value,
      modelo: form.modelo.value,
      producto: usaOtroProducto ? form.productoOtro.value : form.producto.value,
      ciudad: form.ciudad.value
    };

    // Validación sencilla: todos los campos son obligatorios
    const faltantes = [];
    if (!datos.nombre.trim()) faltantes.push(['nombre', 'su nombre']);
    if (!form.marca.value) {
      faltantes.push(['marca', 'la marca']);
    } else if (usaOtraMarca && !datos.marca.trim()) {
      faltantes.push(['marcaOtra', 'la marca de su vehículo']);
    }
    if (!datos.modelo.trim()) faltantes.push(['modelo', 'el modelo']);
    if (!form.producto.value) {
      faltantes.push(['producto', 'qué necesita']);
    } else if (usaOtroProducto && !datos.producto.trim()) {
      faltantes.push(['productoOtro', 'qué necesita']);
    }
    if (!datos.ciudad.trim()) faltantes.push(['ciudad', 'la ciudad']);

    if (faltantes.length > 0) {
      faltantes.forEach(([campo]) => form[campo].classList.add('is-invalid'));
      error.textContent = `Por favor escriba ${faltantes.map((f) => f[1]).join(', ')}.`;
      error.hidden = false;
      form[faltantes[0][0]].focus();
      return;
    }

    crearCotizacion(datos);

    const mensaje =
      `Hola M&D, vi su página web y quiero una cotización.\n` +
      `• Nombre: ${datos.nombre.trim()}\n` +
      `• Vehículo: ${datos.marca.trim()} ${datos.modelo.trim()}\n` +
      `• Necesito: ${datos.producto.trim()}\n` +
      `• Ciudad: ${datos.ciudad.trim()}`;

    window.open(enlaceWhatsApp(NEGOCIO.whatsapp, mensaje), '_blank', 'noopener');

    ok.textContent = '¡Listo! Se abrió WhatsApp con su mensaje. Solo dele enviar y le respondemos pronto.';
    ok.hidden = false;
    form.reset();
    form.ciudad.value = 'Cali';
    sincronizarExtras();
  });

  // Quitar el rojo apenas el usuario corrige el campo
  form.addEventListener('input', (evento) => evento.target.classList.remove('is-invalid'));
}
