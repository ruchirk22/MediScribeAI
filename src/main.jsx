/*
------------------------------------------------------------------
File: src/main.jsx
Description: This is the main entry point of the application.
ClerkProvider has been removed for a standalone setup.
------------------------------------------------------------------
*/
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);