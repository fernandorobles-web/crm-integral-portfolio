// src/pages/Dashboard.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();

  // Lista de clientes
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Transacciones (para métricas del mes actual)
  const [transacciones, setTransacciones] = useState([]);

  // Formulario (crear / editar)
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [estadoCliente, setEstadoCliente] = useState('activo');
  const [direccion, setDireccion] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState(null);

  // Cliente en modo edición (null = creando)
  const [clienteEditando, setClienteEditando] = useState(null);

  // Filtros
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  // Cargar clientes y transacciones al montar
  useEffect(() => {
    const fetchClientes = async () => {
      try {
        setCargando(true);
        setError(null);

        const respuesta = await fetch('http://localhost:4000/api/clientes');
        if (!respuesta.ok) {
          throw new Error('Error al cargar clientes');
        }

        const data = await respuesta.json();
        setClientes(data);
      } catch (err) {
        console.error(err);
        setError('No se pudo cargar la lista de clientes.');
      } finally {
        setCargando(false);
      }
    };

    const fetchTransacciones = async () => {
      try {
        const resp = await fetch('http://localhost:4000/api/transacciones');
        if (!resp.ok) {
          throw new Error('Error al cargar transacciones');
        }
        const data = await resp.json();
        setTransacciones(data);
      } catch (err) {
        console.error('Error al cargar transacciones para métricas:', err);
        // Métricas quedarán en 0 si falla
      }
    };

    fetchClientes();
    fetchTransacciones();
  }, []);

  // Rellenar formulario para editar
  const handleEditarClick = (cliente) => {
    setClienteEditando(cliente);
    setNombre(cliente.nombre || '');
    setEmail(cliente.email || '');
    setTelefono(cliente.telefono || '');
    setEmpresa(cliente.empresa || '');
    setEstadoCliente(cliente.estado || 'activo');
    setDireccion(cliente.direccion || '');

    setLat(
      cliente.lat !== undefined && cliente.lat !== null
        ? String(cliente.lat)
        : ''
    );
    setLng(
      cliente.lng !== undefined && cliente.lng !== null
        ? String(cliente.lng)
        : ''
    );

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelarEdicion = () => {
    setClienteEditando(null);
    setNombre('');
    setEmail('');
    setTelefono('');
    setEmpresa('');
    setEstadoCliente('activo');
    setDireccion('');
    setLat('');
    setLng('');
    setFormError(null);
  };

  const handleExportClientes = async () => {
    try {
      const resp = await fetch('http://localhost:4000/api/clientes/export');
      if (!resp.ok) {
        throw new Error('Error al exportar clientes');
      }

      const blob = await resp.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'clientes.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('No se pudo exportar los clientes. Intenta nuevamente.');
    }
  };

  // Eliminar cliente
  const handleEliminarClick = async (id) => {
    const confirmar = window.confirm(
      '¿Seguro que quieres eliminar este cliente? Esta acción no se puede deshacer.'
    );
    if (!confirmar) return;

    try {
      const respuesta = await fetch(
        `http://localhost:4000/api/clientes/${id}`,
        {
          method: 'DELETE',
        }
      );

      if (!respuesta.ok) {
        throw new Error('Error al eliminar cliente');
      }

      setClientes((prev) => prev.filter((c) => c._id !== id));

      if (clienteEditando && clienteEditando._id === id) {
        handleCancelarEdicion();
      }
    } catch (err) {
      console.error(err);
      alert('No se pudo eliminar el cliente. Intenta nuevamente.');
    }
  };

  // Crear / actualizar cliente
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!nombre.trim() || !email.trim()) {
      setFormError('Nombre y email son obligatorios.');
      return;
    }

    const payload = {
      nombre,
      email,
      telefono,
      empresa,
      estado: estadoCliente,
      direccion,
      lat,
      lng,
    };

    try {
      setGuardando(true);

      const url = clienteEditando
        ? `http://localhost:4000/api/clientes/${clienteEditando._id}`
        : 'http://localhost:4000/api/clientes';

      const method = clienteEditando ? 'PUT' : 'POST';

      const respuesta = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!respuesta.ok) {
        throw new Error(
          clienteEditando
            ? 'Error al actualizar cliente'
            : 'Error al crear cliente'
        );
      }

      const clienteRespuesta = await respuesta.json();

      if (clienteEditando) {
        setClientes((prev) =>
          prev.map((c) =>
            c._id === clienteRespuesta._id ? clienteRespuesta : c
          )
        );
      } else {
        setClientes((prev) => [clienteRespuesta, ...prev]);
      }

      handleCancelarEdicion();
    } catch (err) {
      console.error(err);
      setFormError(
        clienteEditando
          ? 'No se pudo actualizar el cliente. Intenta nuevamente.'
          : 'No se pudo crear el cliente. Intenta nuevamente.'
      );
    } finally {
      setGuardando(false);
    }
  };

  // Filtros (texto + estado)
  const clientesFiltrados = clientes.filter((cliente) => {
    const texto = filtroTexto.toLowerCase().trim();

    const coincideTexto =
      !texto ||
      (cliente.nombre || '').toLowerCase().includes(texto) ||
      (cliente.email || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'todos' || cliente.estado === filtroEstado;

    return coincideTexto && coincideEstado;
  });

  const hayClientes = clientes.length > 0;

  // MÉTRICAS DEL DASHBOARD
  const totalClientes = clientes.length;
  const totalActivos = clientes.filter((c) => c.estado === 'activo').length;
  const totalProspectos = clientes.filter((c) => c.estado === 'prospecto').length;

  const ahora = new Date();
  const mesActual = ahora.getMonth(); // 0-11
  const anioActual = ahora.getFullYear();

  const transaccionesMesActual = transacciones.filter((t) => {
    const fecha = new Date(t.fecha);
    return (
      fecha.getMonth() === mesActual && fecha.getFullYear() === anioActual
    );
  });

  const ingresosMesActual = transaccionesMesActual
    .filter((t) => t.tipo === 'ingreso')
    .reduce((acc, t) => acc + t.monto, 0);

  const totalTransaccionesMesActual = transaccionesMesActual.length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
          Dashboard de Clientes
        </h2>
        <p className="text-sm text-slate-600">
          Resumen de clientes registrados en el CRM. Los datos vienen desde la
          API Node + Express + MongoDB.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Clientes totales
          </p>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {totalClientes}
          </p>
          <p className="text-xs text-slate-500">
            Registros activos en la base de datos.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ingresos mes actual
          </p>
          <p className="mt-2 text-2xl font-semibold text-emerald-600">
            ${ingresosMesActual.toLocaleString('es-CL')}
          </p>
          <p className="text-xs text-slate-500">
            Total de ingresos registrados este mes.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Movimientos del mes
          </p>
          <p className="mt-2 text-2xl font-semibold text-sky-600">
            {totalTransaccionesMesActual}
          </p>
          <p className="text-xs text-slate-500">
            Transacciones (ingresos/egresos) del mes en curso.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {clienteEditando ? 'Editar cliente' : 'Nuevo cliente'}
            </h3>
            <p className="text-xs text-slate-500">
              Captura y administra información clave de clientes.
            </p>
          </div>
          {clienteEditando && (
            <button
              type="button"
              onClick={handleCancelarEdicion}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancelar edición
            </button>
          )}
        </div>

        {formError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Nombre *
            </label>
            <input
              type="text"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Juan Perez"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Email *
            </label>
            <input
              type="email"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@empresa.com"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Teléfono
            </label>
            <input
              type="text"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="+56 9 ..."
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Empresa
            </label>
            <input
              type="text"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Nombre de la empresa"
            />
          </div>

          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-xs font-semibold text-slate-600">
              Dirección
            </label>
            <input
              type="text"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Ej: Av. Siempre Viva 123, Santiago"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Latitud (opcional)
            </label>
            <input
              type="number"
              step="0.000001"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="-33.45"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Longitud (opcional)
            </label>
            <input
              type="number"
              step="0.000001"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="-70.66"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-600">
              Estado
            </label>
            <select
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              value={estadoCliente}
              onChange={(e) => setEstadoCliente(e.target.value)}
            >
              <option value="activo">Activo</option>
              <option value="prospecto">Prospecto</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>

          <div className="flex items-end md:justify-end md:col-span-2">
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex w-full items-center justify-center rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:cursor-not-allowed disabled:opacity-70 md:w-auto"
            >
              {guardando
                ? clienteEditando
                  ? 'Actualizando...'
                  : 'Guardando...'
                : clienteEditando
                ? 'Actualizar cliente'
                : 'Guardar cliente'}
            </button>
          </div>
        </form>
      </section>

      {cargando && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
          Cargando clientes...
        </div>
      )}

      {error && !cargando && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 shadow-sm">
          {error}
        </div>
      )}

      {!cargando && !error && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Lista de clientes
              </h3>
              <p className="text-xs text-slate-500">
                Filtra y navega a los perfiles individuales.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportClientes}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Exportar clientes (CSV)
            </button>
          </div>

          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="flex-1">
              <input
                type="text"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                placeholder="Buscar por nombre o email..."
                value={filtroTexto}
                onChange={(e) => setFiltroTexto(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 md:w-56">
              <span className="text-xs font-semibold text-slate-600">
                Estado:
              </span>
              <select
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="todos">Todos</option>
                <option value="activo">Activo</option>
                <option value="prospecto">Prospecto</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>

          {!hayClientes ? (
            <p className="text-sm text-slate-600">
              No hay clientes registrados todavía.
            </p>
          ) : clientesFiltrados.length === 0 ? (
            <p className="text-sm text-slate-600">
              No hay clientes que coincidan con la búsqueda o filtros.
            </p>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <span className="col-span-5 sm:col-span-4">Nombre</span>
                <span className="hidden col-span-4 sm:block">Email</span>
                <span className="col-span-3 text-right sm:col-span-2">
                  Estado
                </span>
                <span className="col-span-4 text-right sm:col-span-2">
                  Acciones
                </span>
              </div>

              {clientesFiltrados.map((cliente) => (
                <div
                  key={cliente._id}
                  onClick={() => navigate(`/clientes/${cliente._id}`)}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:-translate-y-[1px] hover:shadow-md"
                >
                  <div className="col-span-6 sm:col-span-4">
                    <p className="font-medium text-slate-900">
                      {cliente.nombre}
                    </p>
                    <p className="text-[11px] text-slate-500 sm:hidden">
                      {cliente.email}
                    </p>
                  </div>

                  <p className="hidden col-span-4 text-xs text-slate-600 sm:block">
                    {cliente.email}
                  </p>

                  <div className="col-span-3 flex justify-end sm:col-span-2">
                    <span
                      className={
                        'inline-flex rounded-full px-3 py-1 text-[11px] font-semibold capitalize ' +
                        (cliente.estado === 'activo'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : cliente.estado === 'prospecto'
                          ? 'bg-amber-50 text-amber-700 border border-amber-100'
                          : 'bg-slate-100 text-slate-700 border border-slate-200')
                      }
                    >
                      {cliente.estado}
                    </span>
                  </div>

                  <div className="col-span-3 flex items-center justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditarClick(cliente);
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEliminarClick(cliente._id);
                      }}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-50"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default Dashboard;
