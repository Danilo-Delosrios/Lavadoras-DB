const FIJOS = ['1-1', '5-1', '7-20', '8-7', '12-8', '12-25'];
// [mes, día, desde qué año]: se celebran el lunes siguiente
const AL_LUNES = [[1, 6], [3, 19], [6, 29], [7, 9, 2026], [8, 15], [10, 12], [11, 1], [11, 11]];
// días respecto al domingo de Pascua
const DE_PASCUA = [-3, -2, 43, 64, 71];

function pascua(anio) {
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(anio, Math.floor(n / 31) - 1, (n % 31) + 1);
}

const clave = (d) => `${d.getMonth() + 1}-${d.getDate()}`;

export function esFestivo(fecha) {
  const anio = fecha.getFullYear();
  const lunes = AL_LUNES.filter(([, , desde = 0]) => anio >= desde).map(([mes, dia]) => {
    const d = new Date(anio, mes - 1, dia);
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7));
    return clave(d);
  });
  const santos = DE_PASCUA.map((n) => {
    const d = pascua(anio);
    d.setDate(d.getDate() + n);
    return clave(d);
  });
  return [...FIJOS, ...lunes, ...santos].includes(clave(fecha));
}

const minutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function puedeIniciar(fecha, { horarioSemana, horarioFinde, restringirHorario }) {
  if (restringirHorario === false) return true;
  const finde = fecha.getDay() === 0 || fecha.getDay() === 6 || esFestivo(fecha);
  const { desde, hasta } = finde ? horarioFinde : horarioSemana;
  const ahora = fecha.getHours() * 60 + fecha.getMinutes();
  return ahora >= minutos(desde) && ahora < minutos(hasta);
}
