import { createApp } from './app.js';
import { connectToDatabase } from './config/db.js';
import { env } from './config/env.js';

const start = async () => {
  await connectToDatabase();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`KhojAI API listening on port ${env.port}`);
  });
};

start().catch((error) => {
  console.error('Failed to start API', error);
  process.exit(1);
});
