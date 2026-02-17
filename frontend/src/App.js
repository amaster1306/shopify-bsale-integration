import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppBridgeProvider } from './providers/AppBridgeProvider';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Settings from './pages/Settings';
import BsaleConnect from './pages/BsaleConnect';
import './App.css';

function App() {
  return (
    <Router>
      <AppBridgeProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/connect-bsale" element={<BsaleConnect />} />
        </Routes>
      </AppBridgeProvider>
    </Router>
  );
}

export default App;