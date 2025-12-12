// server/models/Transaccion.js
const mongoose = require('mongoose');

const transaccionSchema = new mongoose.Schema(
  {
    tipo: {
      type: String,
      enum: ['ingreso', 'egreso'],
      required: true,
    },
    monto: {
      type: Number,
      required: true,
    },
    fecha: {
      type: Date,
      required: true,
    },
    categoria: {
      type: String,
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
    },
    // 🆕 Cliente asociado (opcional)
    cliente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Cliente',
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

const Transaccion = mongoose.model('Transaccion', transaccionSchema);

module.exports = Transaccion;
