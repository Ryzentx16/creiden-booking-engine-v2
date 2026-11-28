// Turns every error into the API's error shape: { "error": { "code", "message" } }.
// This is the only place that knows which HTTP status each kind of error gets.
import { ControllerError } from './errors/controller.error.js';
import { NotFoundError, ForbiddenError, ConflictError } from './errors/service.error.js';

const STATUS_BY_ERROR = [
  [ControllerError, 400],
  [ForbiddenError, 403],
  [NotFoundError, 404],
  [ConflictError, 409],
];

// eslint-disable-next-line no-unused-vars
export function globalErrorFilter(err, req, res, next) {
  const match = STATUS_BY_ERROR.find(([ErrorClass]) => err instanceof ErrorClass);
  if (match) {
    return res.status(match[1]).json({ error: { code: err.code, message: err.message } });
  }

  // Malformed JSON body, rejected by express.json()
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { code: 'invalid_request', message: 'Body is not valid JSON' } });
  }

  console.error(err);
  res.status(500).json({ error: { code: 'internal_error', message: 'Something went wrong' } });
}
