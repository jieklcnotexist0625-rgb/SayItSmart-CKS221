// Single JSON error shape used by every route: { error: { code, message } }.
export function errorBody(code, message) {
  return { error: { code, message } };
}

export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function sendError(res, status, code, message) {
  return res.status(status).json(errorBody(code, message));
}
