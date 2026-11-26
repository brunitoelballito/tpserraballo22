# Proyecto integrador: Turnero

## ¿Para qué sirve?
Turnero es una aplicación web para registrar y administrar reservas de turnos. Permite cargar los datos de una persona, elegir un servicio, una fecha y un horario, y consultar las reservas desde una agenda.

## Funcionalidades
- Agregar turnos con nombre, servicio, fecha, horario, teléfono y observaciones.
- Evitar que dos personas reserven el mismo horario en la misma fecha.
- Editar y eliminar reservas.
- Cambiar el estado entre Pendiente y Confirmado.
- Buscar turnos por nombre y filtrar por estado.
- Ver un resumen de turnos totales, confirmados y pendientes.
- Guardar la información en localStorage para que siga disponible al volver a abrir la página.

## Uso de POO
Se crearon dos clases:
- **Turno:** representa una reserva. Tiene propiedades como nombre, servicio, fecha, hora, teléfono, observaciones y estado. Usa getters y setters para acceder y validar los cambios.
- **GestorTurnos:** administra la colección de turnos. Sus métodos permiten agregar, modificar, eliminar, buscar, cambiar el estado y comprobar si un horario ya está ocupado.

Las clases trabajan juntas: el gestor recibe y administra objetos de tipo Turno. La información se convierte a JSON y se guarda en localStorage.

## Archivos
- `index.html`: estructura de la aplicación.
- `style.css`: colores, distribución y diseño adaptable a celular y computadora.
- `app.js`: lógica y clases de JavaScript.
