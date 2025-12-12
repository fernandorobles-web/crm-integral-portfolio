// server/routes/transacciones.js
const express = require('express');
const Transaccion = require('../models/Transaccion');

const router = express.Router();

// GET /api/transacciones - listar todas o filtrar por clienteId
router.get('/', async (req, res) => {
  try {
    const { clienteId } = req.query;

    const filtro = {};
    if (clienteId) {
      filtro.cliente = clienteId;
    }

    const transacciones = await Transaccion.find(filtro)
      .sort({ fecha: -1 })
      .populate('cliente', 'nombre email');

    res.json(transacciones);
  } catch (error) {
    console.error('❌ Error al obtener transacciones:', error);
    res.status(500).json({ message: 'Error al obtener transacciones' });
  }
});

// GET /api/transacciones/export - exportar CSV
router.get('/export', async (req, res) => {
  try {
    const transacciones = await Transaccion.find().sort({ fecha: -1 });

    const headers = [
      'tipo',
      'monto',
      'fecha',
      'categoria',
      'descripcion',
      'clienteId',
      'createdAt',
    ];

    const rows = transacciones.map((t) => [
      t.tipo ?? '',
      t.monto ?? '',
      t.fecha ? t.fecha.toISOString() : '',
      t.categoria ?? '',
      t.descripcion ?? '',
      t.cliente ? String(t.cliente) : '',
      t.createdAt ? t.createdAt.toISOString() : '',
    ]);

    let csv = headers.join(';') + '\n';
    csv += rows
      .map((row) =>
        row
          .map((value) => {
            const str = String(value ?? '');
            const safe = str.replace(/"/g, '""');
            return `"${safe}"`;
          })
          .join(';')
      )
      .join('\n');

    res.setHeader(
      'Content-Disposition',
      'attachment; filename=transacciones.csv'
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.send(csv);
  } catch (error) {
    console.error('❌ Error al exportar transacciones:', error);
    res.status(500).json({ message: 'Error al exportar transacciones' });
  }
});

// POST /api/transacciones - crear
router.post('/', async (req, res) => {
  try {
    const { tipo, monto, fecha, categoria, descripcion, clienteId } = req.body;

    if (!tipo || !monto || !fecha) {
      return res.status(400).json({
        message: 'Tipo, monto y fecha son obligatorios.',
      });
    }

    const nueva = new Transaccion({
      tipo,
      monto,
      fecha,
      categoria,
      descripcion,
      cliente: clienteId || undefined, // puede venir vacío
    });

    const guardada = await nueva.save();
    res.status(201).json(guardada);
  } catch (error) {
    console.error('❌ Error al crear transacción:', error);
    res.status(500).json({ message: 'Error al crear transacción' });
  }
});

module.exports = router;
