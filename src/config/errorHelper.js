/**
 * Central error response helper.
 * In production, never leak internal error details to clients.
 */
const isDev = process.env.NODE_ENV !== 'production';

const sendError = (res, status, message, err = null) => {
  const body = { data: null, message };
  if (isDev && err) body.error = err.message;
  return res.status(status).json(body);
};

module.exports = { sendError };
