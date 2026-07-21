const mongoose = require("mongoose");

const resenaSchema = new mongoose.Schema(
  {
    producto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Producto",
      required: true,
    },
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
    },
    calificacion: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
    comentario: {
      type: String,
      required: [true, "El comentario es obligatorio"],
      trim: true,
    },
    fecha: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Un usuario solo puede reseñar una vez el mismo producto
resenaSchema.index({ producto: 1, usuario: 1 }, { unique: true });

module.exports = mongoose.model("Resena", resenaSchema);
