import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import HomePage from './pages/HomePage';
import CPRModule from './components/ar-modules/CPRModule';
import ChokingModule from './components/ar-modules/ChokingModule';
import BurnsModule from './components/ar-modules/BurnsModule';
import BleedingModule from './components/ar-modules/BleedingModule';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cpr" element={<CPRModule />} />
          <Route path="/choking" element={<ChokingModule />} />
          <Route path="/burns" element={<BurnsModule />} />
          <Route path="/bleeding" element={<BleedingModule />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;