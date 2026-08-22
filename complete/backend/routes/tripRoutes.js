const express = require('express');
const router = express.Router();
const { getTrips, getTripById, createTrip, updateTripBudget } = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getTrips)
  .post(protect, createTrip);

router.route('/:id')
  .get(protect, getTripById);

router.route('/:id/budget')
  .patch(protect, updateTripBudget);

module.exports = router;
