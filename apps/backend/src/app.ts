import express from 'express';
import cors from 'cors';
import { formsRouter } from './routes/forms';

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api/forms', formsRouter);

  app.use(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    (err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      const status = typeof err.status === 'number' ? err.status : 500;
      res.status(status).json({ error: { message: err.message ?? 'Internal Server Error' } });
    },
  );

  return app;
}

