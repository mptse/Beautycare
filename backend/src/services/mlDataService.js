const NOMBRES_MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function limpiarMeses(meses) {
  return Array.isArray(meses)
    ? meses.map((mes, index) => ({
        mes: Number.isInteger(mes.mes) ? mes.mes : index + 1,
        nombre: mes.nombre || NOMBRES_MESES[index],
        totalIngresos: Number.isFinite(Number(mes.totalIngresos))
          ? Math.max(0, Number(mes.totalIngresos))
          : 0,
        cantidadCitas: Number.isFinite(Number(mes.cantidadCitas))
          ? Math.max(0, Math.round(Number(mes.cantidadCitas)))
          : 0,
      }))
    : [];
}

function agruparCitasPorMes(citas, anio) {
  const meses = NOMBRES_MESES.map((nombre, index) => ({
    mes: index + 1,
    nombre,
    totalIngresos: 0,
    cantidadCitas: 0,
  }));

  const fechasVistas = new Set();
  for (const cita of citas) {
    if (!cita || cita.estado !== 'completada') continue;
    const fecha = String(cita.fecha || '').trim();
    if (!/^(\d{4})-(\d{2})-\d{2}$/.test(fecha)) continue;

    const [anioCita, mesCita] = fecha.split('-').map(Number);
    if (anioCita !== anio || mesCita < 1 || mesCita > 12) continue;

    const clave = `${cita.id || ''}-${fecha}-${cita.hora || ''}`;
    if (fechasVistas.has(clave)) continue;
    fechasVistas.add(clave);

    const precio = Number(cita.Servicio?.precio);
    meses[mesCita - 1].cantidadCitas += 1;
    meses[mesCita - 1].totalIngresos += Number.isFinite(precio) && precio > 0 ? precio : 0;
  }

  return limpiarMeses(meses);
}

function regresionLineal(puntos) {
  const observaciones = puntos.filter((punto) =>
    Number.isFinite(punto.x) && Number.isFinite(punto.y)
  );

  if (observaciones.length === 0) {
    return { pendiente: 0, intercepto: 0, r2: 0 };
  }

  const n = observaciones.length;
  const promedioX = observaciones.reduce((suma, punto) => suma + punto.x, 0) / n;
  const promedioY = observaciones.reduce((suma, punto) => suma + punto.y, 0) / n;

  let numerador = 0;
  let denominador = 0;
  let errorCuadratico = 0;
  let totalRespectoPromedio = 0;

  for (const punto of observaciones) {
    numerador += (punto.x - promedioX) * (punto.y - promedioY);
    denominador += (punto.x - promedioX) ** 2;
  }

  const pendiente = denominador === 0 ? 0 : numerador / denominador;
  const intercepto = promedioY - pendiente * promedioX;

  for (const punto of observaciones) {
    const estimado = intercepto + pendiente * punto.x;
    errorCuadratico += (punto.y - estimado) ** 2;
    totalRespectoPromedio += (punto.y - promedioY) ** 2;
  }

  const r2 = totalRespectoPromedio === 0
    ? (observaciones.length >= 3 ? 1 : 0)
    : Math.max(0, 1 - errorCuadratico / totalRespectoPromedio);

  return { pendiente, intercepto, r2 };
}

function predecirSerie(meses, campo) {
  const limpios = limpiarMeses(meses);
  const puntos = limpios.map((mes, index) => ({ x: index + 1, y: mes[campo] }));
  const modelo = regresionLineal(puntos);
  const siguiente = modelo.intercepto + modelo.pendiente * 13;
  const predicho = Math.max(0, Math.round(siguiente));
  const confianza = Math.round(
    Math.min(95, Math.max(30, modelo.r2 * 100 * (limpios.length / 12)))
  );

  return {
    prediccion: predicho,
    tendencia: modelo.pendiente > 0.5 ? 'creciente' : modelo.pendiente < -0.5 ? 'decreciente' : 'estable',
    confianza,
  };
}

module.exports = {
  limpiarMeses,
  agruparCitasPorMes,
  regresionLineal,
  predecirSerie,
};
