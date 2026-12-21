import app from './app';
import { connectDB, disconnectDB } from './config/db';
import { env } from './config/env';

async function startServer(): Promise<void> {
  try {
    await connectDB();
  } catch (error) {
    console.error('⚠️ Could not connect to MongoDB on startup:', (error as Error).message);
    if (env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }

  const server = app.listen(env.PORT, () => {
    console.info(`🚀 AssetOps API server running on http://localhost:${env.PORT}/api/v1/health`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    console.info(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void startServer();
