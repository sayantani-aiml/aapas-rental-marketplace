function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Malformed JSON request body from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // Prisma record not found
  if (err && err.code === 'P2025') {
    return res.status(404).json({ error: 'Record not found' });
  }

  // Prisma unique constraint violation
  if (err && err.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : '';
    const message = target
      ? `A record with this ${target} already exists`
      : 'Resource already exists';
    return res.status(409).json({ error: message });
  }

  const statusCode =
    Number.isInteger(err?.statusCode) && err.statusCode >= 400 && err.statusCode < 600
      ? err.statusCode
      : Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
        ? err.status
        : 500;

  if (statusCode >= 500) {
    console.error('Unhandled error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }

  return res.status(statusCode).json({
    error: err.message || 'Request failed',
  });
}

module.exports = errorHandler;
