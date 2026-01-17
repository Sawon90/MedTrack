# MedTrack Project Plan

## 1. Feature Overview
   Medication Configuration: A screen to add/edit medications, including their name and the frequency (times per day).
   Home Dashboard: A list view of all medications showing their daily status.
   Quick Action: One-tap interaction to mark a medication as "taken" for the current slot.
   Local Storage: Persistent data storage using SQLite to ensure records are kept even if the app is closed.

## 2. Technical Stack
   - Framework: React Native (TypeScript).
   - Database: react-native-quick-sqlite.
   - Navigation: react-navigation (Stack and Bottom Tab navigation).
   - Icons: react-native-vector-icons for intuitive UI elements.

## 3. Database Schema (SQLite)
   We will need two primary tables:

   **medications Table**
   
| Column     | Type         | Description            |
|------------|--------------|------------------------|  
| id         | INTEGER (PK) | Unique identifier      |
| name       | TEXT         | Name of the medicine   |
| frequency  | INTEGER      | How many times per day |
| created_at | DATETIME     | Timestamp of creation  |
    
**logs Table**

| Column        | Type         | Description                           |
|---------------|--------------|---------------------------------------|
| id            | INTEGER (PK) | Unique identifier                     |
| medication_id | INTEGER (FK) | Reference to the medication           |
| taken_at      | DATETIME     | Timestamp when it was marked as taken |

## 4.Screen Wireframes & UI Logic
### Screen A: Home Screen (Tracker)
   - List View: Displays cards for each medication.
   - Progress Indicator: Shows how many doses are taken vs. required for the day (e.g., "1/3 taken").
   - Action Button: A large "Check" or "Tap to Take" button on each card.
   - Visual Feedback: Cards should change color or show a checkmark once the daily requirement is met.

### Screen B: Configuration Screen (Manage)
   - Input Fields: Text input for name and a numeric stepper/picker for frequency.
   - List of Meds: View existing medications with an option to delete or edit them.
   - Validation: Ensure name is not empty and frequency is at least 1.

## 5. Implementation Roadmap

### Phase 1: Environment & Dependencies
   1. Install navigation libraries.
   2. Install and link the SQLite library.
   3. Set up the folder structure: /src/database, /src/screens, /src/components.

### Phase 2: Database Layer
   1. Create a database service to initialize the tables if they don't exist.
   2. Write helper functions: addMedication, getMedications, logDose, getTodaysLogs.
   
### Phase 3: Navigation & UI Shell
   1. Replace the default App.tsx content with a Navigation Container.
   2. Create a Bottom Tab Navigator for "Today" and "Settings/Meds".
   
### Phase 4: Core Logic Development
   1. Implement the "Add Medication" form and save data to SQLite.
   2. Build the Home Screen to fetch medications and their corresponding logs for the current date.
   3. Implement the "Mark as Taken" logic:
      - Insert a row into the logs table.
      - Refresh the local state to update the UI.
   
### Phase 5: Polishing
   1. Add a "Clear Logs" or "History" view (optional).
   2. Style the app with a clean, high-contrast UI for easy reading.
   3. Add basic error handling for database operations.

## 6. Key Considerations
   Date Handling: Ensure that "Today" is calculated based on the local device time so logs reset at midnight.
   Concurrency: Ensure the database connection is handled as a singleton to avoid multiple open connections.
   Empty States: Design a friendly message for when the user hasn't added any medications yet.