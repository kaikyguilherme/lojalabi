import multer from 'multer';

export const notFound = (req, res) => res.status(404).json({ message: 'Rota não encontrada' });

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: 'Arquivo muito grande (máximo de 10 MB por foto).',
  LIMIT_UNEXPECTED_FILE: 'Muitas fotos: máximo de 1 principal e 5 adicionais.',
  LIMIT_FILE_COUNT: 'Muitas fotos: máximo de 1 principal e 5 adicionais.',
};

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: MULTER_MESSAGES[err.code] || 'Erro no upload do arquivo.' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join('; ') });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err); // detalhes só no log do servidor
  res.status(500).json({ message: 'Erro interno do servidor' });
}
