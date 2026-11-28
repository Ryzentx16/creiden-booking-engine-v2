import app from './app.js';
import { prisma } from './infrastructure/database.js';

const port = Number(process.env.PORT) || 8080;

// Connect before accepting requests, so the first burst of traffic doesn't wait for the connection.
await prisma.$connect();
const server = app.listen(port, '0.0.0.0', () => console.log(`Booking engine listening on port ${port}`));

// Shut down cleanly when Docker stops the container (otherwise `docker compose down` waits 10 seconds).
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}
