// server/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const clientesRoutes = require('./routes/clientes');
const transaccionesRoutes = require('./routes/transacciones');

// Crear la app de Express
const app = express();

// Leer el puerto desde las variables de entorno o usar 4000 por defecto
const PORT = process.env.PORT || 4000;

// Middlewares básicos
app.use(cors());            // Permite peticiones desde el frontend (otro puerto)
app.use(express.json());    // Permite leer JSON en el body de las requests

// Ruta de prueba (health check)
app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'API CRM funcionando 🚀',
  });
});

app.use('/api/clientes', clientesRoutes);  // Rutas de clientes
app.use('/api/transacciones', transaccionesRoutes);  // Rutas de transacciones (finanzas)

connectDB();
// Levantar el servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor API escuchando en http://localhost:${PORT}`);
});
