// src/pages/Logistica.jsx
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Icono personalizado tipo pin azul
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

function Logistica() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchClientes = async () => {
      try {
        setCargando(true);
        setError(null);
        const resp = await fetch('http://localhost:4000/api/clientes');
        if (!resp.ok) {
          throw new Error('Error al cargar clientes');
        }
        const data = await resp.json();
        setClientes(data);
      } catch (err) {
        console.error(err);
        setError('No se pudieron cargar los clientes para el mapa.');
      } finally {
        setCargando(false);
      }
    };

    fetchClientes();
  }, []);

  const clientesConCoordenadas = clientes.filter(
    (c) =>
      typeof c.lat === 'number' &&
      !Number.isNaN(c.lat) &&
      typeof c.lng === 'number' &&
      !Number.isNaN(c.lng)
  );

  const center = clientesConCoordenadas.length
    ? [clientesConCoordenadas[0].lat, clientesConCoordenadas[0].lng]
    : [-33.45, -70.66];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
          Logistica
        </h2>
        <p className="text-sm text-slate-600">
          Visualiza en un mapa la ubicacion de los clientes con coordenadas. El
          modulo se alimenta de los datos registrados en Dashboard (direccion,
          latitud y longitud).
        </p>
      </div>

      {cargando && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 shadow-sm">
          Cargando mapa de operaciones...
        </div>
      )}

      {error && !cargando && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700 shadow-sm">
          {error}
        </div>
      )}

      {!cargando && !error && (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Clientes totales
              </p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {clientes.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Con coordenadas
              </p>
              <p className="mt-2 text-2xl font-semibold text-sky-600">
                {clientesConCoordenadas.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cobertura
              </p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">
                {clientesConCoordenadas.length > 0 ? 'Activo' : 'Sin datos'}
              </p>
              <p className="text-xs text-slate-500">
                Basado en clientes con lat/lng registrados.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-slate-900">
                Mapa de operaciones
              </h3>
              <p className="text-xs text-slate-500">
                Cada marcador representa un cliente con coordenadas
                latitud/longitud. El mapa usa todo el ancho de la card con
                altura amplia.
              </p>
            </div>

            {clientesConCoordenadas.length === 0 ? (
              <p className="text-sm text-slate-600">
                Aun no hay clientes con coordenadas cargadas. Desde el Dashboard
                puedes editar un cliente y agregar su latitud y longitud para
                visualizarlo aqui.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                <div className="h-[380px] w-full">
                  <MapContainer
                    center={center}
                    zoom={6}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      attribution="&copy; OpenStreetMap contributors"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {clientesConCoordenadas.map((cliente) => (
                      <Marker
                        key={cliente._id}
                        position={[cliente.lat, cliente.lng]}
                        icon={customMarker}
                      >
                        <Popup>
                          <strong>{cliente.nombre}</strong>
                          <br />
                          {cliente.empresa && (
                            <>
                              {cliente.empresa}
                              <br />
                            </>
                          )}
                          {cliente.direccion || 'Sin direccion registrada.'}
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              </div>
            )}

            <p className="text-sm text-slate-600">
              En una version mas avanzada, este mapa podria integrar rutas,
              tiempos estimados y asignacion de visitas por zona.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

export default Logistica;
