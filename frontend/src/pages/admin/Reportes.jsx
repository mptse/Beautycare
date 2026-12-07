import { useEffect, useState } from 'react';
import api from '../../api/client';

function formatoPrecio(valor) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);
}

const ANIO_ACTUAL = new Date().getFullYear();
const ANIOS_DISPONIBLES = [ANIO_ACTUAL, ANIO_ACTUAL - 1, ANIO_ACTUAL - 2];

export default function Reportes() {
  const [anio, setAnio] = useState(ANIO_ACTUAL);
  const [reporte, setReporte] = useState(null);
  const [mesSeleccionado, setMesSeleccionado] = useState(null);
  const [desglose, setDesglose] = useState(null);
  const [predicciones, setPredicciones] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [cargandoDesglose, setCargandoDesglose] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setCargando(true);
    setMesSeleccionado(null);
    setDesglose(null);
    setPredicciones(null);
    api.get('/reportes/ingresos', { params: { anio } })
      .then((res) => setReporte(res.data))
      .catch(() => setError('No pudimos cargar el reporte.'))
      .finally(() => setCargando(false));
    api.get('/reportes/predicciones', { params: { anio } })
      .then((res) => setPredicciones(res.data))
      .catch(() => setPredicciones(null));
  }, [anio]);

  function verDesglose(mes) {
    if (mesSeleccionado === mes) {
      setMesSeleccionado(null);
      setDesglose(null);
      return;
    }
    setMesSeleccionado(mes);
    setCargandoDesglose(true);
    api.get('/reportes/ingresos-mes', { params: { anio, mes } })
      .then((res) => setDesglose(res.data))
      .catch(() => setError('No pudimos cargar el desglose de ese mes.'))
      .finally(() => setCargandoDesglose(false));
  }

  function descargarCSV() {
    if (!reporte) return;

    const filas = [
      ['Reporte de ingresos BeautyCare', anio],
      [],
      ['Mes', 'Ingresos (COP)', 'Citas completadas'],
      ...reporte.meses.map((m) => [m.nombre, m.totalIngresos, m.cantidadCitas]),
      [],
      ['Total del año', reporte.totalAnual, reporte.totalCitas],
    ];

    // Si hay un mes con detalle cargado, lo agregamos también al final del archivo
    if (desglose) {
      filas.push([], [`Detalle de ${desglose.nombreMes} ${anio}`]);
      filas.push([], ['Por servicio']);
      filas.push(['Servicio', 'Cantidad', 'Total (COP)']);
      desglose.porServicio.forEach((s) => filas.push([s.nombre, s.cantidad, s.total]));
      filas.push([], ['Por profesional']);
      filas.push(['Profesional', 'Cantidad', 'Total (COP)']);
      desglose.porProfesional.forEach((p) => filas.push([p.nombre, p.cantidad, p.total]));
    }

    const csv = filas.map((fila) => fila.join(';')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); // \uFEFF para que Excel lea bien las tildes
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `beautycare-ingresos-${anio}.csv`;
    enlace.click();
    URL.revokeObjectURL(url);
  }

  function imprimirReporte() {
    window.print();
  }

  const maxIngreso = reporte ? Math.max(...reporte.meses.map((m) => m.totalIngresos), 1) : 1;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between report-header no-print" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1>Reportes de ingresos</h1>
            <p>Basado en las citas marcadas como <strong>completada</strong> — así el reporte refleja dinero realmente ganado.</p>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label>Año</label>
            <select value={anio} onChange={(e) => setAnio(Number(e.target.value))}>
              {ANIOS_DISPONIBLES.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>

        <h1 className="print-only">Reporte de ingresos BeautyCare — {anio}</h1>

        {error && <div className="alert alert-error no-print">{error}</div>}
        {cargando && <p className="text-soft no-print">Calculando…</p>}

        {!cargando && reporte && (
          <>
            <div className="no-print" style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
              <button className="btn btn-outline btn-sm" onClick={descargarCSV}>⬇ Descargar CSV</button>
              <button className="btn btn-outline btn-sm" onClick={imprimirReporte}>🖨 Imprimir / Guardar PDF</button>
            </div>

            <div className="report-summary mt-24">
              <div className="report-summary-item">
                <div className="report-summary-value">{formatoPrecio(reporte.totalAnual)}</div>
                <div className="text-soft">Ingresos de {anio}</div>
              </div>
              <div className="report-summary-item">
                <div className="report-summary-value">{reporte.totalCitas}</div>
                <div className="text-soft">Citas completadas</div>
              </div>
              <div className="report-summary-item">
                <div className="report-summary-value">
                  {formatoPrecio(reporte.totalCitas ? reporte.totalAnual / reporte.totalCitas : 0)}
                </div>
                <div className="text-soft">Promedio por cita</div>
              </div>
            </div>

            {predicciones && (
              <section className="prediction-panel mt-24" aria-label="Predicción con aprendizaje automático">
                <div>
                  <div className="hero-eyebrow">Aprendizaje automático</div>
                  <h3>Predicción del siguiente mes</h3>
                  <p>
                    Con {predicciones.observaciones} citas completadas, el modelo estima
                    {' '}{predicciones.prediccionCitas.prediccion} citas.
                  </p>
                </div>
                <div className="prediction-metrics">
                  <div>
                    <strong>{predicciones.prediccionCitas.prediccion}</strong>
                    <span>Citas esperadas</span>
                  </div>
                  <div>
                    <strong>{formatoPrecio(predicciones.prediccionIngresos.prediccion)}</strong>
                    <span>Ingresos estimados</span>
                  </div>
                  <div>
                    <strong>{predicciones.prediccionCitas.confianza}%</strong>
                    <span>Confianza de la tendencia</span>
                  </div>
                </div>
                <p className="prediction-method">
                  Modelo: {predicciones.modelo}. Tendencia de citas: {predicciones.prediccionCitas.tendencia}.
                  {' '}Datos tratados: {predicciones.tratamientoDatos.limpieza}
                </p>
              </section>
            )}

            <h3 className="mt-40 no-print">Ingresos por mes</h3>
            <p className="text-soft no-print" style={{ marginTop: -6 }}>Haz clic en un mes para ver el detalle por servicio y por profesional.</p>

            <div className="revenue-chart no-print">
              {reporte.meses.map((m) => (
                <button
                  key={m.mes}
                  className={`revenue-bar-col ${mesSeleccionado === m.mes ? 'selected' : ''}`}
                  onClick={() => verDesglose(m.mes)}
                  title={`${m.nombre}: ${formatoPrecio(m.totalIngresos)}`}
                >
                  <span className="revenue-bar-value">
                    {m.totalIngresos > 0 ? formatoPrecio(m.totalIngresos).replace('COP', '').trim() : ''}
                  </span>
                  <span
                    className="revenue-bar"
                    style={{ height: `${Math.max((m.totalIngresos / maxIngreso) * 140, m.totalIngresos > 0 ? 6 : 2)}px` }}
                  />
                  <span className="revenue-bar-label">{m.nombre.slice(0, 3)}</span>
                </button>
              ))}
            </div>

            {/* Tabla equivalente, solo visible al imprimir (los gráficos de barras no imprimen bien) */}
            <table className="print-only mt-24">
              <thead>
                <tr><th>Mes</th><th>Ingresos</th><th>Citas</th></tr>
              </thead>
              <tbody>
                {reporte.meses.map((m) => (
                  <tr key={m.mes}>
                    <td>{m.nombre}</td>
                    <td>{formatoPrecio(m.totalIngresos)}</td>
                    <td>{m.cantidadCitas}</td>
                  </tr>
                ))}
                <tr>
                  <td><strong>Total</strong></td>
                  <td><strong>{formatoPrecio(reporte.totalAnual)}</strong></td>
                  <td><strong>{reporte.totalCitas}</strong></td>
                </tr>
              </tbody>
            </table>

            {mesSeleccionado && (
              <div className="mt-40">
                {cargandoDesglose && <p className="text-soft no-print">Cargando detalle…</p>}
                {!cargandoDesglose && desglose && (
                  <>
                    <h3>Detalle de {desglose.nombreMes}</h3>
                    {desglose.cantidadCitas === 0 ? (
                      <div className="empty-state">No hubo citas completadas ese mes.</div>
                    ) : (
                      <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 240 }}>
                          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-soft)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Por servicio</h4>
                          {desglose.porServicio.map((s) => (
                            <div key={s.nombre} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                              <span>{s.nombre} <span className="text-soft">×{s.cantidad}</span></span>
                              <strong>{formatoPrecio(s.total)}</strong>
                            </div>
                          ))}
                        </div>
                        <div style={{ flex: 1, minWidth: 240 }}>
                          <h4 style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-text-soft)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Por profesional</h4>
                          {desglose.porProfesional.map((p) => (
                            <div key={p.nombre} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                              <span>{p.nombre} <span className="text-soft">×{p.cantidad}</span></span>
                              <strong>{formatoPrecio(p.total)}</strong>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}