import { ValidatorBase } from './validator.base.js';

// POST /classes/:classId/bookings  header Idempotency-Key, body { member_id }
export class ValidateCreateBooking extends ValidatorBase {
  constructor(idempotencyKey, body) {
    super();
    this.isNonEmptyString({ 'Idempotency-Key': idempotencyKey }, 'Idempotency-Key');
    this.isObject(body);
    this.isNonEmptyString(body, 'member_id');
  }
}
