const test = require('node:test');
const assert = require('node:assert/strict');
const {
  limpiarMeses,
  agruparCitasPorMes,
  predecirSerie,
} = require('../src/services/mlDataService');

test('limpia valores invalidos y negativos', () => {
  const resultado = limpiarMeses([
    { mes: 1, nombre: 'Enero', totalIngresos: -20, cantidadCitas: -3 },
    { mes: 2, nombre: 'Febrero', totalIngresos: '100', cantidadCitas: '4' },
  ]);

  assert.equal(resultado[0].totalIngresos, 0);
  assert.equal(resultado[0].cantidadCitas, 0);
  assert.equal(resultado[1].totalIngresos, 100);
  assert.equal(resultado[1].cantidadCitas, 4);
});

test('agrupa citas validas por mes y elimina duplicados', () => {
  const citas = [
    { id: 1, fecha: '2026-01-10', hora: '09:00', estado: 'completada', Servicio: { precio: 25000 } },
    { id: 1, fecha: '2026-01-10', hora: '09:00', estado: 'completada', Servicio: { precio: 25000 } },
    { id: 2, fecha: '2026-01-11', hora: '10:00', estado: 'completada', Servicio: { precio: 40000 } },
    { id: 3, fecha: '2026-02-10', hora: '10:00', estado: 'cancelada', Servicio: { precio: 50000 } },
  ];

  const resultado = agruparCitasPorMes(citas, 2026);
  assert.equal(resultado[0].cantidadCitas, 2);
  assert.equal(resultado[0].totalIngresos, 65000);
  assert.equal(resultado[1].cantidadCitas, 0);
});

test('produce una prediccion creciente para una serie ascendente', () => {
  const meses = Array.from({ length: 12 }, (_, index) => ({
    mes: index + 1,
    nombre: `Mes ${index + 1}`,
    cantidadCitas: index + 2,
    totalIngresos: (index + 2) * 25000,
  }));

  const resultado = predecirSerie(meses, 'cantidadCitas');
  assert.equal(resultado.prediccion, 14);
  assert.equal(resultado.tendencia, 'creciente');
});
