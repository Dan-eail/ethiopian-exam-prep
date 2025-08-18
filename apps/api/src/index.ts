import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { authRoutes } from './routes/auth';
import { questionRoutes } from './routes/questions';
import { examRoutes } from './routes/exams';
import { sessionRoutes } from './routes/sessions';
import { hintRoutes } from './routes/hints';
import { progressRoutes } from './routes/progress';
import { subjectRoutes } from './routes/subjects';
import { adminRoutes } from './routes/admin';
import { startJobs } from './jobs';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: (origin, cb) => cb(null, true), credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

app.get('/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/subjects', subjectRoutes);
app.use('/api/v1/questions', questionRoutes);
app.use('/api/v1/exams', examRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/hints', hintRoutes);
app.use('/api/v1/progress', progressRoutes);
app.use('/api/v1/admin', adminRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('❌ Unhandled error:', err.message, err.stack);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

app.listen(PORT, () => { console.log(`EUEE API on :${PORT}`); startJobs(); });
export default app;