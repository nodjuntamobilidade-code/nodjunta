import {
  ErrorRequestHandler
} from 'express';

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  next
) => {
  console.error('Erro interno do servidor:', error);

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(500).json({
    success: false,
    message: 'Ocorreu um erro interno no servidor.'
  });
};
