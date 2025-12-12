// src/pages/Inventario.jsx
import { useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';

function Inventario() {
  const [ultimoCodigo, setUltimoCodigo] = useState('');
  const [errorScanner, setErrorScanner] = useState(null);
  const [pausado, setPausado] = useState(false);

  const manejarScan = (resultado) => {
    // resultado puede ser un string o un array de codigos, segun el navegador
    if (!resultado) return;

    let valor = '';

    if (Array.isArray(resultado) && resultado.length > 0) {
      const code = resultado[0];
      valor = code?.rawValue || '';
    } else if (typeof resultado === 'string') {
      valor = resultado;
    } else if (resultado.rawValue) {
      valor = resultado.rawValue;
    }

    if (!valor) return;

    setUltimoCodigo(valor);
    setPausado(true); // pausamos despues de un escaneo exitoso
  };

  const manejarError = (err) => {
    console.error(err);
    setErrorScanner('Hubo un problema con la camara o el lector de QR.');
  };

  const reanudarEscaneo = () => {
    setErrorScanner(null);
    setUltimoCodigo('');
    setPausado(false);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          Inventario
        </h2>
        <p className="text-sm text-slate-600">
          Escaner de codigos QR usando la camara del dispositivo. Ideal para
          registrar productos en inventario de forma rapida.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Lector QR</h3>
            <p className="text-xs text-slate-500">
              Usa la camara para capturar codigos de productos en segundos.
            </p>
          </div>
          <button
            type="button"
            onClick={reanudarEscaneo}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {pausado ? 'Escanear otro codigo' : 'Reiniciar escaner'}
          </button>
        </div>

        {errorScanner && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {errorScanner}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-black/80">
              <Scanner
                onScan={manejarScan}
                onError={manejarError}
                paused={pausado}
                components={{
                  torch: true, // boton de linterna si el dispositivo lo soporta
                  zoom: true,
                  finder: true, // marco de referencia
                }}
                constraints={{
                  facingMode: 'environment', // intenta usar la camara trasera en moviles
                }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Ultimo codigo detectado
              </p>
              {ultimoCodigo ? (
                <p className="break-all text-xl font-semibold text-slate-900">
                  {ultimoCodigo}
                </p>
              ) : (
                <p className="text-sm text-slate-600">
                  Aun no se ha escaneado ningun codigo. Apunta la camara hacia un
                  QR de producto.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-sm">
              {pausado && ultimoCodigo && (
                <p className="mb-2 font-semibold text-slate-900">
                  Escaneo pausado
                </p>
              )}
              <p className="text-sm text-slate-600">
                Los estados de escaneo, errores de camara y reintentos se
                muestran aqui para mantener visibilidad sobre el flujo de
                captura.
              </p>
            </div>
          </div>
        </div>

        <p className="text-sm text-slate-600">
          En una version completa, este codigo podria buscar el producto en la
          base de datos (MongoDB) y mostrar stock, ubicacion en bodega y
          acciones rapidas para actualizar el inventario.
        </p>
      </section>
    </div>
  );
}

export default Inventario;
