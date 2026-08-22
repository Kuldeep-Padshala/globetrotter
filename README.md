# GlobeTrotter — Empowering Personalized Travel Planning

GlobeTrotter is a personalized, intelligent, and collaborative travel planning platform. It helps travelers dream, design, and organize multi-city trips end-to-end — from picking destinations and[...]

## Vision

Travel planning today is scattered across spreadsheets, notes, and browser tabs. GlobeTrotter brings it all into one place, letting users explore destinations, build structured itineraries, make co[...]

## Mission

Build a user-centric, responsive application that simplifies the complexity of planning multi-city travel, giving travelers intuitive tools to:

- Add and manage travel stops and durations
- Explore cities and activities of interest
- Estimate trip budgets automatically
- Visualize timelines and plans
- Share trip plans with others

## Problem Statement

Design and develop a complete travel planning application where users can:

- Create customized multi-city itineraries
- Assign travel dates, activities, and budgets
- Discover activities and destinations through search
- Receive cost breakdowns and visual calendars
- Share their plans publicly or with friends

The application should be backed by a well-designed relational database that stores and retrieves complex travel data (users, itineraries, stops, activities, expenses), and a frontend that adapts [...]

## Features / Screens

| # | Screen | Purpose |
|---|--------|---------|
| 1 | **Login / Signup** | Authenticate users to manage personal travel plans. Email & password fields, signup link, forgot password, basic validation. |
| 2 | **Dashboard / Home** | Central hub with upcoming trips, popular cities, and quick actions. Welcome message, recent trips, "Plan New Trip" button, recommended destinations, budget highlights.[...]
| 3 | **Create Trip** | Initiate a new trip with a name, dates, and description. Trip name, start & end dates, description, optional cover photo, save button. |
| 4 | **My Trips (Trip List)** | View and manage all created trips. Trip cards with name, date range, destination count, edit/view/delete actions. |
| 5 | **Itinerary Builder** | Add cities, dates, and activities for each stop. "Add Stop" button, city + date selection, assign activities, reorder cities. |
| 6 | **Itinerary View** | Review the full plan in a structured format. Day-wise layout, city headers, activity blocks with time/cost, calendar/list toggle. |
| 7 | **City Search** | Discover and add cities to a trip. Search bar, city meta info (country, cost index, popularity), "Add to Trip" button, filters. |
| 8 | **Activity Search** | Browse and select activities per stop. Filters by type/cost/duration, add/remove buttons, quick view with description and images. |
| 9 | **Trip Budget & Cost Breakdown** | Summarized financial view of the trip. Breakdown by transport, stay, activities, meals; pie/bar charts; average cost per day; overbudget alerts. |
| 10 | **Trip Calendar / Timeline** | Calendar or vertical timeline view of the itinerary. Expandable day views, drag-to-reorder activities, quick editing. |
| 11 | **Shared / Public Itinerary View** | Public, read-only page for sharing a trip. Public URL, itinerary summary, "Copy Trip" button, social sharing. |
| 12 | **User Profile / Settings** | Manage account data and preferences. Editable profile fields, language preference, delete account, saved destinations list. |

---

## Run locally

Follow these steps to run the frontend and backend locally.

Prerequisites:
- Node.js (v14+ recommended) and npm or yarn installed
- Git

1) Backend

- Change into the backend folder:
  cd backend

- Install dependencies:
  npm install
  (or yarn install)

- Start the backend server:
  npm run dev
  (If the project uses a different script, try npm start)

- The backend usually runs on http://localhost:5000 — check the terminal output for the exact port.

2) Frontend

- Change into the frontend folder (named f2):
  cd f2

- Install dependencies:
  npm install
  (or yarn install)

- Start the frontend dev server:
  npm run dev
  (or yarn dev)

- The frontend usually runs on http://localhost:3000 — check the terminal output.

3) Run both together

Open two terminals (or use tmux/screen). Start the backend first, then the frontend:

Terminal 1:
cd backend
npm install
npm run dev

Terminal 2:
cd f2
npm install
npm run dev

Optional: Add a root-level script using a tool like concurrently to start both servers with one command.

Environment variables

If either side requires environment variables, create a .env file in the respective folder (backend or f2) with the required keys. Check for .env.example files.

Troubleshooting

- If ports are in use, change the port or stop the process occupying it.
- If you see missing env vars, create .env and restart.

Contributions and questions are welcome.
