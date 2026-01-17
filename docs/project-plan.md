# MedTrack Project Plan: Enhanced History & Analytics

## 1. New Feature: History & Calendar View
   - Visual Logs: A dedicated tab to review past performance.
   - Daily Summaries: Grouped list of medications per day with "Missed Dose" counts.
   - Color-Coded Status:
     - 🟢 Green: Fully taken (Doses taken == Frequency).
     - 🟡 Yellow: Partially taken (Doses taken > 0 but < Frequency).
     - 🔴 Red: Not taken (Doses taken == 0).
   - View Switcher: A toggle in the top-right header to flip between a List View and a Calendar View.

## 2. Updated Navigation Structure
   - Bottom Tab Navigator:
     1. Today (Home): Today's active medications and logging.
     2. History: The new logs and calendar view.
     3. Meds: Medication configuration (add/edit/delete).

## 3. Screen Logic & Wireframes

### Screen C: History (List View)
   - Data Aggregation: Queries the database for all logs, grouped by date.
   - Section Headers: Each header shows the date (e.g., "Monday, Jan 12") and a summary badge: "2 Missed".
   - Color Logic:
     - Header background changes based on the "Worst Status" of that day (if any are missed, it's red/yellow).
   - Day Items: Under each header, show: Medicine Name: [Taken Count] / [Target Frequency].

### Screen D: History (Calendar View)
  - Monthly Grid: Shows the standard calendar layout.
  - Month Navigation: Left/Right arrows in the header to jump between months.
  - Day Markers: Each date cell has a colored dot or background representing the adherence for that specific day:
    - Full Circle Green: 100% adherence.
    - Half Circle Yellow: Partial adherence.
    - Red Dot: Zero doses recorded for active meds.

## 4. Technical Implementation Details

### Database Layer Updates
   To support the history view efficiently, we need a new query in db.ts:
   - `getHistory(startDate, endDate)`: A complex query (or JS-side aggregation) that joins medications with logs for a specific date range to calculate the "Taken vs. Target" counts.
   
### Calendar Component
   - Choice: Use react-native-calendars (highly customizable) or build a custom lightweight grid using Flexbox.
   - Logic: The component will map the database results to the markedDates prop of the calendar.

## 5. Implementation Roadmap (Phase 6)

### Phase 6: History & Intelligence
   1. Navigation Setup: Add the "History" tab to the Bottom Tab Navigator.
   2. Data Logic: Implement the getHistory SQL query to fetch logs grouped by day.
   3. List View Development:
      - Create a SectionList where the sections are grouped by date.
      - Implement the color-coding logic based on missing counts.
   4. View Switcher:
      - Add a state variable viewMode ('list' | 'calendar').
      - Add a button in the headerRight of the navigation bar to toggle this state.
   5. Calendar Integration:
      - Implement the monthly navigation logic.
      - Pass the aggregated adherence data into the calendar to color-code the dates.
   6. Performance Optimization:
      - Ensure the history query is indexed by taken_at for fast scrolling in the list view.

## 6. Key Considerations for History
   - Historical Accuracy: If a medication was added today, it shouldn't show as "Missed" for yesterday. The logic must check the created_at date of the medication.
   - Empty Days: Decide whether to show days where no medications were scheduled or only days with activity.
   - Timezones: Ensure date('now', 'localtime') is used consistently so logs don't "shift" if you travel.