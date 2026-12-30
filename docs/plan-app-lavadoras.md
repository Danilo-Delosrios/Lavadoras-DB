# Plan de construcción: app de alquiler de lavadoras DB

> Para agentes: usar superpowers:executing-plans (o subagent-driven-development) y seguir las tareas en orden.

**Objetivo:** PWA que reemplaza el cuaderno del negocio.
**Arquitectura:** HTML, CSS y JavaScript sin framework ni compilación. La lógica (cobro, horario, pausas) va separada de las pantallas y del almacenamiento.
**Herramientas:** IndexedDB, service worker, GitHub Pages. Pruebas con `node --test`; `fake-indexeddb` solo para pruebas.
**Especificación:** `contexto-app-lavadoras.md` y el boceto.

## Reglas globales
- Funciona sin internet; fuentes y logos van dentro del proyecto. Sin servicios de pago.
- Texto en español; dinero como `$9.300`.
- Valor hora 4000, mínimo 2 horas, cortesía 5 minutos, redondeo a 100.
- Los tiempos se guardan como fechas en milisegundos, nunca como contadores.
- Cada tarea termina con `npm test` en verde y un commit.

## Archivos
    index.html, styles.css, manifest.webmanifest, sw.js, assets/
    src/logica/{cobro,horario,alquiler}.js
    src/datos/{db,copia}.js
    src/pantallas/{inicio,nuevo,panel,dia,oracion,clientes,ajustes}.js
    src/app.js
    tests/

## Datos
- Cliente: `{id, nombre, direccion, celular}`
- Lavadora: `{id, numero, marca, kilos, activa}`
- Alquiler: `{id, clienteId, lavadoraId, inicio, fin, pausas:[{desde,hasta}], valor, formaPago, cobradoEn}`
- Oración: `{fecha:'AAAA-MM-DD', texto}`
- Config: `{valorHora, minimoHoras, cortesiaMin, horarioSemana:{desde,hasta}, horarioFinde:{desde,hasta}}`

## Casos a revisar
1. El celular se apaga con alquileres activos: al volver, el tiempo sigue correcto.
2. Se toca dos veces "Confirmar cobro" o "Iniciar": un solo registro.
3. Se restaura una copia dañada: no se borra lo actual.
4. Se edita una hora de fin anterior al inicio: se rechaza.
5. Alquiler cobrado después de medianoche: suma en el día del cobro.

## Tarea 1: tiempo y cobro
Archivos: `src/logica/{alquiler,cobro}.js`, `tests/cobro.test.js`
Produce: `tiempoCobrable(alquiler, ahora, config): ms`, `calcularCobro(ms, config): number`, `pausar(a, ahora)`, `reanudar(a, ahora)`, `reiniciar(a, ahora)` (devuelven un alquiler nuevo).
- [ ] Pruebas: 0 min da 8000; 120 min, 8000; 140 min, 9300; 150 min, 10000. La cortesía descuenta 5 min; 30 min en pausa no cuentan; `reiniciar` deja 0 y en pausa.
- [ ] Verlas fallar, implementar y verlas pasar. Fórmula: `max(0, transcurrido - pausas - cortesía)`.

## Tarea 2: horario y festivos
Archivos: `src/logica/horario.js`, `tests/horario.test.js`
Produce: `esFestivo(fecha): boolean`, `puedeIniciar(fecha, config): boolean`.
- Fijos: 1/1, 1/5, 20/7, 7/8, 8/12, 25/12.
- Al lunes siguiente: 6/1, 19/3, 29/6, 9/7 (desde 2026), 15/8, 12/10, 1/11, 11/11.
- Según Pascua (días): -3, -2, +43, +64, +71.
- [ ] Pruebas: festivos 2027-01-11, 03-22, 03-26, 07-12; 2027-01-12 no. Lunes a viernes: 6:59 no, 14:59 sí, 15:00 no. Fin de semana: 12:29 sí, 12:30 no.

## Tarea 3: almacenamiento
Archivos: `src/datos/db.js`, `tests/db.test.js`
Produce: `abrirDB()`, `guardar(tabla, obj)`, `obtener(tabla, id)`, `listar(tabla)`, `iniciarAlquiler(datos)`.
- [ ] Pruebas: lo guardado persiste al reabrir; `iniciarAlquiler` rechaza una lavadora ocupada; la primera apertura crea 4 lavadoras y la config.

## Tarea 4: inicio y nuevo alquiler
Archivos: `index.html`, `styles.css`, `src/app.js`, `src/pantallas/{inicio,nuevo}.js`, `assets/`
Produce: `navegar(pantalla, params)`, `estadoLavadora(lavadora, alquileres, ahora): {estado:'libre'|'en uso'|'pausa', progreso}`.
- [ ] Prueba de `estadoLavadora`: los tres estados; 60 min da progreso 50.
- [ ] Construir según el boceto; fuera de horario, "Iniciar" queda desactivado con el motivo.
- [ ] Revisar en el celular: crear cliente e iniciar un alquiler.

## Tarea 5: panel, pausa, cobro y edición
Archivos: `src/pantallas/panel.js`, `src/logica/alquiler.js`
Produce: `cobrar(id, formaPago, ahora)`, `editarAlquiler(id, {clienteId, inicio, fin})`.
- [ ] Pruebas: cobrar dos veces guarda una vez; fin menor que inicio da error; editar recalcula el valor.
- [ ] Construir el panel; "Empezar de cero" pide confirmación.

## Tarea 6: el día, oración y copia
Archivos: `src/pantallas/{dia,oracion}.js`, `src/datos/copia.js`
Produce: `resumenDia(alquileres, fecha): {total, efectivo, transferencia, servicios}`, `exportar(): json`, `importar(json)`.
- [ ] Pruebas: el día se toma de `cobradoEn`; exportar e importar conserva todo; un JSON inválido no cambia nada.
- [ ] "Cerrar el día" descarga `lavadoras-AAAA-MM-DD.json`. Permitir ver fechas anteriores.

## Tarea 7: clientes y ajustes
Archivos: `src/pantallas/{clientes,ajustes}.js`
Produce: `buscarClientes(lista, texto): lista`.
- [ ] Prueba: encuentra por nombre sin importar tildes y por celular.
- [ ] Ajustes por secciones: lavadoras, cobro, horario y restaurar copia (con confirmación). Créditos del icono si la licencia los pide.

## Tarea 8: sin internet y publicación
Archivos: `manifest.webmanifest`, `sw.js`
- [ ] Guardar en caché todos los archivos, con número de versión para actualizar.
- [ ] Publicar en GitHub Pages e instalar en el celular.
- [ ] En modo avión: abrir, iniciar, pausar, cobrar y cerrar el día.
