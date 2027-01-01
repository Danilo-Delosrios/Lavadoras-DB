# Contexto: app de alquiler de lavadoras DB

Adjuntar este archivo y los logos al pedir la construcción.
Estado: app construida (8 tareas); falta publicarla y probarla en el celular.
Boceto: https://claude.ai/artifact/5zNwPdRzRjHiQvMe2MrRD2

## Propósito
Reemplazar el cuaderno del negocio (Variedades e Internet Donde Bradis) para registrar alquileres, calcular cobros y cerrar el día. Proyecto personal.

## Técnica
- PWA instalable, un solo dispositivo, usada por la dueña y por mí.
- Funciona sin internet. Sin pagos por hosting ni base de datos.
- Publicación gratuita en GitHub Pages (solo el programa). Datos en IndexedDB.

## Flujo actual del negocio
Pedido por llamada o mensaje; se toman nombre, dirección y celular; se aclaran políticas; se entrega la lavadora; el cliente avisa al terminar; se calcula, se recoge y se cobra; al final del día se suma el total.

## Reglas
- $4.000 por hora. Mínimo 2 horas ($8.000).
- Después del mínimo se cobra proporcional, redondeado a los $100 más cercanos.
- 5 minutos de cortesía: el tiempo cuenta 5 minutos después de "Iniciar".
- Iniciar: lunes a viernes 7:00 a. m. a 3:00 p. m.; sábados, domingos y festivos de Colombia (incluye el 9 de julio, Ley 2578 de 2026) 7:00 a. m. a 12:30 p. m. Un alquiler iniciado puede terminar después.
- El cartel de horario dice 2:00 p. m.; vale 3:00 p. m. (falta corregir el cartel).
- Un alquiler sin cobrar se puede cancelar y un cobro se puede eliminar, con confirmación.
- Pestaña Historial: calendario del mes coloreado por cantidad de alquileres, detalle y PDF por día, resumen del mes y días con más movimiento. "Día" muestra solo hoy, como una hoja de cuaderno (oración, alquileres numerados y total). El encabezado y el pie quedan fijos; se desplaza solo el contenido. Historial tiene dos vistas: calendario y resumen del mes.
- Al cobrar se puede redondear el tiempo (media hora u hora completa) o escribir el valor; el mínimo se respeta en las opciones.
- Fuera de horario la app no permite iniciar un alquiler; en Ajustes se puede activar o desactivar ese límite.
- Las horas y el cliente de un alquiler se pueden corregir.
- El total del día cuenta lo cobrado en esa fecha.

- "Detener y cobrar" congela el tiempo en ese momento; el pago se confirma después. Mientras tanto la lavadora queda "Por cobrar".

## Pausa
- "Pausar" detiene el tiempo; "Reanudar" continúa donde iba. La pausa no se cobra.
- "Empezar de cero" (solo en pausa) pide confirmación y borra lo contado.
- La lavadora sigue ocupada mientras está en pausa.

## Pantallas
- Inicio: lavadoras dibujadas y tocables, con estado y tiempo; nuevo alquiler; oración.
- Panel de lavadora: cliente, dirección, celular, inicio, tiempo, valor; Pausar/Reanudar y Cobrar. Si está libre: marca, kilos y Alquilar.
- Nuevo alquiler: cliente (frecuente o nuevo) y lavadora libre.
- Cobro: tiempo, total, efectivo o transferencia.
- El día: total, efectivo, transferencia, alquileres (cliente, lavadora, tiempo, cobro, pago), historial, resumen en PDF y "Cerrar el día".
- Cada lavadora puede tener nombre propio. Hay botón "Volver" y reloj en vivo. Al alquilar desde una lavadora no se vuelve a elegir.
- Los archivos (copia JSON y PDF) dejan elegir dónde guardar si el celular lo permite; si no, van a Descargas.
- Oración: texto libre, una por día, opcional y a cualquier hora. Letra cursiva de estilo bíblico sobre pergamino.
- Clientes: buscador, lista con nombre, dirección y celular, y cliente nuevo.
- Editar alquiler: se abre desde el panel de la lavadora; corrige cliente y horas, y recalcula el valor.
- Ajustes: Lavadoras, Cobro, Horario, Copia de seguridad.

## Datos
- Cliente: nombre, dirección, celular.
- Lavadora: número, marca, kilos. Cantidad variable (hoy 4).
- Alquiler: cliente, lavadora, inicio, fin, pausas, tiempo cobrado, valor, forma de pago.
- Oración: fecha, texto.
- Configuración: valor por hora, mínimo, cortesía, horarios.

## Copia de seguridad
- Al tocar "Cerrar el día" se guarda sola en Descargas. Se restaura desde Ajustes.
- Recomendado: enviarla cada semana por correo o WhatsApp.

## Identidad visual
- Archivos: Lavadoras_2-logo-con-nombre.png, Lavadoras_3-solo-letras-sin-fondo.png y el cartel de horario.
- Turquesa #1AB7C5, azul oscuro #14213D, azul #1E88E5, lima #B6E34A, aguamarina #7ADBE2, casi blanco #F4FCFF, amarillo de pausa #FFD447.
- Tipografías: Bowlby One (títulos) y DM Sans (texto).
- Fondo claro; encabezado con toldo y pie, ambos turquesa. Borde grueso y sombra solo en lo tocable. Un protagonista por pantalla.
- Icono de lavadora: el archivo que yo entregué (icono-lavadora.png); no redibujarlo. Si viene de una web de iconos, revisar si pide atribución.
- Estado: libre con fondo lima, en uso sin fondo, en pausa con fondo amarillo, siempre con texto. Burbujas girando y anillo que se llena hasta las 2 horas.

