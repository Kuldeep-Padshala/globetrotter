const pool = require('../config/db');

// @desc    Get all activities for a specific stop
// @route   GET /api/itinerary/stops/:stopId/activities
// @access  Private
const getActivities = async (req, res) => {
  try {
    // Ideally we would verify user has access to the trip this stop belongs to
    const [activities] = await pool.query(
      'SELECT * FROM Activities WHERE StopID = ? ORDER BY StartTime ASC',
      [req.params.stopId]
    );
    res.json(activities);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving activities' });
  }
};

// @desc    Add an activity to a stop
// @route   POST /api/itinerary/stops/:stopId/activities
// @access  Private
const addActivity = async (req, res) => {
  const { title, activityName, category, startTime, endTime, location, estimatedCost, durationMins } = req.body;
  const actTitle = title || activityName || 'Untitled';
  try {
    const [result] = await pool.query(
      'INSERT INTO Activities (StopID, Title, Category, StartTime, EndTime, Location, EstimatedCost) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.params.stopId, actTitle, category || 'custom', startTime, endTime, location, estimatedCost || 0]
    );
    res.status(201).json({ message: 'Activity added', activityId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding activity' });
  }
};

// @desc    Add a stop to a trip
// @route   POST /api/itinerary/trips/:tripId/stops
// @access  Private
const addStop = async (req, res) => {
  const { cityId, cityName, country, arrivalDate, departureDate, notes } = req.body;
  try {
    // Get next order index
    const [existing] = await pool.query('SELECT COUNT(*) as cnt FROM Stops WHERE TripID = ?', [req.params.tripId]);
    const orderIndex = (existing[0]?.cnt || 0) + 1;
    
    const [result] = await pool.query(
      'INSERT INTO Stops (TripID, CityName, Country, ArrivalDate, DepartureDate, OrderIndex) VALUES (?, ?, ?, ?, ?, ?)',
      [req.params.tripId, cityName, country, arrivalDate, departureDate, orderIndex]
    );
    res.status(201).json({ message: 'Stop added', stopId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding stop' });
  }
};

// @desc    Get stops for a trip
// @route   GET /api/itinerary/trips/:tripId/stops
// @access  Private
const getStops = async (req, res) => {
  try {
    const [stops] = await pool.query('SELECT * FROM Stops WHERE TripID = ? ORDER BY OrderIndex ASC', [req.params.tripId]);
    res.json(stops);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving stops' });
  }
};

module.exports = { getActivities, addActivity, addStop, getStops };
