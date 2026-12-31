// PDF mínimo de solo texto (Helvetica), sin librerías
const limpio = (s) => String(s).replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').replace(/[\\()]/g, '\\$&');

export function crearPDF(lineas) {
  const paginas = [];
  for (let i = 0; i === 0 || i < lineas.length; i += 45) paginas.push(lineas.slice(i, i + 45));
  const objetos = ['<< /Type /Catalog /Pages 2 0 R >>', '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'];
  const hojas = paginas.map((pagina) => {
    const texto = `BT /F1 12 Tf 16 TL 50 790 Td ${pagina.map((l) => `(${limpio(l)}) Tj T*`).join(' ')} ET`;
    const n = objetos.push(`<< /Length ${texto.length} >>\nstream\n${texto}\nendstream`);
    return objetos.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${n} 0 R >>`);
  });
  objetos[1] = `<< /Type /Pages /Kids [${hojas.map((n) => `${n} 0 R`).join(' ')}] /Count ${hojas.length} >>`;

  // cada carácter es un byte (latin1), así que las posiciones coinciden
  let pdf = '%PDF-1.4\n';
  const posiciones = objetos.map((o, i) => {
    const inicio = pdf.length;
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return inicio;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${posiciones.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Uint8Array.from(pdf, (c) => c.charCodeAt(0));
}
