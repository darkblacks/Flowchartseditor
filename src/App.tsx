import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardEditor } from './pages/DashboardEditor';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/editor" element={<DashboardEditor />} />
        <Route path="/" element={<Navigate to="/editor" replace />} />
      </Routes>
    </Router>
  );
}
