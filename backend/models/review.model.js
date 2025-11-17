const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    movieId: {
        type: String,
        required: true,
        trim: true
    },
    movieTitle: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },
    text: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

reviewSchema.index({ movieId: 1, date: -1 });

module.exports = mongoose.model('Review', reviewSchema);