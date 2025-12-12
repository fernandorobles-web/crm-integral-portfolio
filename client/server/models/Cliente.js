// server/models/Cliente.js
const mongoose = require('mongoose');

const clienteSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    telefono: {
      type: String,
      trim: true,
    },
    empresa: {
      type: String,
      trim: true,
    },
    estado: {
      type: String,
      enum: ['activo', 'prospecto', 'inactivo'],
      default: 'activo',
    },
    // 🆕 Campos para logística
    direccion: {
      type: String,
      trim: true,
    },
    lat: {
      type: Number, // latitud opcional
    },
    lng: {
      type: Number, // longitud opcional
    },
  },
  {
    timestamps: true, // createdAt, updatedAt
  }
);

const Cliente = mongoose.model('Cliente', clienteSchema);

module.exports = Cliente;
