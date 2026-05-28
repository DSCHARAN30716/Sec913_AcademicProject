import React, { useMemo } from 'react';
import Home from '../components/Home.jsx';

// Simple wrapper so /calendar opens the Home shell focused on the calendar view.
// This matches the routing-based calendar pattern from your other chat.
const CalendarPage = () => {
  // Ensure the initial page label matches the one Home uses for the calendar workspace
  const initialPage = useMemo(() => 'Calendar', []);

  return <Home initialPage={initialPage} />;
};

export default CalendarPage;

