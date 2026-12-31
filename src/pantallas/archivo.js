// Deja elegir dónde guardar si el navegador lo permite; si no, va a Descargas
export async function guardarArchivo(nombre, datos, tipo) {
  if (window.showSaveFilePicker) {
    try {
      const archivo = await window.showSaveFilePicker({ suggestedName: nombre });
      const salida = await archivo.createWritable();
      await salida.write(new Blob([datos], { type: tipo }));
      await salida.close();
      return 'Archivo guardado donde elegiste.';
    } catch (e) {
      if (e.name === 'AbortError') return 'No se guardó: cancelaste.';
    }
  }
  const url = URL.createObjectURL(new Blob([datos], { type: tipo }));
  Object.assign(document.createElement('a'), { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'Este celular no deja elegir la carpeta: quedó en Descargas.';
}
