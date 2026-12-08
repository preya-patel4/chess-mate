const mongoose = require('mongoose');

let mongoConnected = false;

async function connectDB() {
  if (process.env.VERCEL && !process.env.MONGO_URI) {
    mongoConnected = false;
    return;
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-chess';

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500
    });
    mongoConnected = true;
    console.log('MongoDB connected successfully');
  } catch (error) {
    mongoConnected = false;
    console.log('MongoDB not running locally. Using local JSON storage (backend/data/db.json).');
  }
}

function isMongoConnected() {
  return mongoConnected;
}

module.exports = { connectDB, isMongoConnected };
