import { createApp } from './app';
import { initSchema } from './db/database';
import { env } from './config/env';

initSchema();

const app = createApp();

app.listen(env.port, () => {
  console.log(`Car Dealership API listening on port ${env.port}`);
});
