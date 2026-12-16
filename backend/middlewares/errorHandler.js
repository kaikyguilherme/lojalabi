import multer from 'multer';

export const notFound = (req, res) => res.status(404).json({ message: 'Rota não encontrada' });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Arquivo muito grande.' : 'Erro no upload do arquivo.';
    return res.status(400).json({ message: msg });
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