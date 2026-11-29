import { ValidatorBase } from './validator.base.js';

// POST /members  { id, name, membership_expires_at }
export class ValidateCreateMember extends ValidatorBase {
  constructor(body) {
    super();
    this.isObject(body);
    this.isNonEmptyString(body, 'id');
    this.isNonEmptyString(body, 'name');
    this.isTimestamp(body, 'membership_expires_at');
  }
}
