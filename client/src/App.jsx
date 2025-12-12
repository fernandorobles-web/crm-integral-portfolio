// src/App.jsx
import { NavLink, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Finanzas from './pages/Finanzas';
import Logistica from './pages/Logistica';
import Inventario from './pages/Inventario';
import ClienteDetalle from './pages/ClienteDetalle';

function App() {
  const navLinkBase =
    'w-full text-left rounded-lg px-3 py-2 text-sm font-semibold transition-colors border border-transparent';
  const navLinkInactive =
    'text-slate-700 hover:bg-slate-100';
  const navLinkActive =
    'bg-sky-600 text-white border-sky-400 shadow-sm';

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-6">
        <header className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              CRM Integral
            </h1>
            <p className="text-xs text-slate-500">
              Portafolio profesional • React • Node • MongoDB
            </p>
          </div>
          <span className="rounded-full bg-sky-600 px-3 py-1 text-[11px] font-semibold text-white">
            Demo Junior Dev
          </span>
        </header>

        <div className="grid gap-6 md:grid-cols-[230px,1fr]">
          <aside className="space-y-3">
            <nav className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex flex-col gap-2">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `${navLinkBase} ${
                      isActive ? navLinkActive : navLinkInactive
                    }`
                  }
                >
                  Dashboard
                </NavLink>

                <NavLink
                  to="/finanzas"
                  className={({ isActive }) =>
                    `${navLinkBase} ${
                      isActive ? navLinkActive : navLinkInactive
                    }`
                  }
                >
                  Finanzas
                </NavLink>

                <NavLink
                  to="/logistica"
                  className={({ isActive }) =>
                    `${navLinkBase} ${
                      isActive ? navLinkActive : navLinkInactive
                    }`
                  }
                >
                  Logistica
                </NavLink>

                <NavLink
                  to="/inventario"
                  className={({ isActive }) =>
                    `${navLinkBase} ${
                      isActive ? navLinkActive : navLinkInactive
                    }`
                  }
                >
                  Inventario
                </NavLink>
              </div>
            </nav>
          </aside>

          <main className="space-y-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/finanzas" element={<Finanzas />} />
              <Route path="/logistica" element={<Logistica />} />
              <Route path="/inventario" element={<Inventario />} />
              <Route path="/clientes/:id" element={<ClienteDetalle />} />
            </Routes>

            <footer className="mt-8 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4 text-[11px] text-slate-500">
              <span>CRM Integral • Proyecto Portafolio</span>
              <span>Desarrollador Junior • Full Stack JS</span>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
