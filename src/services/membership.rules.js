// A membership is active when its end date is later than the current time.
// Used when booking (only active members can book) and when promoting from the waitlist (expired members are skipped).
export const isMembershipActive = (member) => Date.parse(member.membershipExpiresAt) > Date.now();
