// Building blocks for the controller validators. Each one checks one field and throws a ControllerError
// (always 400 invalid_request) if it is wrong. Business rules are checked later, in the services.
import {
  InvalidBodyError,
  NonexistingError,
  TypeMismatchError,
  FieldEmptyError,
  InvalidTimestampError,
} from '../../shared/errors/controller.error.js';

// ISO 8601 date-times such as 2026-12-01T10:00:00Z or 2026-12-01T10:00:00.000+02:00.
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/;

export class ValidatorBase {
  isObject(data) {
    if (data === null || typeof data !== 'object' || Array.isArray(data)) {
      throw new InvalidBodyError();
    }
  }

  isExist(data, field) {
    if (data[field] === undefined || data[field] === null) {
      throw new NonexistingError(field);
    }
  }

  isString(data, field) {
    if (typeof data[field] !== 'string') {
      throw new TypeMismatchError(field, 'a string');
    }
  }

  isEmpty(data, field) {
    if (data[field].trim() === '') {
      throw new FieldEmptyError(field);
    }
  }

  isNonEmptyString(data, field) {
    this.isExist(data, field);
    this.isString(data, field);
    this.isEmpty(data, field);
  }

  isTimestamp(data, field) {
    this.isExist(data, field);
    const value = data[field];
    if (typeof value !== 'string' || !ISO_DATETIME.test(value) || Number.isNaN(Date.parse(value))) {
      throw new InvalidTimestampError(field);
    }
  }

  isPositiveInteger(data, field) {
    this.isExist(data, field);
    if (!Number.isInteger(data[field]) || data[field] < 1) {
      throw new TypeMismatchError(field, 'an integer of 1 or more');
    }
  }
}
