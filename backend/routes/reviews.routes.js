const express = require('express');
const router = express.Router();
const {
    getAllReviews,
    getReviewsByMovie,
    createReview,
    updateReview,
    deleteReview
} = require('../controllers/reviews.controller');

router.get('/', getAllReviews);
router.get('/:movieId', getReviewsByMovie);
router.post('/', createReview);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);

module.exports = router;