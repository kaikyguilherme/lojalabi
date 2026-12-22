import mongoose from 'mongoose';

export const CATEGORIES = [
  'Conjuntos', 'Body', 'Camisolas', 'Pijamas', 'Fantasias', 'Personalizados', 'Sexy Shop', 'Promoções', 'Sutiãs', 'Calcinhas',
];
export const MAX_EXTRA_IMAGES = 5; // além da foto principal (frente)
export const SIZES = ['P', 'M', 'G', 'GG', 'U', '46', '48', '50', '52', '54', '56']; // U = tamanho único

// Chave para comparar nomes sem depender de acento, maiúsculas ou espaços
export const makeNameKey = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

// Uma variante = uma cor + um tamanho + a quantidade em estoque
const variantSchema = new mongoose.Schema(
  {
    color: { type: String, required: [true, 'Informe a cor'], trim: true, maxlength: 40 },
    size: {
      type: String,
      enum: { values: SIZES, message: 'Tamanho inválido' },
      required: [true, 'Informe o tamanho'],
    },
    stock: {
      type: Number,
      required: true,
      min: [0, 'Quantidade inválida'],
      max: [9999, 'Quantidade inválida'],
      default: 0,
      validate: { validator: Number.isInteger, message: 'A quantidade deve ser um número inteiro' },
    },
  },
  { _id: false }
);

// Fotos adicionais (verso, detalhes...). A foto principal continua em imageUrl.
const extraImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Nome é obrigatório'], trim: true, maxlength: 120 },
    nameKey: { type: String, index: true }, // usado na importação para achar a peça pelo nome
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: 'Categoria inválida' },
      required: [true, 'Categoria é obrigatória'],
    },
    price: { type: Number, required: [true, 'Preço inválido'], min: [0, 'Preço inválido'], max: 100000 },
    variants: {
      type: [variantSchema],
      validate: [
        { validator: (v) => v.length > 0, message: 'Informe ao menos uma cor e tamanho' },
        {
          validator: (v) => new Set(v.map((x) => `${makeNameKey(x.color)}|${x.size}`)).size === v.length,
          message: 'Há cor e tamanho repetidos na mesma peça',
        },
      ],
    },
    imageUrl: { type: String, default: '' }, // foto principal (frente); vazio = foto pendente (não aparece na vitrine)
    imagePublicId: { type: String, default: '' },
    extraImages: {
      type: [extraImageSchema],
      default: [],
      validate: {
        validator: (v) => v.length <= MAX_EXTRA_IMAGES,
        message: `Máximo de ${MAX_EXTRA_IMAGES} fotos adicionais`,
      },
    },
    active: { type: Boolean, default: true },
    // Auditoria básica
    createdBy: { type: String, default: '' },
    updatedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

productSchema.pre('validate', function (next) {
  this.nameKey = makeNameKey(this.name);
  next();
});

productSchema.index({ active: 1, category: 1, createdAt: -1 });

export default mongoose.model('Product', productSchema);
