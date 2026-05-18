import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer;

const connectDB = async () => {
  const useMemory =
    process.env.USE_MEMORY_DB === 'true' ||
    process.env.NODE_ENV === 'development';

  if (useMemory) {
    try {
      await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
      console.log(`MongoDB Connected: ${mongoose.connection.host}`);
      return;
    } catch {
      console.log('Local MongoDB unavailable — starting in-memory database...');
    }
  }

  try {
    if (!memoryServer) {
      memoryServer = await MongoMemoryServer.create();
    }
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log('MongoDB Connected (in-memory dev mode)');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
