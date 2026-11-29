import { ValidatorBase } from './validator.base.js';

// POST /classes  { id, name, capacity, starts_at }
export class ValidateCreateClass extends ValidatorBase {
  constructor(body) {
    super();
    this.isObject(body);
    this.isNonEmptyString(body, 'id');
    this.isNonEmptyString(body, 'name');
    this.isPositiveInteger(body, 'capacity');
    this.isTimestamp(body, 'starts_at');
  }
}
