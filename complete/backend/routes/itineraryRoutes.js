const express = require('express');
const router = express.Router();
const { getActivities, addActivity, addStop, getStops } = require('../controllers/itineraryController');
const { protect } = require('../middleware/authMiddleware');

router.route('/stops/:stopId/activities')
  .get(protect, getActivities)
  .post(protect, addActivity);

router.route('/trips/:tripId/stops')
  .get(protect, getStops)
  .post(protect, addStop);

module.exports = router;
