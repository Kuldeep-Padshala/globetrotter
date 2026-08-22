const express = require('express');
const cors = require('cors');
require('dotenv').config();

const initDb = require('./config/initDb');

const authRoutes = require('./routes/authRoutes');
const tripRoutes = require('./routes/tripRoutes');
const itineraryRoutes = require('./routes/itineraryRoutes');
const financeRoutes = require('./routes/financeRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize DB and Seed Data
initDb();

// Routes
app.use('/api', authRoutes); // Auth routes already have /api inside them usually, wait, authRoutes is mounted on /api
app.use('/api/trips', tripRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/finance', financeRoutes);

app.get('/', (req, res) => {
  res.send('Globetrotter Unified Backend API is running');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
