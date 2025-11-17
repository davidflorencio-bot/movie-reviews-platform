const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./db');
const reviewRoutes = require('./routes/reviews.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Conectar a MongoDB
connectDB();

// Middlewares
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutas
app.use('/api/reviews', reviewRoutes);

// Ruta de salud
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Movie Reviews API is running',
        timestamp: new Date().toISOString(),
        database: 'MongoDB Atlas'
    });
});

// Ruta de inicio
app.get('/', (req, res) => {
    res.json({
        success: true,
        message: '🎬 Movie Reviews API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            all_reviews: 'GET /api/reviews',
            movie_reviews: 'GET /api/reviews/:movieId',
            create_review: 'POST /api/reviews',
            update_review: 'PUT /api/reviews/:id',
            delete_review: 'DELETE /api/reviews/:id'
        }
    });
});

// ✅ CORREGIDO: Manejo de rutas no encontradas SIN comodín *
// Para cualquier otra ruta no definida
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Manejo de errores global
app.use((error, req, res, next) => {
    console.error('Global error handler:', error);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message
    });
});

app.listen(PORT, () => {
    console.log('=================================');
    console.log('🚀 Movie Reviews Backend (MongoDB)');
    console.log('=================================');
    console.log(`📍 Port: ${PORT}`);
    console.log(`🏠 Home: http://localhost:${PORT}/`);
    console.log(`❤️  Health: http://localhost:${PORT}/health`);
    console.log(`📚 API: http://localhost:${PORT}/api/reviews`);
    console.log(`🗄️  Database: MongoDB Atlas`);
    console.log('=================================');
});