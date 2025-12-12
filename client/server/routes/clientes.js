// server/routes/clientes.js
const express = require('express');
const Cliente = require('../models/Cliente');

const router = express.Router();

// GET /api/clientes - listar todos los clientes
router.get('/', async (req, res) => {
  try {
    const clientes = await Cliente.find().sort({ createdAt: -1 });
    res.json(clientes);
  } catch (error) {
    console.error('❌ Error al obtener clientes:', error);
    res.status(500).json({ message: 'Error al obtener clientes' });
  }
});

// GET /api/clientes/export - exportar clientes como CSV
router.get('/export', async (req, res) => {
  try {
    const clientes = await Cliente.find().sort({ createdAt: -1 });

    const headers = [
      'nombre',
      'email',
      'telefono',
      'empresa',
      'estado',
      'direccion',
      'lat',
      'lng',
      'createdAt',
    ];

    const rows = clientes.map((c) => [
      c.nombre ?? '',
      c.email ?? '',
      c.telefono ?? '',
      c.empresa ?? '',
      c.estado ?? '',
      c.direccion ?? '',
      c.lat ?? '',
      c.lng ?? '',
      c.createdAt ? c.createdAt.toISOString() : '',
    ]);

    let csv = headers.join(';') + '\n';
    csv += rows
      .map((row) =>
        row
          .map((value) => {
            const str = String(value ?? '');
            const safe = str.replace(/"/g, '""'); // escapar comillas
            return `"${safe}"`;
          })
          .join(';')
      )
      .join('\n');

    res.setHeader(
      'Content-Disposition',
      'attachment; filename=clientes.csv'
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.send(csv);
  } catch (error) {
    console.error('❌ Error al exportar clientes:', error);
    res.status(500).json({ message: 'Error al exportar clientes' });
  }
});

// GET /api/clientes/:id - obtener un cliente por id
router.get('/:id', async (req, res) => {
  try {
    const cliente = await Cliente.findById(req.params.id);
    if (!cliente) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }
    res.json(cliente);
  } catch (error) {
    console.error('❌ Error al obtener cliente:', error);
    res.status(500).json({ message: 'Error al obtener cliente' });
  }
});

// POST /api/clientes - crear cliente
router.post('/', async (req, res) => {
  try {
    const {
      nombre,
      email,
      telefono,
      empresa,
      estado,
      direccion,
      lat,
      lng,
    } = req.body;

    if (!nombre || !email) {
      return res.status(400).json({
        message: 'Nombre y email son obligatorios.',
      });
    }

    const nuevoCliente = new Cliente({
      nombre,
      email,
      telefono,
      empresa,
      estado,
      direccion,
      lat:
        lat !== undefined && lat !== null && lat !== ''
          ? Number(lat)
          : undefined,
      lng:
        lng !== undefined && lng !== null && lng !== ''
          ? Number(lng)
          : undefined,
    });

    const guardado = await nuevoCliente.save();
    res.status(201).json(guardado);
  } catch (error) {
    console.error('❌ Error al crear cliente:', error);
    res.status(500).json({ message: 'Error al crear cliente' });
  }
});

// PUT /api/clientes/:id - actualizar cliente
router.put('/:id', async (req, res) => {
  try {
    const {
      nombre,
      email,
      telefono,
      empresa,
      estado,
      direccion,
      lat,
      lng,
    } = req.body;

    const cliente = await Cliente.findById(req.params.id);
    if (!cliente) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    if (nombre !== undefined) cliente.nombre = nombre;
    if (email !== undefined) cliente.email = email;
    if (telefono !== undefined) cliente.telefono = telefono;
    if (empresa !== undefined) cliente.empresa = empresa;
    if (estado !== undefined) cliente.estado = estado;
    if (direccion !== undefined) cliente.direccion = direccion;

    if (lat !== undefined) {
      cliente.lat = lat === null || lat === '' ? undefined : Number(lat);
    }
    if (lng !== undefined) {
      cliente.lng = lng === null || lng === '' ? undefined : Number(lng);
    }

    const actualizado = await cliente.save();
    res.json(actualizado);
  } catch (error) {
    console.error('❌ Error al actualizar cliente:', error);
    res.status(500).json({ message: 'Error al actualizar cliente' });
  }
});

// DELETE /api/clientes/:id - eliminar cliente
router.delete('/:id', async (req, res) => {
  try {
    const cliente = await Cliente.findByIdAndDelete(req.params.id);
    if (!cliente) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }
    res.json({ message: 'Cliente eliminado' });
  } catch (error) {
    console.error('❌ Error al eliminar cliente:', error);
    res.status(500).json({ message: 'Error al eliminar cliente' });
  }
});

module.exports = router;
