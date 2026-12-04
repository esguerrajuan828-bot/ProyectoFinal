/* =========================================================
   cotizaciones.js
   Lógica CRUD de cotizaciones guardadas en LocalStorage.
   La usan tanto la página pública (index.html) como el panel (admin.html).
   ========================================================= */

const CLAVE_STORAGE = 'md_cotizaciones';
const ESTADOS = ['Pendiente', 'Contactado', 'Cerrado'];

/* LEER: devuelve el arreglo de cotizaciones (o [] si no hay nada) */
function leerCotizaciones() {
  const texto = localStorage.getItem(CLAVE_STORAGE);
  if (!texto) return [];
  try {
    const datos = JSON.parse(texto);
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    console.error('Datos de cotizaciones dañados, se reinician.', error);
    return [];
  }
}

/* Guarda el arreglo completo en LocalStorage como texto JSON */
function guardarCotizaciones(lista) {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(lista));
}

/* CREAR: agrega una cotización nueva y la devuelve */
function crearCotizacion(datos) {
  const lista = leerCotizaciones();
  const nueva = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    nombre: datos.nombre.trim(),
    marca: datos.marca.trim(),
    modelo: datos.modelo.trim(),
    producto: datos.producto.trim(),
    ciudad: datos.ciudad.trim(),
    origen: datos.origen || 'Página web',
    estado: 'Pendiente',
    nota: datos.nota ? datos.nota.trim() : '',
    fecha: new Date().toISOString()
  };
  lista.unshift(nueva); // la más reciente primero
  guardarCotizaciones(lista);
  return nueva;
}

/* ACTUALIZAR: cambia los campos indicados de una cotización */
function actualizarCotizacion(id, cambios) {
  const lista = leerCotizaciones();
  const indice = lista.findIndex((c) => c.id === id);
  if (indice === -1) return null;
  lista[indice] = { ...lista[indice], ...cambios };
  guardarCotizaciones(lista);
  return lista[indice];
}

/* ELIMINAR: borra una cotización por su id */
function eliminarCotizacion(id) {
  const lista = leerCotizaciones().filter((c) => c.id !== id);
  guardarCotizaciones(lista);
}

/* Utilidades compartidas */
function formatearPrecio(valor) {
  if (valor === null || valor === undefined) return null;
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0
  }).format(valor);
}

function enlaceWhatsApp(numero, mensaje) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

async function cargarDatos() {
  const respuesta = await fetch('data/productos.json');
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar productos.json (código ${respuesta.status})`);
  }
  return respuesta.json();
}
