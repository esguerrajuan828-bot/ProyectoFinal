/* =========================================================
   admin.js — Panel del taller: CRUD de cotizaciones
   ========================================================= */

// Clave simbólica (solo para la versión local, NO es seguridad real)
const CLAVE_ADMIN = '12345';
const SESION = 'md_admin_ok';

let filtroEstado = 'Todas';
let textoBusqueda = '';

const $ = (selector) => document.querySelector(selector);

document.addEventListener('DOMContentLoaded', () => {
  activarLogin();
  if (sessionStorage.getItem(SESION) === '1') mostrarPanel();
});

/* ---------- Ingreso ---------- */
function activarLogin() {
  $('#loginForm').addEventListener('submit', (evento) => {
    evento.preventDefault();
    if ($('#clave').value === CLAVE_ADMIN) {
      sessionStorage.setItem(SESION, '1');
      mostrarPanel();
    } else {
      $('#loginError').hidden = false;
      $('#clave').select();
    }
  });

  $('#btnSalir').addEventListener('click', () => {
    sessionStorage.removeItem(SESION);
    location.reload();
  });
}

async function mostrarPanel() {
  $('#loginView').hidden = true;
  $('#panelView').hidden = false;
  $('#btnSalir').hidden = false;

  activarFiltros();
  activarTabla();
  activarNuevaCotizacion();
  renderizar();

  // Opciones de marca y producto desde el JSON (para registrar a mano)
  try {
    const datos = await cargarDatos();
    const marcas = datos.marcasFormulario || datos.marcas;
    [...marcas, 'Otra marca'].forEach((m) => $('#nMarca').add(new Option(m, m)));
    [...datos.productos.map((p) => p.nombre), ...datos.servicios.map((s) => s.nombre), 'Otro']
      .forEach((p) => $('#nProducto').add(new Option(p, p)));
  } catch (error) {
    console.error(error);
  }
}

/* ---------- LEER: pintar tabla ---------- */
function renderizar() {
  const todas = leerCotizaciones();

  // Contadores
  $('#cTodas').textContent = todas.length;
  ESTADOS.forEach((estado) => {
    $(`#c${estado}`).textContent = todas.filter((c) => c.estado === estado).length;
  });

  // Filtro por estado + búsqueda
  const busqueda = textoBusqueda.toLowerCase();
  const visibles = todas.filter((c) => {
    const pasaEstado = filtroEstado === 'Todas' || c.estado === filtroEstado;
    const texto = `${c.nombre} ${c.marca} ${c.modelo} ${c.producto} ${c.ciudad} ${c.origen}`.toLowerCase();
    return pasaEstado && texto.includes(busqueda);
  });

  const tbody = $('#tablaCotizaciones');
  tbody.innerHTML = '';

  visibles.forEach((c) => {
    const fila = document.createElement('tr');
    fila.dataset.id = c.id;
    fila.className = `estado-${c.estado.toLowerCase()}`;

    const fecha = new Date(c.fecha).toLocaleString('es-CO', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    fila.innerHTML = `
      <td data-label="Fecha">${fecha}</td>
      <th scope="row" data-label="Cliente"></th>
      <td data-label="Vehículo"></td>
      <td data-label="Necesita"></td>
      <td data-label="Ciudad"></td>
      <td data-label="Origen"></td>
      <td data-label="Estado">
        <select class="estado-select" aria-label="Cambiar estado">
          ${ESTADOS.map((e) => `<option ${e === c.estado ? 'selected' : ''}>${e}</option>`).join('')}
        </select>
      </td>
      <td data-label="Nota"><textarea class="nota-input" rows="2" aria-label="Nota" placeholder="Escriba una nota…"></textarea></td>
      <td>
        <div class="acciones">
          <button type="button" class="btn btn-sm btn-dark" data-accion="guardar">Guardar nota</button>
          <button type="button" class="btn btn-sm btn-danger" data-accion="eliminar">Eliminar</button>
        </div>
      </td>`;

    // textContent para que lo que escriban los clientes no se interprete como HTML
    const celdas = fila.children;
    celdas[1].textContent = c.nombre;
    celdas[2].textContent = `${c.marca} ${c.modelo}`;
    celdas[3].textContent = c.producto;
    celdas[4].textContent = c.ciudad;
    celdas[5].textContent = c.origen;
    fila.querySelector('.nota-input').value = c.nota;

    tbody.appendChild(fila);
  });

  $('#vacio').hidden = visibles.length > 0;
  $('#pieTabla').textContent =
    `Mostrando ${visibles.length} de ${todas.length} cotizaciones`;
}

/* ---------- Filtros ---------- */
function activarFiltros() {
  document.querySelectorAll('.stat').forEach((boton) => {
    boton.addEventListener('click', () => {
      document.querySelectorAll('.stat').forEach((b) => b.classList.remove('is-active'));
      boton.classList.add('is-active');
      filtroEstado = boton.dataset.filtro;
      renderizar();
    });
  });

  $('#buscar').addEventListener('keyup', (evento) => {
    textoBusqueda = evento.target.value.trim();
    renderizar();
  });
  $('#buscar').addEventListener('search', (evento) => {
    textoBusqueda = evento.target.value.trim();
    renderizar();
  });
}

/* ---------- ACTUALIZAR y ELIMINAR (delegación de eventos) ---------- */
function activarTabla() {
  const tbody = $('#tablaCotizaciones');

  // Cambiar estado
  tbody.addEventListener('change', (evento) => {
    if (!evento.target.classList.contains('estado-select')) return;
    const id = evento.target.closest('tr').dataset.id;
    actualizarCotizacion(id, { estado: evento.target.value });
    renderizar();
  });

  // Botones de guardar nota y eliminar
  tbody.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button[data-accion]');
    if (!boton) return;
    const fila = boton.closest('tr');
    const id = fila.dataset.id;

    if (boton.dataset.accion === 'guardar') {
      actualizarCotizacion(id, { nota: fila.querySelector('.nota-input').value.trim() });
      boton.textContent = '✔ Guardado';
      boton.classList.add('is-saved');
      setTimeout(() => {
        boton.textContent = 'Guardar nota';
        boton.classList.remove('is-saved');
      }, 1500);
    }

    if (boton.dataset.accion === 'eliminar') {
      const nombre = fila.children[1].textContent;
      if (confirm(`¿Eliminar la cotización de ${nombre}? Esta acción no se puede deshacer.`)) {
        eliminarCotizacion(id);
        renderizar();
      }
    }
  });
}

/* ---------- CREAR desde el panel ---------- */
function activarNuevaCotizacion() {
  const form = $('#nuevaForm');

  $('#btnNueva').addEventListener('click', () => {
    form.hidden = !form.hidden;
    if (!form.hidden) form.nombre.focus();
  });

  $('#btnCancelarNueva').addEventListener('click', () => {
    form.reset();
    form.hidden = true;
    $('#nuevaError').hidden = true;
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const datos = {
      nombre: form.nombre.value,
      marca: form.marca.value,
      modelo: form.modelo.value,
      producto: form.producto.value,
      ciudad: form.ciudad.value,
      origen: form.origen.value,
      nota: form.nota.value
    };

    const completo = ['nombre', 'marca', 'modelo', 'producto', 'ciudad']
      .every((campo) => datos[campo].trim() !== '');

    if (!completo) {
      $('#nuevaError').hidden = false;
      return;
    }

    crearCotizacion(datos);
    form.reset();
    form.hidden = true;
    $('#nuevaError').hidden = true;
    renderizar();
  });
}
