const pool = require('../config/db');

// @desc    Get all trips for logged in user
// @route   GET /api/trips
// @access  Private
const getTrips = async (req, res) => {
  try {
    const [trips] = await pool.query(
      `SELECT t.* FROM Trips t 
       LEFT JOIN TripCollaborators tc ON t.TripID = tc.TripID 
       WHERE t.OwnerID = ? OR tc.UserID = ?
       GROUP BY t.TripID
       ORDER BY t.StartDate ASC`,
      [req.user.id, req.user.id]
    );
    res.json(trips);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving trips' });
  }
};

// @desc    Get single trip by ID (with stops and basic stats)
// @route   GET /api/trips/:id
// @access  Private
const getTripById = async (req, res) => {
  try {
    const [trips] = await pool.query('SELECT * FROM Trips WHERE TripID = ?', [req.params.id]);
    if (trips.length === 0) return res.status(404).json({ message: 'Trip not found' });
    
    // Check authorization (must be owner or collaborator)
    const trip = trips[0];
    const [collabs] = await pool.query('SELECT * FROM TripCollaborators WHERE TripID = ? AND UserID = ?', [req.params.id, req.user.id]);
    
    if (trip.OwnerID !== req.user.id && collabs.length === 0) {
      return res.status(401).json({ message: 'Not authorized to view this trip' });
    }

    // Get stops
    const [stops] = await pool.query('SELECT * FROM Stops WHERE TripID = ? ORDER BY OrderIndex ASC', [req.params.id]);
    trip.stops = stops;

    // Get collaborators (including owner)
    const [allCollabs] = await pool.query(`
      SELECT u.UserID, u.Name, u.Email, 'owner' as Role 
      FROM Users u WHERE u.UserID = ?
      UNION
      SELECT u.UserID, u.Name, u.Email, c.Role 
      FROM TripCollaborators c
      JOIN Users u ON c.UserID = u.UserID
      WHERE c.TripID = ?
    `, [trip.OwnerID, req.params.id]);
    trip.collaborators = allCollabs;

    res.json(trip);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving trip' });
  }
};

// @desc    Create new trip
// @route   POST /api/trips
// @access  Private
const createTrip = async (req, res) => {
  const { name, startDate, endDate, description, totalBudget } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO Trips (OwnerID, Name, StartDate, EndDate, Description, TotalBudget) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, name, startDate, endDate, description, totalBudget || 0]
    );
    res.status(201).json({ message: 'Trip created', tripId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating trip' });
  }
};

// @desc    Update trip budget
// @route   PATCH /api/trips/:id/budget
// @access  Private
const updateTripBudget = async (req, res) => {
  const { totalBudget } = req.body;
  try {
    const [trips] = await pool.query('SELECT * FROM Trips WHERE TripID = ?', [req.params.id]);
    if (trips.length === 0) return res.status(404).json({ message: 'Trip not found' });
    
    const trip = trips[0];
    const [collabs] = await pool.query('SELECT * FROM TripCollaborators WHERE TripID = ? AND UserID = ?', [req.params.id, req.user.id]);
    if (trip.OwnerID !== req.user.id && collabs.length === 0) {
      return res.status(401).json({ message: 'Not authorized to modify this trip' });
    }

    await pool.query('UPDATE Trips SET TotalBudget = ? WHERE TripID = ?', [totalBudget, req.params.id]);
    res.json({ message: 'Budget updated', totalBudget });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating budget' });
  }
};

module.exports = { getTrips, getTripById, createTrip, updateTripBudget };
