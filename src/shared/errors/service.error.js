// Thrown by the services when a business rule says no. Each error carries the API error code.
// globalErrorFilter picks the status from the base class: NotFound 404, Forbidden 403, Conflict 409.
// Throwing inside a transaction also rolls it back, which is how we get "all or nothing".
export class ServiceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
  }
}

export class NotFoundError extends ServiceError {}
export class ForbiddenError extends ServiceError {}
export class ConflictError extends ServiceError {}

// ---------- 404 ----------

export class MemberNotFoundError extends NotFoundError {
  constructor(id) {
    super('member_not_found', `Member ${id} does not exist`);
  }
}

export class ClassNotFoundError extends NotFoundError {
  constructor(id) {
    super('class_not_found', `Class ${id} does not exist`);
  }
}

export class BookingNotFoundError extends NotFoundError {
  constructor(id) {
    super('booking_not_found', `Booking ${id} does not exist`);
  }
}

// ---------- 403 ----------

export class MembershipInactiveError extends ForbiddenError {
  constructor() {
    super('membership_inactive', 'Membership has expired');
  }
}

// ---------- 409 ----------

export class MemberExistsError extends ConflictError {
  constructor(id) {
    super('member_exists', `Member ${id} already exists`);
  }
}

export class ClassExistsError extends ConflictError {
  constructor(id) {
    super('class_exists', `Class ${id} already exists`);
  }
}

export class AlreadyBookedError extends ConflictError {
  constructor() {
    super('already_booked', 'Member already has a booking or waitlist entry in this class');
  }
}

export class AlreadyCancelledError extends ConflictError {
  constructor() {
    super('already_cancelled', 'Booking is no longer active');
  }
}
