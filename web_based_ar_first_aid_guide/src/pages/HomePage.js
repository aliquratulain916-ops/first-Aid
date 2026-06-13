import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/main.css';

const HomePage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  const scenarios = [
    { 
      id: 'cpr', 
      name: 'CPR Guide', 
      icon: '❤️', 
      color: '#dc3545',
      description: 'Cardiopulmonary resuscitation with AR hand placement guidance'
    },
    { 
      id: 'choking', 
      name: 'Choking Relief', 
      icon: '😷', 
      color: '#fd7e14',
      description: 'Heimlich maneuver and back blow techniques'
    },
    { 
      id: 'burns', 
      name: 'Burns Treatment', 
      icon: '🔥', 
      color: '#ffc107',
      description: 'First, second, and third-degree burn care'
    },
    { 
      id: 'bleeding', 
      name: 'Bleeding Control', 
      icon: '💉', 
      color: '#dc3545',
      description: 'Pressure application and wound management'
    }
  ];

  const features = [
    { icon: '📱', title: 'No Installation', desc: 'Works directly in browser' },
    { icon: '🏥', title: 'Medical Accuracy', desc: 'Red Cross & WHO guidelines' },
    { icon: '🗣️', title: 'Voice Guidance', desc: 'Step-by-step audio instructions' },
    { icon: '🎯', title: 'Interactive Learning', desc: 'AR-enhanced training' }
  ];

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading AR First Aid Guide...</p>
      </div>
    );
  }

  // Handle scenario click
  const handleScenarioClick = (scenarioId) => {
    if (scenarioId === 'cpr') {
      navigate('/cpr');
    } else if (scenarioId === 'choking') {
      navigate('/choking');
    } else if (scenarioId === 'burns') {
      navigate('/burns');
    } else if (scenarioId === 'bleeding') {
      navigate('/bleeding');
    }
  };

  return (
    <div className="home-page fade-in">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="badge">FINAL YEAR PROJECT</div>
            <h1 className="hero-title">
              <span className="gradient-text">AR First Aid</span> Guide
            </h1>
            <p className="hero-subtitle">
              Life-saving instructions through Augmented Reality. 
              No app installation required – accessible anytime, anywhere.
            </p>
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-number">4</span>
                <span className="stat-label">Emergency Scenarios</span>
              </div>
              <div className="stat">
                <span className="stat-number">100%</span>
                <span className="stat-label">Web Based</span>
              </div>
              <div className="stat">
                <span className="stat-number">24/7</span>
                <span className="stat-label">Accessible</span>
              </div>
            </div>
          </div>
          <div className="hero-image">
            <div className="phone-mockup">
              <div className="phone-screen">
                <div className="ar-demo">
                  <div className="pulse-ring"></div>
                  <div className="pulse-ring delay-1"></div>
                  <div className="pulse-ring delay-2"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Scenarios Section */}
      <section className="scenarios-section">
        <div className="container">
          <div className="section-header">
            <h2>Emergency Scenarios</h2>
            <p>Select a scenario to start interactive AR guidance</p>
          </div>
          
          <div className="scenarios-grid">
            {scenarios.map(scenario => (
              <div 
                key={scenario.id} 
                className="scenario-card"
                style={{ '--card-color': scenario.color }}
                onClick={() => handleScenarioClick(scenario.id)}
              >
                <div className="card-header">
                  <div className="card-icon" style={{ color: scenario.color, fontSize: '2.5rem' }}>
                    {scenario.icon}
                  </div>
                  <span className="card-badge">AR Ready</span>
                </div>
                <h3>{scenario.name}</h3>
                <p>{scenario.description}</p>
                <button className="card-button">
                  Start Guide <span style={{ marginLeft: '8px' }}>→</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose Our Solution?</h2>
            <p>Combining cutting-edge technology with medical expertise</p>
          </div>
          
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon" style={{ fontSize: '2.5rem' }}>{feature.icon}</div>
                <h4>{feature.title}</h4>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Save Lives?</h2>
            <p>Experience the future of first aid training with our AR-powered guide</p>
            <div className="cta-buttons">
              <button className="cta-button primary" onClick={() => navigate('/cpr')}>
                Try CPR Module
              </button>
              <button className="cta-button secondary" onClick={() => navigate('/choking')}>
                Try Choking Module
              </button>
              <button className="cta-button tertiary" onClick={() => navigate('/burns')}>
                Try Burns Module
              </button>
              <button className="cta-button quaternary" onClick={() => navigate('/bleeding')}>
                Try Bleeding Module
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="main-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-logo">
              <h3>AR First Aid Guide</h3>
              <p>BS Computer Science - Final Year Project</p>
              <p className="version">Version 4.0 | All 4 Modules Live</p>
            </div>
            <div className="footer-info">
              <p>Iqra University | Department of Computer Science</p>
              <p>Spring/Summer 2022 | Supervisor: Ms. Sophia Ajaz</p>
              <p className="copyright">© 2024 AR First Aid Guide. All rights reserved.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;