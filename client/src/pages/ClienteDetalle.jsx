// src/pages/ClienteDetalle.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const customMarker = L.divIcon({
  className: '',
  html: `
    <div style="
      background: #0ea5e9;
      border-radius: 999px;
      width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 0 2px rgba(15,23,42,0.2);
    ">
      <div style="
        background: white;
        border-radius: 999px;
        width: 8px;
        height: 8px;
      "></div>
    </div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function ClienteDetalle() {
  const { id } = useParams();

  const [cliente, setCliente] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const [transacciones, setTransacciones] = useState([]);
  const [cargandoTransacciones, setCargandoTransacciones] = useState(true);
  const [errorTransacciones, setErrorTransacciones] = useState(null);

  useEffect(() => {
    const fetchCliente = async () => {
      try {
        setCargando(true);
        setError(null);
        const resp = await fetch(`http://localhost:4000/api/clientes/${id}`);
        if (!resp.ok) {
          throw new Error('Error al cargar el cliente');
        }
        const data = await resp.json();
        setCliente(data);
      } catch (err) {
        console.error(err);
        setError('No se pudo cargar la informacion del cliente.');
      } finally {
        setCargando(false);
      }
    };

    const fetchTransacciones = async () => {
      try {
        setCargandoTransacciones(true);
        setErrorTransacciones(null);
        const resp = await fetch(
          `http://localhost:4000/api/transacciones?clienteId=${id}`
        );
        if (!resp.ok) {
          throw new Error('Error al cargar transacciones del cliente');
        }
        const data = await resp.json();
        setTransacciones(data);
      } catch (err) {
        console.error(err);
        setErrorTransacciones(
          'No se pudo cargar el historial financiero del cliente.'
        );
      } finally {
        setCargandoTransacciones(false);
      }
    };

    fetchCliente();
    fetchTransacciones();
  }, [id]);

  if (cargando) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
        Cargando detalle de cliente...
      </div>
    );
  }

  if (error || !cliente) {
    return (
      <div className="space-y-3">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 shadow-sm">
          {error || 'Cliente no encontrado.'}
        </div>
        <Link
          to="/"
          className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          ← Volver al Dashboard
        </Link>
      </div>
    );
  }

  const tieneCoordenadas =
    typeof cliente.lat === 'number' && typeof cliente.lng === 'number';

  const center = tieneCoordenadas
    ? [cliente.lat, cliente.lng]
    : [-33.45, -70.66];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
            Detalle de Cliente
          </h2>
          <p className="text-sm text-slate-600">
            Informacion completa del cliente, su ubicacion y su historial
            financiero asociado.
          </p>
        </div>
        <Link
          to="/"
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          ← Volver al Dashboard
        </Link>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            Datos del cliente
          </h3>
          <p className="text-xs text-slate-500">
            Grid alineada para la ficha principal.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Nombre
            </p>
            <p className="text-sm font-semibold text-slate-900">
              {cliente.nombre}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Email
            </p>
            <p className="text-sm text-slate-800">{cliente.email}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Telefono
            </p>
            <p className="text-sm text-slate-800">
              {cliente.telefono || '—'}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Empresa
            </p>
            <p className="text-sm text-slate-800">
              {cliente.empresa || '—'}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Estado
            </p>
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
          <div className="space-y-1 md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Direccion
            </p>
            <p className="text-sm text-slate-800">
              {cliente.direccion || 'Sin direccion registrada.'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            Ubicacion para logistica
          </h3>
          <p className="text-xs text-slate-500">
            Mapa de ubicacion con altura comoda y padding interno.
          </p>
        </div>

        {!tieneCoordenadas ? (
          <p className="text-sm text-slate-600">
            Este cliente aun no tiene coordenadas configuradas. Agrega latitud y
            longitud desde el Dashboard para verlo en el mapa.
          </p>
        ) : (
          <>
            <p className="text-xs text-slate-500">
              Coordenadas: {cliente.lat.toFixed(6)}, {cliente.lng.toFixed(6)}
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
              <div className="h-[320px] w-full">
                <MapContainer
                  center={center}
                  zoom={14}
                  style={{ height: '100%', width: '100%' }}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker position={center} icon={customMarker}>
                    <Popup>
                      {cliente.nombre}
                      <br />
                      {cliente.direccion || 'Sin direccion.'}
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          </>
        )}

        <p className="text-sm text-slate-600">
          En una version extendida, esta ubicacion podria integrarse con
          planificacion de rutas y asignacion de visitas.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            Historial financiero del cliente
          </h3>
          <p className="text-xs text-slate-500">
            Tabla legible sobre fondo blanco con columnas alineadas.
          </p>
        </div>

        {cargandoTransacciones ? (
          <p className="text-sm text-slate-600">Cargando transacciones...</p>
        ) : errorTransacciones ? (
          <p className="text-sm text-rose-700">{errorTransacciones}</p>
        ) : transacciones.length === 0 ? (
          <p className="text-sm text-slate-600">
            Este cliente no tiene transacciones asociadas aun.
          </p>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-12 items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span className="col-span-4 sm:col-span-3">Fecha</span>
              <span className="col-span-3 text-right sm:col-span-2">
                Tipo
              </span>
              <span className="hidden col-span-3 sm:block sm:col-span-4 text-center">
                Categoria
              </span>
              <span className="col-span-5 text-right sm:col-span-3">
                Monto
              </span>
            </div>

            {transacciones.map((t) => {
              const fecha = new Date(t.fecha);
              const fechaStr = fecha.toLocaleDateString('es-CL');

              return (
                <div
                  key={t._id}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-3 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                >
                  <span className="col-span-4 text-xs text-slate-800 sm:col-span-3">
                    {fechaStr}
                  </span>

                  <span
                    className={
                      'col-span-3 text-right text-[11px] font-semibold sm:col-span-2 ' +
                      (t.tipo === 'ingreso'
                        ? 'text-emerald-600'
                        : 'text-rose-600')
                    }
                  >
                    {t.tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}
                  </span>

                  <span className="hidden text-center text-xs text-slate-700 sm:col-span-4 sm:block">
                    {t.categoria || '—'}
                  </span>

                  <span className="col-span-5 text-right text-xs font-semibold text-slate-900 sm:col-span-3">
                    ${t.monto.toLocaleString('es-CL')}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-sm text-slate-600">
          Estas transacciones se crean desde el modulo de Finanzas,
          seleccionando al cliente en el formulario.
        </p>
      </section>
    </div>
  );
}

export default ClienteDetalle;
