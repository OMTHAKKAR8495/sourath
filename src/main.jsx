import React from 'react';
import ReactDOM from 'react-dom/client';
import '../assets/css/fluent-warm.css';
import '../assets/js/error-handler.js';
import '../assets/js/validation.js';
import '../assets/js/store.js';
import '../assets/js/app.js';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
