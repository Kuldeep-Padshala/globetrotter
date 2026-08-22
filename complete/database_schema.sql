-- ==============================================================================
-- GLOBETROTTER - RELATIONAL DATABASE SCHEMA (MySQL)
-- Designed for Aiven MySQL based on Frontend UI & PDF Specifications
-- ==============================================================================

-- 1. USERS TABLE
-- Handles authentication, profile info, and verification
CREATE TABLE IF NOT EXISTS Users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Email VARCHAR(255) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL,
    OtpCode VARCHAR(6),
    IsVerified BOOLEAN DEFAULT FALSE,
    DefaultCurrency VARCHAR(3) DEFAULT 'USD',
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. TRIPS TABLE
-- Core container for a travel itinerary (Maps to Dashboard, Create Trip, My Trips)
CREATE TABLE IF NOT EXISTS Trips (
    TripID INT AUTO_INCREMENT PRIMARY KEY,
    OwnerID INT NOT NULL,
    Name VARCHAR(255) NOT NULL,            -- e.g., "European Grand Tour 2026"
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    Description TEXT,
    CoverImageUrl VARCHAR(2048),
    TotalBudget DECIMAL(10, 2) DEFAULT 0,  -- Master budget limit (M3_budget)
    Currency VARCHAR(3) DEFAULT 'USD',
    Status ENUM('planning', 'active', 'completed') DEFAULT 'planning',
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (OwnerID) REFERENCES Users(UserID) ON DELETE CASCADE
);

-- 3. TRIP COLLABORATORS (Maps to M3_Shared)
-- Allows multiple users to view or edit the same trip
CREATE TABLE IF NOT EXISTS TripCollaborators (
    CollaboratorID INT AUTO_INCREMENT PRIMARY KEY,
    TripID INT NOT NULL,
    UserID INT NOT NULL,
    Role ENUM('viewer', 'editor', 'admin') DEFAULT 'viewer',
    AddedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (TripID) REFERENCES Trips(TripID) ON DELETE CASCADE,
    FOREIGN KEY (UserID) REFERENCES Users(UserID) ON DELETE CASCADE,
    UNIQUE(TripID, UserID) -- A user can only have one role per trip
);

-- 4. STOPS / DESTINATIONS TABLE
-- Maps to the Builder (Adding cities to a trip)
CREATE TABLE IF NOT EXISTS Stops (
    StopID INT AUTO_INCREMENT PRIMARY KEY,
    TripID INT NOT NULL,
    CityName VARCHAR(255) NOT NULL,        -- e.g., "Paris", "Rome"
    Country VARCHAR(255),
    ArrivalDate DATE,
    DepartureDate DATE,
    OrderIndex INT NOT NULL,               -- Used to sort the stops sequentially
    FOREIGN KEY (TripID) REFERENCES Trips(TripID) ON DELETE CASCADE
);

-- 5. ACTIVITIES TABLE
-- Maps to the Timeline, Calendar, and Activity Search
CREATE TABLE IF NOT EXISTS Activities (
    ActivityID INT AUTO_INCREMENT PRIMARY KEY,
    StopID INT NOT NULL,
    Title VARCHAR(255) NOT NULL,           -- e.g., "Eiffel Tower Tour"
    Category ENUM('lodging', 'flight', 'transit', 'sightseeing', 'dining', 'custom') DEFAULT 'custom',
    StartTime DATETIME,
    EndTime DATETIME,
    Location VARCHAR(500),
    Notes TEXT,
    EstimatedCost DECIMAL(10, 2) DEFAULT 0,
    BookingRef VARCHAR(100),               -- PNR or confirmation code
    ImageUrl VARCHAR(2048),
    FOREIGN KEY (StopID) REFERENCES Stops(StopID) ON DELETE CASCADE
);

-- 6. EXPENSES & BUDGET TRACKING
-- Maps to M3_Budget (Tracks exact spending, splitting costs)
CREATE TABLE IF NOT EXISTS Expenses (
    ExpenseID INT AUTO_INCREMENT PRIMARY KEY,
    TripID INT NOT NULL,
    ActivityID INT,                        -- Optional link to a specific activity
    PaidByID INT NOT NULL,                 -- Who paid for this?
    Title VARCHAR(255) NOT NULL,
    Amount DECIMAL(10, 2) NOT NULL,
    Category ENUM('accommodation', 'transport', 'food', 'activities', 'shopping', 'other') DEFAULT 'other',
    ExpenseDate DATE NOT NULL,
    FOREIGN KEY (TripID) REFERENCES Trips(TripID) ON DELETE CASCADE,
    FOREIGN KEY (ActivityID) REFERENCES Activities(ActivityID) ON DELETE SET NULL,
    FOREIGN KEY (PaidByID) REFERENCES Users(UserID)
);

-- 7. EXPENSE SPLITS (Optional / Advanced)
-- Maps to the "Split Costs" feature in M3_Budget
CREATE TABLE IF NOT EXISTS ExpenseSplits (
    SplitID INT AUTO_INCREMENT PRIMARY KEY,
    ExpenseID INT NOT NULL,
    OwedByID INT NOT NULL,                 -- Who owes the money?
    AmountOwed DECIMAL(10, 2) NOT NULL,
    IsSettled BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (ExpenseID) REFERENCES Expenses(ExpenseID) ON DELETE CASCADE,
    FOREIGN KEY (OwedByID) REFERENCES Users(UserID)
);
