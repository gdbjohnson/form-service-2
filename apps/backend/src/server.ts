import 'dotenv/config';
import { env } from './env';
import { logger } from './logger';
import { createApp } from './app';

const app = createApp();
app.listen(env.PORT, () => logger.info(`Backend listening on http://localhost:${env.PORT}`));


