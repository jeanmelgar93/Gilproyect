const mongoose = require("mongoose");

const ESTADOS_PEDIDO = ["Pendiente", "Pagado", "Enviado", "Entregado", "Cancelado"];

const itemPedidoSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Producto",
      required: true,
    },
    nombre: {
      type: String, // snapshot del nombre al momento de la compra
      required: true,
    },
    cantidad: {
      type: Number,
      required: true,
      min: 1,
    },
    precio: {
      type: Number, // snapshot del precio unitario al momento de la compra
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const pedidoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
    },
    productos: {
      type: [itemPedidoSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "El pedido debe contener al menos un producto",
      },
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    estado: {
      type: String,
      enum: ESTADOS_PEDIDO,
      default: "Pendiente",
    },
  },
  { timestamps: true }
);

pedidoSchema.statics.ESTADOS = ESTADOS_PEDIDO;

module.exports = mongoose.model("Pedido", pedidoSchema);
