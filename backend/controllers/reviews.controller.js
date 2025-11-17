const Review = require('../models/review.model');

// Datos temporales en memoria (fallback)
let temporaryReviews = [
    {
        _id: '1',
        movieId: '1',
        movieTitle: 'The Shawshank Redemption',
        username: 'cinema_lover',
        text: 'Una obra maestra del cine. La historia de esperanza y redención es inspiradora.',
        rating: 5,
        date: new Date('2024-01-15')
    },
    {
        _id: '2',
        movieId: '2',
        movieTitle: 'The Godfather',
        username: 'film_critic', 
        text: 'Marlon Brando está sublime. Una lección de actuación y dirección.',
        rating: 5,
        date: new Date('2024-01-14')
    }
];

// Verificar si MongoDB está disponible
const isMongoDBConnected = () => {
    return mongoose.connection.readyState === 1;
};

const getAllReviews = async (req, res) => {
    try {
        if (isMongoDBConnected()) {
            // Usar MongoDB
            const reviews = await Review.find().sort({ date: -1 });
            return res.json({
                success: true,
                data: reviews,
                count: reviews.length,
                source: 'mongodb'
            });
        } else {
            // Usar datos temporales
            return res.json({
                success: true,
                data: temporaryReviews,
                count: temporaryReviews.length,
                source: 'memory',
                message: 'Using temporary storage (MongoDB not connected)'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching reviews',
            error: error.message
        });
    }
};

const getReviewsByMovie = async (req, res) => {
    try {
        const { movieId } = req.params;
        
        if (isMongoDBConnected()) {
            const reviews = await Review.find({ movieId }).sort({ date: -1 });
            return res.json({
                success: true,
                data: reviews,
                count: reviews.length,
                source: 'mongodb'
            });
        } else {
            const reviews = temporaryReviews.filter(review => review.movieId === movieId);
            return res.json({
                success: true,
                data: reviews,
                count: reviews.length,
                source: 'memory'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching movie reviews',
            error: error.message
        });
    }
};

const createReview = async (req, res) => {
    try {
        const { movieId, movieTitle, username, text, rating } = req.body;
        
        // Validaciones
        if (!movieId || !movieTitle || !username || !text || !rating) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        if (isMongoDBConnected()) {
            // Guardar en MongoDB
            const newReview = new Review({
                movieId,
                movieTitle,
                username,
                text,
                rating
            });

            const savedReview = await newReview.save();
            
            return res.status(201).json({
                success: true,
                message: 'Review created successfully in MongoDB',
                data: savedReview,
                source: 'mongodb'
            });
        } else {
            // Guardar en memoria
            const newReview = {
                _id: Date.now().toString(),
                movieId,
                movieTitle,
                username,
                text,
                rating: parseInt(rating),
                date: new Date()
            };

            temporaryReviews.push(newReview);
            
            return res.status(201).json({
                success: true,
                message: 'Review created successfully in temporary storage',
                data: newReview,
                source: 'memory'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating review',
            error: error.message
        });
    }
};

const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { text, rating } = req.body;

        if (rating && (rating < 1 || rating > 5)) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be between 1 and 5'
            });
        }

        if (isMongoDBConnected()) {
            const updatedReview = await Review.findByIdAndUpdate(
                id,
                { text, rating },
                { new: true, runValidators: true }
            );

            if (!updatedReview) {
                return res.status(404).json({
                    success: false,
                    message: 'Review not found'
                });
            }

            return res.json({
                success: true,
                message: 'Review updated successfully in MongoDB',
                data: updatedReview,
                source: 'mongodb'
            });
        } else {
            const reviewIndex = temporaryReviews.findIndex(review => review._id === id);
            
            if (reviewIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Review not found'
                });
            }

            temporaryReviews[reviewIndex] = {
                ...temporaryReviews[reviewIndex],
                text: text || temporaryReviews[reviewIndex].text,
                rating: rating || temporaryReviews[reviewIndex].rating
            };

            return res.json({
                success: true,
                message: 'Review updated successfully in temporary storage',
                data: temporaryReviews[reviewIndex],
                source: 'memory'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating review',
            error: error.message
        });
    }
};

const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (isMongoDBConnected()) {
            const deletedReview = await Review.findByIdAndDelete(id);

            if (!deletedReview) {
                return res.status(404).json({
                    success: false,
                    message: 'Review not found'
                });
            }

            return res.json({
                success: true,
                message: 'Review deleted successfully from MongoDB',
                data: deletedReview,
                source: 'mongodb'
            });
        } else {
            const reviewIndex = temporaryReviews.findIndex(review => review._id === id);

            if (reviewIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: 'Review not found'
                });
            }

            const deletedReview = temporaryReviews.splice(reviewIndex, 1)[0];

            return res.json({
                success: true,
                message: 'Review deleted successfully from temporary storage',
                data: deletedReview,
                source: 'memory'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting review',
            error: error.message
        });
    }
};

module.exports = {
    getAllReviews,
    getReviewsByMovie,
    createReview,
    updateReview,
    deleteReview
};