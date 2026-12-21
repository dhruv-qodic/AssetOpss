import mongoose from 'mongoose';
import { env } from './env';

const READY_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Establishes a Mongoose connection to MongoDB.
 */
export async function connectDB(uri: string = env.MONGO_URI): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const connection = await mongoose.connect(uri);
  console.info(`✅ MongoDB connected: ${connection.connection.host}/${connection.connection.name}`);
  return connection;
}

/**
 * Gracefully closes the active Mongoose connection.
 */
export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Returns a human-readable MongoDB connection state.
 */
export function getDbStatus(): string {
  return READY_STATES[mongoose.connection.readyState] ?? 'unknown';
}
