const bcrypt = require('bcryptjs');

const seedDatabase = async (connection) => {
  try {
    // Check if we need to seed by seeing if Trips are empty
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM Trips');
    if (rows[0].count > 0) {
      console.log('Database already contains data. Skipping seed.');
      return;
    }

    console.log('Seeding dummy data...');

    // 1. Seed Users
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);
    
    await connection.query(`
      INSERT IGNORE INTO Users (UserID, Name, Email, Password, IsVerified) VALUES 
      (1, 'Demo User', 'demo@example.com', ?, TRUE),
      (2, 'Sarah Jenkins', 'sarah@example.com', ?, TRUE),
      (3, 'Mike Chen', 'mike@example.com', ?, TRUE)
    `, [password, password, password]);

    // 2. Seed Trips
    await connection.query(`
      INSERT INTO Trips (TripID, OwnerID, Name, StartDate, EndDate, Description, CoverImageUrl, TotalBudget, Currency, Status) VALUES 
      (1, 1, 'European Grand Tour 2026', '2026-05-10', '2026-05-24', 'A two-week adventure across France, Italy, and Switzerland.', 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&q=80', 5000.00, 'USD', 'planning'),
      (2, 1, 'Japan Tech & Temples', '2026-10-05', '2026-10-20', 'Exploring Tokyo neon and Kyoto tranquility.', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80', 4500.00, 'USD', 'active')
    `);

    // 3. Seed Collaborators
    await connection.query(`
      INSERT INTO TripCollaborators (TripID, UserID, Role) VALUES 
      (1, 2, 'editor'),
      (1, 3, 'viewer')
    `);

    // 4. Seed Stops
    await connection.query(`
      INSERT INTO Stops (StopID, TripID, CityName, Country, ArrivalDate, DepartureDate, OrderIndex) VALUES 
      (1, 1, 'Paris', 'France', '2026-05-10', '2026-05-14', 1),
      (2, 1, 'Rome', 'Italy', '2026-05-14', '2026-05-19', 2),
      (3, 2, 'Tokyo', 'Japan', '2026-10-05', '2026-10-12', 1)
    `);

    // 5. Seed Activities
    await connection.query(`
      INSERT INTO Activities (ActivityID, StopID, Title, Category, StartTime, EndTime, Location, EstimatedCost) VALUES 
      (1, 1, 'Eiffel Tower Tour', 'sightseeing', '2026-05-11 10:00:00', '2026-05-11 13:00:00', 'Champ de Mars, Paris', 35.00),
      (2, 1, 'Dinner at Le Jules Verne', 'dining', '2026-05-11 19:30:00', '2026-05-11 21:30:00', 'Eiffel Tower, Paris', 150.00),
      (3, 2, 'Colosseum Underground', 'sightseeing', '2026-05-15 09:00:00', '2026-05-15 12:00:00', 'Piazza del Colosseo, Rome', 45.00),
      (4, 3, 'Akihabara Electronics Shopping', 'custom', '2026-10-06 14:00:00', '2026-10-06 18:00:00', 'Akihabara, Tokyo', 200.00)
    `);

    // 6. Seed Expenses
    await connection.query(`
      INSERT INTO Expenses (ExpenseID, TripID, ActivityID, PaidByID, Title, Amount, Category, ExpenseDate) VALUES 
      (1, 1, NULL, 1, 'Roundtrip Flights NYC-CDG', 1200.00, 'transport', '2026-01-15'),
      (2, 1, 1, 1, 'Eiffel Tower Tickets', 105.00, 'activities', '2026-02-20'),
      (3, 1, NULL, 2, 'Paris Airbnb (4 nights)', 800.00, 'accommodation', '2026-03-01'),
      (4, 2, NULL, 1, 'Tokyo Hotel Deposit', 400.00, 'accommodation', '2026-04-10')
    `);

    console.log('Dummy data seeded successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

module.exports = { seedDatabase };
