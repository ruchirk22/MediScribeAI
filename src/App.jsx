/*
------------------------------------------------------------------
File: src/App.jsx
Description: This component now acts as a router, showing either
the landing page or the main application based on user interaction.
------------------------------------------------------------------
*/
import React, { useState } from 'react';
import LandingPage from './LandingPage';
import MediScribeApp from './MediScribeApp';

export default function App() {
  const [showApp, setShowApp] = useState(false);

  const handleEnterApp = () => {
    setShowApp(true);
  };

  return (
    <div>
      {showApp ? <MediScribeApp /> : <LandingPage onEnter={handleEnterApp} />}
    </div>
  );
}
