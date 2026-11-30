import express from 'express';
import adminRoutes from './presentation/routes/admin.route.js';
import memberRoutes from './presentation/routes/member.route.js';
import classRoutes from './presentation/routes/class.route.js';
import bookingRoutes from './presentation/routes/booking.route.js';
import { globalErrorFilter } from './shared/globalError.filter.js';

const app = express();
app.use(express.json());

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.use(adminRoutes);
app.use(memberRoutes);
app.use(classRoutes);
app.use(bookingRoutes);

// Unknown routes get the same error shape as everything else.
app.use((req, res) => {
  res.status(404).json({ error: { code: 'not_found', message: `No route for ${req.method} ${req.path}` } });
});

// Express 5 passes errors thrown by async controllers here, so controllers don't need try/catch.
app.use(globalErrorFilter);

export default app;
