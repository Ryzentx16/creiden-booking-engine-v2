# PulseGym — The Booking Engine

**Creiden Tech Challenge | Computer Science Track**

**Technology Stack:** JavaScript · Node.js 22 · Express 5 · Prisma 6.19.3 · SQLite · Docker

## 1. Software Architecture & Design Philosophy

I approached this challenge with three primary objectives: correctness, maintainability, and simplicity. My architectural decisions were guided by Separation of Concerns, SOLID principles, DRY, and KISS, applying abstraction where it provides tangible value rather than introducing unnecessary complexity.

The application follows a three-layer architecture:

- **Presentation Layer:** Routes, controllers, and validators are separated intentionally. Route definitions provide a clear overview of the API without exposing implementation details, while controllers remain lightweight and responsible for HTTP request handling, service invocation, and response generation.
- **Service Layer:** Encapsulates business rules, workflow orchestration, and transaction boundaries. Services interact with repositories rather than directly executing database queries.
- **Repository Layer:** Centralizes persistence operations behind a dedicated abstraction, reducing coupling to Prisma and limiting the impact of future ORM or database changes.

Shared utilities, custom exceptions, and database infrastructure support these layers without mixing their responsibilities.

### Validation Strategy

I deliberately distinguished between two categories of validation:

- **Structural Validation:** Dedicated validator classes verify request structure, required fields, data types, non-empty values, timestamps, and basic input constraints before invoking business logic.
- **Business Rule Validation:** Services evaluate domain-specific conditions such as membership eligibility, booking duplication, class capacity, and permissible booking state transitions.

Structural validators inherit reusable validation methods from a common `ValidatorBase` class. Validation occurs during construction, meaning an invalid request prevents successful validator instantiation and raises a specific exception immediately.

This approach eliminates repetitive validation logic, keeps controllers focused, and prevents malformed input from reaching the business layer. I implemented these validators without external validation libraries because the requirements did not justify an additional dependency.

### Centralized Error Handling

Rather than scattering error responses and repetitive try/catch blocks throughout the application, I implemented a centralized exception-handling strategy using custom error hierarchies and a global Express error-handling middleware, conceptually similar to a global exception filter.

Specific validation and business exceptions inherit from their corresponding base error classes. The global handler uses `instanceof` to identify exception categories and translate them into appropriate HTTP status codes and a consistent API error-response structure.

This separates error detection from error presentation, centralizes HTTP error mapping, and allows new exception types to be introduced without duplicating response-handling logic across controllers.

## 2. Database Selection & Data Integrity

Although I have previous experience with PostgreSQL and MongoDB, I deliberately selected SQLite for its lightweight footprint, minimal infrastructure requirements, and suitability for the challenge's deployment scope.

SQLite is commonly associated with embedded, mobile, and desktop applications, but it is also a viable choice for appropriately scoped server-side systems. Its single-writer architecture influenced my concurrency strategy.

The database consists of four core models: `Member`, `GymClass`, `Booking`, and `IdempotencyKey`.

Application-level validation is reinforced by database-level integrity mechanisms, including foreign keys, CHECK constraints, and a partial unique index preventing multiple active bookings for the same member and class.

## 3. Concurrency Control & Engineering Trade-offs

The central challenge is not simply processing simultaneous requests; it is preserving business invariants when multiple requests compete for the same limited resource.

### Pessimistic vs. Optimistic Concurrency

I evaluated both concurrency-control strategies before selecting the implementation.

**Pessimistic concurrency control** is particularly suitable for high-contention reservation systems, where multiple transactions frequently compete for the same resource. In PostgreSQL, a transaction can acquire a row-level lock using `SELECT ... FOR UPDATE` before evaluating capacity and creating a reservation.

I have previously implemented this approach in a flash-sale reservation system, where inventory availability was checked and updated within a locked transaction.

**Optimistic concurrency control**, by contrast, allows concurrent operations to proceed and detects conflicts before committing changes, typically through version checks or conditional atomic updates. It can provide greater concurrency under low contention without holding explicit row locks throughout the workflow.

However, when hundreds of requests compete for the same remaining seat, optimistic concurrency may introduce repeated conflicts, transaction retries, additional database operations, and unpredictable response latency.

Both strategies can preserve correctness when implemented properly. The decision depends on contention patterns, database capabilities, and operational requirements.

### Selected Strategy: Application-Level Serialization

Since SQLite does not provide PostgreSQL-style row-level locking, I implemented an application-level transaction queue using Promise chaining, combined with Prisma interactive transactions and a single database connection.

Each transaction begins only after its predecessor commits or rolls back. Consequently, the capacity check and booking creation cannot interleave with another queued transaction.

This provides pessimistic-style coordination at the application level without claiming database-level pessimistic locking.

The queue also handles rejected transactions without becoming permanently blocked. Transaction failures propagate to the corresponding request, while subsequent queued operations remain executable.

Read operations pass through the same transaction mechanism to maintain consistent views of booking counts, booked members, and waitlist positions.

SQLite's WAL mode is enabled, while the connection pool is restricted to one connection to avoid unnecessary competition between database transactions.

### Why Automatic Fallback Retries Were Not Introduced

I deliberately avoided implementing an unconditional transaction-retry mechanism.

If a failed transaction is retried repeatedly while retaining its position at the head of the queue, every subsequent request may be delayed. Alternatively, immediately re-enqueuing failed operations introduces additional scheduling and ordering considerations.

Because the selected strategy prevents normal application-level transaction contention, optimistic conflict retries are not required for the expected booking workflow.

A production-grade retry policy would need to distinguish transient infrastructure failures from permanent business errors and incorporate bounded attempts, exponential backoff, request deadlines, and queue-capacity limits.

For this challenge, I prioritized predictable execution, transactional consistency, and failure isolation over speculative recovery complexity.

## 4. Booking Lifecycle & Consistency

- **FIFO Waitlist:** An auto-incrementing sequence establishes deterministic ordering. Waitlist positions are calculated dynamically rather than persisted, eliminating manual renumbering and position inconsistencies.
- **Atomic Cancellation and Promotion:** Cancelling a confirmed booking promotes the earliest eligible waitlisted member within the same transaction. Expired memberships are marked as skipped, while cancelling a waitlisted booking does not trigger promotion.
- **Persistent Idempotency:** The idempotency key and original response are stored atomically with booking creation. Repeated requests using the same key return the original response without creating additional bookings.
- **Booking History:** Cancelled and skipped bookings remain recorded rather than being deleted, preserving booking lifecycle information.

## 5. Testing & Verification

I validated the implementation through automated integration tests, dedicated concurrency stress tests, and the official challenge verification script.

| Verification | Result |
|---|---|
| Official `check.py` | **19/19 passed** |
| Automated integration tests | **10/10 passed** |
| 200 concurrent requests competing for 3 seats | 3 booked, 197 waitlisted |
| 491 concurrent requests competing for the last seat | 1 booked, 490 waitlisted |
| 100 concurrent requests with the same idempotency key | 1 creation, 99 replays |
| Concurrent bookings and cancellations | All consistency checks passed |
| FIFO ordering and expired membership handling | Passed |
| Local and Docker stress testing | Passed |

Integration tests use Node.js's native testing framework and isolated temporary SQLite databases initialized through actual database migrations.

Stress tests verify capacity constraints, booking uniqueness, contiguous waitlist positions, idempotency, and the absence of available seats while eligible bookings remain waitlisted.

### Running the Application

```bash
docker compose up --build
```

The API runs on `http://localhost:8080`. Docker provides reproducible execution, automatic migration deployment, and health monitoring.

```bash
npm test
npm run race
```

The stress-test script resets application data and should therefore be executed against a dedicated testing environment.

## 6. Limitations & Future Improvements

The current transaction queue is intentionally scoped to a single Node.js process. It provides deterministic transaction ordering at the expense of parallel database execution and does not independently coordinate multiple application instances.

Potential operational improvements include bounded queue capacity, selective retries for transient failures, request deadlines, persistent Docker volumes, idempotency-key expiration, request-payload fingerprinting, structured logging, and performance monitoring.

More extensive semantic validation and localized error messages could also be introduced as application requirements evolve.

## 7. AI Usage Disclosure

I used AI tools to accelerate development while retaining ownership of architectural decisions and technical evaluation.

- **Claude:** Assisted with syntax, technical research, comparison of implementation alternatives, and standardized Git commit messages and pull-request descriptions. It also assisted in writing automated tests based on the foundational test structure I established, particularly where my experience with testing syntax was limited.
- **ChatGPT:** Assisted in organizing, structuring, and refining this README based on the architectural decisions, implementation details, technical explanations, and verification results I provided.

AI was used as a development and documentation aid, while the engineering decisions were evaluated according to the requirements and constraints of the challenge.

For the full technical description (endpoints flow, schema, race-condition details, edge cases), see [TECHNICAL.md](TECHNICAL.md).
