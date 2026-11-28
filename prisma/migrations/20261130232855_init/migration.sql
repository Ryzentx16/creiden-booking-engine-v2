-- Added by hand: write-ahead logging. Much faster commits, and readers don't block the writer.
-- The setting is saved in the database file, so it only has to be set once.
PRAGMA journal_mode = WAL;

-- CreateTable
CREATE TABLE "members" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "membership_expires_at" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "classes" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL CHECK ("capacity" >= 1), -- added by hand
    "starts_at" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "bookings" (
    "seq" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "booking_id" TEXT NOT NULL,
    "class_id" TEXT NOT NULL,
    "member_id" TEXT NOT NULL,
    "status" TEXT NOT NULL CHECK ("status" IN ('booked', 'waitlisted', 'cancelled', 'skipped')), -- added by hand
    CONSTRAINT "bookings_class_id_fkey" FOREIGN KEY ("class_id") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bookings_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "idempotency_keys" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "response_body" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "bookings_booking_id_key" ON "bookings"("booking_id");

-- CreateIndex
CREATE INDEX "bookings_class_id_status_seq_idx" ON "bookings"("class_id", "status", "seq");

-- Added by hand (Prisma's schema language can't express a partial unique index).
-- Safety net: the database itself refuses a second active entry for the same member in the same class.
CREATE UNIQUE INDEX "one_active_entry_per_member" ON "bookings"("class_id", "member_id")
    WHERE "status" IN ('booked', 'waitlisted');
