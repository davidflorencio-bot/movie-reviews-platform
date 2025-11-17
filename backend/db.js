const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
    try {
        console.log('🔗 Connecting to MongoDB Atlas...');
        
        const mongoURI = process.env.MONGODB_URI;
        
        if (!mongoURI) {
            console.log('⚠️  MONGODB_URI not found in .env file');
            console.log('💡 Using temporary in-memory storage');
            return;
        }
        
        await mongoose.connect(mongoURI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
        });
        
        console.log('✅ MongoDB Atlas connected successfully');
        
    } catch (error) {
        console.log('❌ MongoDB connection failed:', error.message);
        console.log('💡 Using temporary in-memory storage');
        console.log('🔧 Check your MONGODB_URI in .env file');
        // No salir del proceso, continuar con datos en memoria
    }
};

module.exports = connectDB;