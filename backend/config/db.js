const mongoose = require('mongoose');

// Asynchronous function to connect to MongoDB Atlas
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri || mongoUri === 'PASTE_YOUR_MONGODB_ATLAS_CONNECTION_STRING_HERE') {
      throw new Error('MONGO_URI is not configured in .env');
    }

    const connection = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected successfully: ${connection.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
