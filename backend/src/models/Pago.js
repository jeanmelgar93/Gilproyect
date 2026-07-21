const mongoose = require("mongoose");

const METODOS_PAGO = ["tarjeta", "transferencia", "efectivo"];
const ESTADOS_PAGO = ["Pendiente", "Completado", "Rechazado"];

const pagoSchema = new mongoose.Schema(
  {
    pedido: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pedido",
      required: true,
    },
    metodo: {
      type: String,
      enum: METODOS_PAGO,
      required: [true, "El método de pago es obligatorio"],
    },
    monto: {
      type: Number,
      required: true,
      min: 0,
    },
    estado: {
      type: String,
      enum: ESTADOS_PAGO,
      default: "Pendiente",
    },
  },
  { timestamps: true }
);

pagoSchema.statics.METODOS = METODOS_PAGO;
pagoSchema.statics.ESTADOS = ESTADOS_PAGO;

module.exports = mongoose.model("Pago", pagoSchema);
