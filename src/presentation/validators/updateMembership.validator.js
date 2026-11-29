import { ValidatorBase } from './validator.base.js';

// PATCH /members/:id  { membership_expires_at }
export class ValidateUpdateMembership extends ValidatorBase {
  constructor(body) {
    super();
    this.isObject(body);
    this.isTimestamp(body, 'membership_expires_at');
  }
}
