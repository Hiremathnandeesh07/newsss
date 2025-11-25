import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import TopicPage from './pages/TopicPage';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/category/:category" element={<LandingPage />} />
          <Route path="/cluster/:id" element={<TopicPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
