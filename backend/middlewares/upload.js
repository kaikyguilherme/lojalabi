import multer from 'multer';

const storage = multer.memoryStorage(); // nada é gravado em disco; vai direto ao Cloudinary
const bad = (msg) => Object.assign(new Error(msg), { status: 400 });

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export const uploadImage = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    IMAGE_TYPES.includes(file.mimetype) ? cb(null, true) : cb(bad('Envie uma imagem JPG, PNG ou WEBP.')),
});

const CSV_TYPES = ['text/csv', 'application/vnd.ms-excel', 'text/plain', 'application/csv'];

export const uploadCsv = multer({
  storage,
  limits: { fileSize: 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) =>
    CSV_TYPES.includes(file.mimetype) || file.originalname.toLowerCase().endsWith('.csv')
      ? cb(null, true)
      : cb(bad('Envie um arquivo .csv')),
});