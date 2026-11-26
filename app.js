// Clase que representa un turno. Los datos se controlan con getters y setters.
class Turno {
  constructor(id, nombre, servicio, fecha, hora, telefono, notas, estado = "Pendiente") {
    this._id = id;
    this.nombre = nombre;
    this.servicio = servicio;
    this.fecha = fecha;
    this.hora = hora;
    this.telefono = telefono;
    this.notas = notas;
    this.estado = estado;
  }

  get id() { return this._id; }
  get nombre() { return this._nombre; }
  set nombre(valor) { this._nombre = valor.trim(); }
  get servicio() { return this._servicio; }
  set servicio(valor) { this._servicio = valor; }
  get fecha() { return this._fecha; }
  set fecha(valor) { this._fecha = valor; }
  get hora() { return this._hora; }
  set hora(valor) { this._hora = valor; }
  get telefono() { return this._telefono; }
  set telefono(valor) { this._telefono = valor.trim(); }
  get notas() { return this._notas; }
  set notas(valor) { this._notas = valor.trim(); }
  get estado() { return this._estado; }
  set estado(valor) {
    if (valor === "Pendiente" || valor === "Confirmado") this._estado = valor;
  }
}

// Esta clase administra la lista y guarda los cambios en el navegador.
class GestorTurnos {
  constructor() {
    this.turnos = [];
    this.cargar();
  }

  agregar(turno) {
    if (this.horarioOcupado(turno.fecha, turno.hora, turno.id)) return false;
    this.turnos.push(turno);
    this.guardar();
    return true;
  }

  modificar(id, datos) {
    const turno = this.buscar(id);
    if (!turno || this.horarioOcupado(datos.fecha, datos.hora, id)) return false;
    turno.nombre = datos.nombre;
    turno.servicio = datos.servicio;
    turno.fecha = datos.fecha;
    turno.hora = datos.hora;
    turno.telefono = datos.telefono;
    turno.notas = datos.notas;
    this.guardar();
    return true;
  }

  eliminar(id) {
    this.turnos = this.turnos.filter(t => t.id !== id);
    this.guardar();
  }

  buscar(id) {
    return this.turnos.find(t => t.id === id);
  }

  cambiarEstado(id) {
    const turno = this.buscar(id);
    if (!turno) return;
    turno.estado = turno.estado === "Confirmado" ? "Pendiente" : "Confirmado";
    this.guardar();
  }

  horarioOcupado(fecha, hora, ignorarId = null) {
    return this.turnos.some(t => t.fecha === fecha && t.hora === hora && t.id !== ignorarId);
  }

  guardar() {
    localStorage.setItem("turneroDatos", JSON.stringify(this.turnos));
  }

  cargar() {
    const datos = JSON.parse(localStorage.getItem("turneroDatos") || "[]");
    this.turnos = datos.map(t => new Turno(t._id, t._nombre, t._servicio, t._fecha, t._hora, t._telefono, t._notas, t._estado));
  }
}

const gestor = new GestorTurnos();
const $ = id => document.getElementById(id);
const formulario = $("formTurno");
const lista = $("listaTurnos");
const mensaje = $("mensaje");
const horarios = ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"];

horarios.forEach(hora => $("hora").add(new Option(hora, hora)));
const hoy = new Date();
const fechaLocal = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$("fecha").min = fechaLocal;
$("fecha").value = fechaLocal;
$("fechaHoy").textContent = hoy.getDate();
$("diaHoy").textContent = hoy.toLocaleDateString("es-AR", { weekday: "long", month: "short" });

function mostrarMensaje(texto, tipo = "") {
  mensaje.textContent = texto;
  mensaje.className = "mensaje " + tipo;
}

function datosFormulario() {
  return {
    nombre: $("nombre").value,
    servicio: $("servicio").value,
    fecha: $("fecha").value,
    hora: $("hora").value,
    telefono: $("telefono").value,
    notas: $("notas").value
  };
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  const datos = datosFormulario();
  const id = $("turnoId").value;

  if (datos.fecha < fechaLocal) {
    mostrarMensaje("Elegí una fecha de hoy en adelante.", "error");
    return;
  }

  let resultado;
  if (id) {
    resultado = gestor.modificar(id, datos);
  } else {
    const turno = new Turno(Date.now().toString(), datos.nombre, datos.servicio, datos.fecha, datos.hora, datos.telefono, datos.notas);
    resultado = gestor.agregar(turno);
  }

  if (!resultado) {
    mostrarMensaje("Ese horario ya está reservado. Elegí otro.", "error");
    return;
  }

  limpiarFormulario();
  mostrarMensaje(id ? "Turno actualizado correctamente." : "Turno guardado correctamente.", "ok");
  renderizar();
});

function limpiarFormulario() {
  formulario.reset();
  $("turnoId").value = "";
  $("fecha").value = fechaLocal;
  $("tituloFormulario").textContent = "Agendar un turno";
  $("btnGuardar").innerHTML = 'Guardar turno <span>→</span>';
  $("btnCancelarEdicion").classList.add("oculto");
}

$("btnCancelarEdicion").addEventListener("click", () => {
  limpiarFormulario();
  mostrarMensaje("");
});

function editarTurno(id) {
  const t = gestor.buscar(id);
  if (!t) return;
  $("turnoId").value = t.id;
  $("nombre").value = t.nombre;
  $("servicio").value = t.servicio;
  $("fecha").value = t.fecha;
  $("hora").value = t.hora;
  $("telefono").value = t.telefono;
  $("notas").value = t.notas;
  $("tituloFormulario").textContent = "Editar turno";
  $("btnGuardar").innerHTML = 'Guardar cambios <span>→</span>';
  $("btnCancelarEdicion").classList.remove("oculto");
  mostrarMensaje("Estás modificando una reserva.", "");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function crearElementoTurno(t) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "turno";
  const fecha = new Date(t.fecha + "T12:00:00");
  const dia = fecha.getDate();
  const mes = fecha.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
  const estadoClase = t.estado === "Pendiente" ? "pendiente" : "";

  // Se usa textContent para mostrar los datos ingresados sin interpretar HTML.
  const fechaBox = document.createElement("div");
  fechaBox.className = "turno-fecha";
  const numero = document.createElement("strong");
  numero.textContent = dia;
  const mesTexto = document.createElement("small");
  mesTexto.textContent = mes;
  fechaBox.append(numero, mesTexto);

  const info = document.createElement("div");
  info.className = "turno-info";
  const nombre = document.createElement("strong");
  nombre.textContent = t.nombre;
  const servicio = document.createElement("p");
  servicio.textContent = t.servicio;
  const detalle = document.createElement("p");
  detalle.className = "detalle";
  detalle.textContent = [t.telefono, t.notas].filter(Boolean).join(" · ");
  info.append(nombre, servicio);
  if (detalle.textContent) info.append(detalle);

  const lado = document.createElement("div");
  lado.className = "turno-lado";
  const hora = document.createElement("span");
  hora.className = "hora";
  hora.textContent = t.hora;
  const estado = document.createElement("span");
  estado.className = "etiqueta " + estadoClase;
  estado.textContent = t.estado;
  const botones = document.createElement("div");
  botones.className = "botones-turno";

  const cambiar = document.createElement("button");
  cambiar.textContent = t.estado === "Confirmado" ? "Pasar a pendiente" : "Confirmar";
  cambiar.addEventListener("click", () => { gestor.cambiarEstado(t.id); renderizar(); });

  const editar = document.createElement("button");
  editar.textContent = "Editar";
  editar.addEventListener("click", () => editarTurno(t.id));

  const borrar = document.createElement("button");
  borrar.textContent = "Borrar";
  borrar.addEventListener("click", () => {
    if (confirm("¿Querés borrar el turno de " + t.nombre + "?")) {
      gestor.eliminar(t.id);
      renderizar();
    }
  });
  botones.append(cambiar, editar, borrar);
  lado.append(hora, estado, botones);
  tarjeta.append(fechaBox, info, lado);
  return tarjeta;
}

function renderizar() {
  lista.innerHTML = "";
  const texto = $("busqueda").value.toLowerCase().trim();
  const filtro = $("filtroEstado").value;
  const turnos = [...gestor.turnos]
    .filter(t => t.nombre.toLowerCase().includes(texto))
    .filter(t => filtro === "todos" || t.estado === filtro)
    .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));

  turnos.forEach(t => lista.append(crearElementoTurno(t)));
  $("vacio").style.display = turnos.length ? "none" : "block";
  $("contadorLista").textContent = turnos.length + (turnos.length === 1 ? " turno" : " turnos");
  $("totalTurnos").textContent = gestor.turnos.length;
  $("confirmados").textContent = gestor.turnos.filter(t => t.estado === "Confirmado").length;
  $("pendientes").textContent = gestor.turnos.filter(t => t.estado === "Pendiente").length;
}

$("busqueda").addEventListener("input", renderizar);
$("filtroEstado").addEventListener("change", renderizar);
renderizar();
