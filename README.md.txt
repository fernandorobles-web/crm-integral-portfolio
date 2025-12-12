# CRM Integral · Portafolio Full Stack (React + Node + MongoDB)

Aplicación **CRM Integral** construida como proyecto de portafolio profesional para mostrar habilidades **Full Stack JavaScript**:

- **Frontend:** React + Vite + Tailwind CSS + React Router
- **Backend:** Node.js + Express
- **Base de datos:** MongoDB (Mongoose)
- **Extras:** Recharts (gráficos), Leaflet (mapas), CSV export, QR/inventario (módulo en progreso)

El objetivo es simular un sistema de gestión empresarial real, con varios módulos integrados entre sí (clientes, finanzas y logística), ideal para defender en una entrevista técnica.

---

## 🚀 Módulos principales

### 1. Dashboard (Clientes)

Módulo principal para gestionar clientes.

- CRUD completo de clientes (crear, listar, editar, eliminar)
- Campos de cliente:
  - `nombre`, `email`, `telefono`, `empresa`
  - `estado`: **activo / prospecto / inactivo**
  - `direccion`
  - `lat`, `lng` (coordenadas para logística)
- Búsqueda por **nombre** o **email**
- Filtro por **estado** (activo/prospecto/inactivo)
- KPIs en la parte superior:
  - Total de clientes
  - Ingresos del mes actual (desde módulo Finanzas)
  - Nº de transacciones del mes actual
- Click en una fila → navega al **Detalle del cliente**
- Botón **Exportar clientes (CSV)**

### 2. Finanzas

Módulo para registrar y analizar movimientos financieros.

- Modelo de transacción:
  - `tipo`: ingreso / egreso
  - `monto`
  - `fecha`
  - `categoria`
  - `descripcion`
  - `cliente` (opcional, referencia al cliente)
- Formulario para crear transacciones:
  - Tipo (ingreso/egreso)
  - Monto
  - Fecha
  - Categoría
  - Descripción
  - Cliente asociado (opcional)
- Filtros:
  - Tipo: todos / solo ingresos / solo egresos
  - Rango de fechas: desde / hasta
- Gráfico de barras (Recharts):
  - **Ingresos vs Egresos por mes**
  - Basado en los filtros activos
- Resumen numérico:
  - Total de ingresos filtrados
  - Total de egresos filtrados
  - Balance filtrado
- Botón **Exportar transacciones (CSV)**

### 3. Logística

Módulo enfocado en la ubicación de clientes.

- Mapa interactivo (Leaflet + OpenStreetMap)
- Obtiene todos los clientes desde `/api/clientes`
- Muestra marcadores para los clientes que tienen `lat` y `lng` definidos
- Popup por cliente con:
  - Nombre
  - Empresa
  - Dirección
- Contador de:
  - Total de clientes
  - Clientes con coordenadas

Este módulo está conectado directamente con la información que se configura en el **Dashboard**.

### 4. Inventario (QR / cámara)

Módulo reservado para la gestión de inventario y lectura de **códigos QR** desde la cámara del dispositivo.

> Estado actual: estructura de módulo creada, pensado para:
>
> - Registrar productos (SKU, nombre, stock, ubicación, código QR)
> - Escanear QR con la cámara (web) y buscar el producto en MongoDB
> - Permitir ajustes rápidos de stock desde el escaneo

---

## 🧱 Arquitectura del proyecto

Estructura de carpetas:

```text
crm-integral-portfolio/
├─ README.md
└─ client/                  # Frontend (React + Vite + Tailwind)
   ├─ package.json
   ├─ index.html
   ├─ vite.config.js
   ├─ src/
   │  ├─ main.jsx          # Punto de entrada React + BrowserRouter
   │  ├─ App.jsx           # Layout principal + rutas
   │  └─ pages/
   │     ├─ Dashboard.jsx      # Módulo de clientes + KPIs
   │     ├─ Finanzas.jsx       # Módulo financiero (gráficos, filtros)
   │     ├─ Logistica.jsx      # Mapa Leaflet con clientes
   │     ├─ Inventario.jsx     # Módulo inventario/QR (en progreso)
   │     └─ ClienteDetalle.jsx # Detalle de cliente (mapa + historial)
   └─ server/               # Backend (Node + Express + MongoDB)
      ├─ package.json
      ├─ index.js           # Configuración de Express + conexión Mongo
      ├─ models/
      │  ├─ Cliente.js      # Modelo de cliente
      │  └─ Transaccion.js  # Modelo de transacción
      ├─ routes/
      │  ├─ clientes.js     # Rutas /api/clientes + export CSV
      │  └─ transacciones.js# Rutas /api/transacciones + export CSV
      └─ .env               # Variables de entorno (no se sube al repo)
