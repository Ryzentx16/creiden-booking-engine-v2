// Thrown by the controller validators when the request itself is malformed.
// globalErrorFilter turns every ControllerError into 400 invalid_request.
export class ControllerError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    this.code = 'invalid_request';
  }
}

export class InvalidBodyError extends ControllerError {
  constructor() {
    super('Request body must be a JSON object');
  }
}

export class NonexistingError extends ControllerError {
  constructor(field) {
    super(`"${field}" is required`);
  }
}

export class TypeMismatchError extends ControllerError {
  constructor(field, type) {
    super(`"${field}" must be ${type}`);
  }
}

export class FieldEmptyError extends ControllerError {
  constructor(field) {
    super(`"${field}" must not be empty`);
  }
}

export class InvalidTimestampError extends ControllerError {
  constructor(field) {
    super(`"${field}" must be an ISO 8601 date-time`);
  }
}
