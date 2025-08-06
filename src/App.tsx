import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <h1>Policy Management System</h1>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/acknowledgments" element={<Acknowledgments />} />
            <Route path="/templates" element={<Templates />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Dashboard() {
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome to Policy Management System</p>
    </div>
  );
}

function Policies() {
  return (
    <div>
      <h2>Policies</h2>
      <p>Policy management page</p>
    </div>
  );
}

function Acknowledgments() {
  return (
    <div>
      <h2>Acknowledgments</h2>
      <p>Acknowledgment management page</p>
    </div>
  );
}

function Templates() {
  return (
    <div>
      <h2>Templates</h2>
      <p>Template management page</p>
    </div>
  );
}

export default App;
