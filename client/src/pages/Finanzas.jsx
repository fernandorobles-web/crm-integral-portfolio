// src/pages/Finanzas.jsx
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from 'recharts';

const MESES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

function Finanzas() {
  const [transacciones, setTransacciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Clientes para asociar a la transacción
  const [clientes, setClientes] = useState([]);

  // Formulario
  const [tipo, setTipo] = useState('ingreso');
  const [monto, setMonto] = useState('');
  const [fecha, setFecha] = useState('');
  const [categoria, setCategoria] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [clienteId, setClienteId] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState(null);

  // Filtros
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [filtroFechaDesde, setFiltroFechaDesde] = useState('');
  const [filtroFechaHasta, setFiltroFechaHasta] = useState('');

  useEffect(() => {
    const fetchTransacciones = async () => {
      try {
        setCargando(true);
        setError(null);
        const resp = await fetch('http://localhost:4000/api/transacciones');
        if (!resp.ok) {
          throw new Error('Error al cargar transacciones');
        }
        const data = await resp.json();
        setTransacciones(data);
      } catch (err) {
        console.error(err);
        setError('No se pudieron cargar las transacciones.');
      } finally {
        setCargando(false);
      }
    };

    const fetchClientes = async () => {
      try {
        const resp = await fetch('http://localhost:4000/api/clientes');
        if (!resp.ok) {
          throw new Error('Error al cargar clientes');
        }
        const data = await resp.json();
        setClientes(data);
      } catch (err) {
        console.error('Error al cargar clientes para Finanzas:', err);
        // el select tendrá menos opciones si falla
      }
    };

    fetchTransacciones();
    fetchClientes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!monto || isNaN(Number(monto)) || Number(monto) <= 0) {
      setFormError('El monto debe ser un número mayor a 0.');
      return;
    }

    if (!fecha) {
      setFormError('La fecha es obligatoria.');
      return;
    }

    try {
      setGuardando(true);

      const respuesta = await fetch('http://localhost:4000/api/transacciones', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tipo,
          monto: Number(monto),
          fecha,
          categoria,
          descripcion,
          clienteId: clienteId || null,
        }),
      });

      if (!respuesta.ok) {
        throw new Error('Error al crear transacción');
      }

      const nueva = await respuesta.json();
      setTransacciones((prev) => [...prev, nueva]);

      setTipo('ingreso');
      setMonto('');
      setFecha('');
      setCategoria('');
      setDescripcion('');
      setClienteId('');
    } catch (err) {
      console.error(err);
      setFormError('No se pudo crear la transacción. Intenta nuevamente.');
    } finally {
      setGuardando(false);
    }
  };

  const transaccionesFiltradas = transacciones.filter((t) => {
    const fechaT = new Date(t.fecha);

    const coincideTipo =
      filtroTipo === 'todos' || t.tipo === filtroTipo;

    const coincideDesde =
      !filtroFechaDesde || fechaT >= new Date(filtroFechaDesde);

    const coincideHasta =
      !filtroFechaHasta || fechaT <= new Date(filtroFechaHasta);

    return coincideTipo && coincideDesde && coincideHasta;
  });

  const limpiarFiltros = () => {
    setFiltroTipo('todos');
    setFiltroFechaDesde('');
    setFiltroFechaHasta('');
  };

  const handleExportTransacciones = async () => {
    try {
      const resp = await fetch(
        'http://localhost:4000/api/transacciones/export'
      );
      if (!resp.ok) {
        throw new Error('Error al exportar transacciones');
      }

      const blob = await resp.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transacciones.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('No se pudo exportar las transacciones. Intenta nuevamente.');
    }
  };

  const dataMensual = MESES.map((nombreMes, indexMes) => {
    const ingresosMes = transaccionesFiltradas
      .filter((t) => {
        const fechaT = new Date(t.fecha);
        return fechaT.getMonth() === indexMes && t.tipo === 'ingreso';
      })
      .reduce((acc, t) => acc + t.monto, 0);

    const egresosMes = transaccionesFiltradas
      .filter((t) => {
        const fechaT = new Date(t.fecha);
        return fechaT.getMonth() === indexMes && t.tipo === 'egreso';
      })
      .reduce((acc, t) => acc + t.monto, 0);

    return {
      mes: nombreMes,
      ingresos: ingresosMes,
      egresos: egresosMes,
    };
  }).filter((item) => item.ingresos > 0 || item.egresos > 0);

  const totalIngresos = transaccionesFiltradas
    .filter((t) => t.tipo === 'ingreso')
    .reduce((acc, t) => acc + t.monto, 0);

  const totalEgresos = transaccionesFiltradas
    .filter((t) => t.tipo === 'egreso')
    .reduce((acc, t) => acc + t.monto, 0);

  const balance = totalIngresos - totalEgresos;

  const hayTransacciones = transacciones.length > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
          Finanzas
        </h2>
        <p className="text-sm text-slate-600">
          Reporte financiero basado en datos reales desde el backend (colección
          de transacciones en MongoDB). Filtra y asocia movimientos a clientes.
        </p>
      </div>

      {cargando && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
          Cargando datos financieros...
        </div>
      )}

      {error && !cargando && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 shadow-sm">
          {error}
        </div>
      )}

      {!cargando && !error && (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-slate-900">
                Nueva transacción
              </h3>
              <p className="text-xs text-slate-500">
                Organiza campos en una sola fila en desktop; en mobile se apilan
                con buen espaciado.
              </p>
            </div>

            {formError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {formError}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="grid gap-4 md:grid-cols-12"
            >
              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-600">
                  Tipo
                </label>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                >
                  <option value="ingreso">Ingreso</option>
                  <option value="egreso">Egreso</option>
                </select>
              </div>

              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-600">
                  Monto
                </label>
                <input
                  type="number"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  placeholder="Ej: 1500000"
                  min="0"
                />
              </div>

              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-600">
                  Fecha
                </label>
                <input
                  type="date"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-600">
                  Categoría
                </label>
                <input
                  type="text"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  placeholder="Ventas, Costos, etc."
                />
              </div>

              <div className="flex flex-col gap-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-600">
                  Cliente (opcional)
                </label>
                <select
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  value={clienteId}
                  onChange={(e) => setClienteId(e.target.value)}
                >
                  <option value="">Sin cliente asociado</option>
                  {clientes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2 md:col-span-4">
                <label className="text-xs font-semibold text-slate-600">
                  Descripción
                </label>
                <div className="flex flex-col gap-3 md:flex-row md:items-end">
                  <input
                    type="text"
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Detalle opcional"
                  />
                  <button
                    type="submit"
                    disabled={guardando}
                    className="inline-flex items-center justify-center rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {guardando ? 'Guardando...' : 'Agregar'}
                  </button>
                </div>
              </div>
            </form>
          </section>

          {hayTransacciones && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    Filtros del reporte
                  </h3>
                  <p className="text-xs text-slate-500">
                    Los KPIs y el gráfico respetan los filtros aplicados.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportTransacciones}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Exportar CSV
                  </button>
                  <button
                    type="button"
                    onClick={limpiarFiltros}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Limpiar filtros
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">
                    Tipo de transacción
                  </label>
                  <select
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                    value={filtroTipo}
                    onChange={(e) => setFiltroTipo(e.target.value)}
                  >
                    <option value="todos">Todos</option>
                    <option value="ingreso">Solo ingresos</option>
                    <option value="egreso">Solo egresos</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">
                    Desde
                  </label>
                  <input
                    type="date"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                    value={filtroFechaDesde}
                    onChange={(e) => setFiltroFechaDesde(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-slate-600">
                    Hasta
                  </label>
                  <input
                    type="date"
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                    value={filtroFechaHasta}
                    onChange={(e) => setFiltroFechaHasta(e.target.value)}
                  />
                </div>

                <div className="flex items-end">
                  <p className="text-[11px] text-slate-500">
                    Ajusta los filtros para acotar el gráfico y totales.
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total ingresos (filtrados)
              </p>
              <p className="mt-2 text-2xl font-semibold text-emerald-600">
                ${totalIngresos.toLocaleString('es-CL')}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total egresos (filtrados)
              </p>
              <p className="mt-2 text-2xl font-semibold text-rose-600">
                ${totalEgresos.toLocaleString('es-CL')}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Balance (filtrado)
              </p>
              <p
                className={
                  'mt-2 text-2xl font-semibold ' +
                  (balance >= 0 ? 'text-emerald-600' : 'text-rose-600')
                }
              >
                ${balance.toLocaleString('es-CL')}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Ingresos vs Egresos por mes
              </h3>
              <p className="text-xs text-slate-500">
                Gráfico con padding y contraste para lectura clara.
              </p>
            </div>

            {dataMensual.length === 0 ? (
              <p className="text-sm text-slate-600">
                No hay transacciones en el rango o filtros seleccionados.
              </p>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataMensual}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="mes" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: 10,
                        fontSize: 12,
                        color: '#0f172a',
                      }}
                      labelStyle={{ color: '#0f172a' }}
                    />
                    <Legend />
                    <Bar dataKey="ingresos" name="Ingresos" fill="#0ea5e9" />
                    <Bar dataKey="egresos" name="Egresos" fill="#f43f5e" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Finanzas;
