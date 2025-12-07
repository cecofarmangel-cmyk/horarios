/* ============================
   script.js FINAL COMPLETO
   MATRIZ POR TÉCNICOS + GUARDIA
   ============================ */
   /* … todo el código anterior permanece igual … */

/* ========== SELECTORES AUXILIARES ========== */
function llenarSelectorSemanas() {
  const sel = document.getElementById('semana-select');
  sel.innerHTML = '';                       // limpia opciones previas
  generarOpcionesSemanales().forEach((sem, idx) => {
    const opt       = document.createElement('option');
    opt.value       = sem.rango;
    opt.textContent = sem.etiqueta + ' (' + sem.rango + ')';
    sel.appendChild(opt);
  });
}

function llenarSelectorPlantillasCorreo() {
  const sel = document.getElementById('plantilla-select-correo');
  sel.innerHTML = '<option value="">— Seleccionar plantilla —</option>';
  plantillas.forEach((p, i) => {
    const opt       = document.createElement('option');
    opt.value       = i;
    opt.textContent = p.nombre;
    sel.appendChild(opt);
  });
}

/* … el resto del archivo (incluido el DOMContentLoaded) se mantiene … */
/* … al final conserva:  window.cambiarPestaña = cambiarPestaña;        */

// LocalStorage
let trabajadores = JSON.parse(localStorage.getItem("trabajadores")) || ["Antonio", "Raúl", "Miguel"];
let horarios = JSON.parse(localStorage.getItem("horarios")) || [
  { nombre: "Mañana", rango: "7:30 a 15:00" },
  { nombre: "Tarde", rango: "14:30 a 22:30" },
  { nombre: "Medio", rango: "6:00 a 14:30" },
  { nombre: "Guardia Sábado", rango: "12:00 a 15:00" }
];
let plantillas = JSON.parse(localStorage.getItem("plantillas")) || [];

const DIAS = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
const DIAS_NOMBRES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const MESES = [
  "enero","febrero","marzo","abril","mayo","junio",
  "julio","agosto","septiembre","octubre","noviembre","diciembre"
];

/* ============================
   Utilidades
   ============================ */
function getLunesDeSemana(fecha) {
  const date = new Date(fecha);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
}

function generarOpcionesSemanales() {
  const hoy = new Date();
  const opciones = [];

  for (let i = 0; i < 8; i++) {
    const lunes = i === 0 ? getLunesDeSemana(hoy) : new Date(opciones[i - 1].lunes);
    if (i > 0) lunes.setDate(lunes.getDate() + 7);
    const domingo = new Date(lunes);
    domingo.setDate(lunes.getDate() + 6);

    opciones.push({
      etiqueta: i === 0 ? "Esta semana" : i === 1 ? "Próxima semana" : `Semana ${i + 1}`,
      rango: `${lunes.getDate()} al ${domingo.getDate()} de ${MESES[domingo.getMonth()]} de ${domingo.getFullYear()}`,
      lunes,
      domingo,
    });
  }
  return opciones;
}

function extraerHoraInicio(rango) {
  if (!rango) return "0:00";
  const p = rango.split("a")[0].trim();
  return p || "0:00";
}

function horaAMinutos(hora) {
  if (!hora.includes(":")) hora += ":00";
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

/* ============================
   Render trabajadores/horarios
   ============================ */
function renderTrabajadores() {
  const ul = document.getElementById("lista-trabajadores");
  ul.innerHTML = "";
  trabajadores.forEach((t, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${t}</span>
      <div>
        <button onclick="editarTrabajador(${i})">✏️</button>
        <button onclick="eliminarTrabajador(${i})">🗑️</button>
      </div>`;
    ul.appendChild(li);
  });
}

function renderHorarios() {
  const ul = document.getElementById("lista-horarios");
  ul.innerHTML = "";
  horarios.forEach((h, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${h.nombre}: ${h.rango}</span>
      <div>
        <button onclick="editarHorario(${i})">✏️</button>
        <button onclick="eliminarHorario(${i})">🗑️</button>
      </div>`;
    ul.appendChild(li);
  });
}

function renderPlantillas() {
  const ul = document.getElementById("lista-plantillas");
  ul.innerHTML = "";
  plantillas.forEach((p, i) => {
    const li = document.createElement("li");
    li.className = "horario-item";
    li.innerHTML = `
      <span><strong>${p.nombre}</strong></span>
      <div>
        <button onclick="aplicarPlantilla(${i})">▶️ Aplicar</button>
        <button onclick="eliminarPlantilla(${i})">🗑️</button>
      </div>`;
    ul.appendChild(li);
  });
}

/* ============================
   MATRIZ POR TÉCNICOS
   ============================ */
function renderAsignacion() {
  const cont = document.getElementById("asignacion-container");
  cont.innerHTML = "";

  if (trabajadores.length === 0 || horarios.length === 0) {
    cont.innerHTML = "Añade trabajadores y horarios para usar el sistema.";
    return;
  }

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const tr = document.createElement("tr");

  tr.innerHTML = `<th></th>`;
  trabajadores.forEach(t => {
    tr.innerHTML += `<th>${t}</th>`;
  });
  thead.appendChild(tr);
  table.appendChild(thead);

  const tbody = document.createElement("tbody");

  DIAS.forEach((dia, dIndex) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><strong>${DIAS_NOMBRES[dIndex]}</strong></td>`;

    trabajadores.forEach(trab => {
      const td = document.createElement("td");
      td.innerHTML = `
        <select data-dia="${dia}" data-trab="${trab}">
          <option value="">— Sin asignar —</option>
          ${horarios
            .map(
              (h, i) => `<option value="${i}">${h.nombre} (${h.rango})</option>`
            )
            .join("")}
        </select>
        <label style="display:flex;align-items:center;gap:5px;margin-top:5px;">
          <input type="checkbox" data-dia="${dia}" data-trab="${trab}">
          Guardia Telf.
        </label>`;
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  cont.appendChild(table);
}

/* ============================
   Guardar plantilla
   ============================ */
function recogerAsignaciones() {
  const datos = {};
  DIAS.forEach(d => (datos[d] = []));

  document.querySelectorAll("#asignacion-container select").forEach(sel => {
    if (sel.value !== "") {
      const dia = sel.dataset.dia;
      const trab = sel.dataset.trab;
      const horarioIdx = sel.value;
      const chk = document.querySelector(
        `input[type="checkbox"][data-dia="${dia}"][data-trab="${trab}"]`
      );
      datos[dia].push({
        trab,
        horarioIdx,
        esGuardiaTelf: chk.checked,
      });
    }
  });

  return datos;
}

/* ============================
   Aplicar plantilla (global)
   ============================ */
window.aplicarPlantilla = function (i) {
  const p = plantillas[i];
  if (!p) return;

  // reset
  document.querySelectorAll("#asignacion-container select").forEach(s => (s.value = ""));
  document.querySelectorAll("#asignacion-container input[type=checkbox]").forEach(c => (c.checked = false));

  DIAS.forEach(d => {
    (p.asignaciones[d] || []).forEach(item => {
      const sel = document.querySelector(`select[data-dia="${d}"][data-trab="${item.trab}"]`);
      const chk = document.querySelector(`input[type="checkbox"][data-dia="${d}"][data-trab="${item.trab}"]`);
      if (sel) sel.value = item.horarioIdx;
      if (chk) chk.checked = item.esGuardiaTelf;
    });
  });

  mostrarAlerta(`Plantilla "${p.nombre}" aplicada.`, true);
};

/* ============================
   Funciones borrar/editar
   ============================ */
window.eliminarTrabajador = function (i) {
  trabajadores.splice(i, 1);
  localStorage.setItem("trabajadores", JSON.stringify(trabajadores));
  renderTrabajadores();
  renderAsignacion();
};

window.editarTrabajador = function (i) {
  const nuevo = prompt("Nuevo nombre:", trabajadores[i]);
  if (!nuevo) return;
  trabajadores[i] = nuevo;
  localStorage.setItem("trabajadores", JSON.stringify(trabajadores));
  renderTrabajadores();
  renderAsignacion();
};

window.eliminarHorario = function (i) {
  horarios.splice(i, 1);
  localStorage.setItem("horarios", JSON.stringify(horarios));
  renderHorarios();
  renderAsignacion();
};

window.editarHorario = function (i) {
  const nombre = prompt("Nombre del turno:", horarios[i].nombre);
  if (!nombre) return;
  const rango = prompt("Rango horario:", horarios[i].rango);
  if (!rango) return;
  horarios[i] = { nombre, rango };
  localStorage.setItem("horarios", JSON.stringify(horarios));
  renderHorarios();
  renderAsignacion();
};

window.eliminarPlantilla = function (i) {
  plantillas.splice(i, 1);
  localStorage.setItem("plantillas", JSON.stringify(plantillas));
  renderPlantillas();
};

/* ============================
   Generar correo
   ============================ */
function generarCuerpoCorreo(rango) {
  let cuerpo = `Horarios del ${rango}\n\n`;

  const asign = recogerAsignaciones();

  DIAS.forEach((d, idx) => {
    cuerpo += `${DIAS_NOMBRES[idx]}:\n`;

    if (asign[d].length === 0) {
      cuerpo += `    (sin asignaciones)\n\n`;
      return;
    }

    asign[d]
      .sort(
        (a, b) =>
          horaAMinutos(
            extraerHoraInicio(horarios[a.horarioIdx].rango)
          ) -
          horaAMinutos(
            extraerHoraInicio(horarios[b.horarioIdx].rango)
          )
      )
      .forEach(t => {
        const h = horarios[t.horarioIdx];
        const guardia = t.esGuardiaTelf ? " (Guardia Telf.📞)" : "";
        cuerpo += `    ${h.rango} — ${t.trab}${guardia}\n`;
      });

    cuerpo += "\n";
  });

  return cuerpo.trim();
}

/* ============================
   Pestañas
   ============================ */
function cambiarPestaña(id) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(p => p.classList.remove("active"));

  document.getElementById(`tab-${id}`).classList.add("active");
  document.getElementById(id).classList.add("active");

  if (id === "correo") {
    llenarSelectorSemanas();
    llenarSelectorPlantillasCorreo();
  }
}

/* ============================
   Select Plantillas en CORREO
   ============================ */
function llenarSelectorPlantillasCorreo() {
  const sel = document.getElementById("plantilla-select-correo");
  sel.innerHTML = `<option value="">— Seleccionar plantilla —</option>`;
  plantillas.forEach((p, i) => {
    sel.innerHTML += `<option value="${i}">${p.nombre}</option>`;
  });
}

/* ============================
   Alertas
   ============================ */
function mostrarAlerta(msg, ok = true) {
  const a = document.getElementById("mensaje-alerta");
  a.textContent = msg;
  a.className = ok ? "alerta-exito" : "alerta-error";
  a.style.display = "block";
  setTimeout(() => (a.style.display = "none"), 3000);
}

/* ============================
   DOMContentLoaded
   ============================ */
document.addEventListener("DOMContentLoaded", () => {
  // render inicial
  renderTrabajadores();
  renderHorarios();
  renderPlantillas();
  renderAsignacion();
  llenarSelectorSemanas();

  // pestañas
  document.getElementById("tab-trabajadores").onclick = () => cambiarPestaña("trabajadores");
  document.getElementById("tab-horarios").onclick = () => cambiarPestaña("horarios");
  document.getElementById("tab-plantillas").onclick = () => cambiarPestaña("plantillas");
  document.getElementById("tab-correo").onclick = () => cambiarPestaña("correo");

  // añadir trabajador
  document.getElementById("form-trabajador").onsubmit = e => {
    e.preventDefault();
    const nombre = document.getElementById("nuevo-trabajador").value.trim();
    if (!nombre) return;
    trabajadores.push(nombre);
    localStorage.setItem("trabajadores", JSON.stringify(trabajadores));
    renderTrabajadores();
    renderAsignacion();
    e.target.reset();
  };

  // añadir horario
  document.getElementById("form-horario").onsubmit = e => {
    e.preventDefault();
    const nom = document.getElementById("nombre-turno").value.trim();
    const ran = document.getElementById("rango-turno").value.trim();
    if (!nom || !ran) return;
    horarios.push({ nombre: nom, rango: ran });
    localStorage.setItem("horarios", JSON.stringify(horarios));
    renderHorarios();
    renderAsignacion();
    e.target.reset();
  };

  // guardar plantilla
  document.getElementById("form-plantilla").onsubmit = e => {
    e.preventDefault();
    const nombre = document.getElementById("nombre-plantilla").value.trim();
    if (!nombre) return;
    const asign = recogerAsignaciones();
    plantillas.push({ nombre, asignaciones: asign });
    localStorage.setItem("plantillas", JSON.stringify(plantillas));
    renderPlantillas();
    e.target.reset();
    mostrarAlerta("Plantilla guardada ✔️");
  };

  // aplicar plantilla en pestaña correo
  document.getElementById("btn-aplicar-plantilla-correo").onclick = () => {
    const sel = document.getElementById("plantilla-select-correo");
    if (sel.value === "") return mostrarAlerta("Selecciona una plantilla", false);
    aplicarPlantilla(Number(sel.value));
  };

  // generar correo
  document.getElementById("btn-generar").onclick = () => {
    const dest = document.getElementById("destinatarios").value.trim();
    const rango = document.getElementById("semana-select").value;
    const asunto = `Horarios del ${rango}`;
    const cuerpo = generarCuerpoCorreo(rango);

    const mailto = `mailto:${dest}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;

    if (mailto.length > 1900) {
      mostrarAlerta("Mensaje largo. Copiado al portapapeles.", false);
      navigator.clipboard.writeText(cuerpo);
      return;
    }
    window.location.href = mailto;
  };
});

/* ✅ EXPONER LA FUNCIÓN GLOBALMENTE PARA QUE onclick DESDE HTML FUNCIONE */
window.cambiarPestaña = cambiarPestaña;