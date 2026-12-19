// SayIt Smart — shared error helpers (M5). Owner: Lim Chin Jiek.
// Every route, the 404 handler and the central error handler answer with ONE shape:
//   { "error": { "code": "SOME_CODE", "message": "human readable sentence" } }
export function errorBody(code, message) {
  return { error: { code, message } };
}

export function sendError(res, status, code, message) {
  return res.status(status).json(errorBody(code, message));
}
