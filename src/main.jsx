import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { MindlyProvider } from './context/MindlyContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MindlyProvider>
      <App />
    </MindlyProvider>
  </React.StrictMode>
);
