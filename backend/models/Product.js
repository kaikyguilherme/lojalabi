import mongoose from 'mongoose';

export const CATEGORIES = ['Conjuntos', 'Sutiãs', 'Calcinhas', 'Pijamas'];
export const SIZES = ['P', 'M', 'G', 'GG'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Nome é obrigatório'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    category: { type: String, enum: { values: CATEGORIES, message: 'Categoria inválida' }, required: [true, 'Categoria é obrigatória'] },
    price: { type: Number, required: [true, 'Preço inválido'], min: [0, 'Preço inválido'], max: 100000 },
    sizes: {
      type: [{ type: String, enum: SIZES }],
      validate: { validator: (v) => v.length > 0, message: 'Informe ao menos um tamanho' },
    },
    imageUrl: { type: String, default: '' }, // vazio = foto pendente (não aparece na vitrine)
    imagePublicId: { type: String, default: '' },
    active: { type: Boolean, default: true },
    // Auditoria básica
    createdBy: { type: String, default: '' },
    updatedBy: { type: String, default: '' },
  },
  { timestamps: true } // createdAt / updatedAt
);

productSchema.index({ active: 1, category: 1, createdAt: -1 });

export default mongoose.model('Product', productSchema);