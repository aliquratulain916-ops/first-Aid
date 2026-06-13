import React, { useState, useEffect, useRef } from "react";
import "aframe";
import "webxr-polyfill";
import "./ARModule.css";
import { useNavigate } from "react-router-dom";
import ChestAR from "./ChestAR";

const CPRModule = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isARActive, setIsARActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [font, setFont] = useState(null);
  const sceneRef = useRef(null);

  const steps = [
    {
      number: 1,
      title: "Check Responsiveness",
      instruction: "Tap the person's shoulder and shout 'Are you okay?'",
      duration: "5 seconds",
    },
    {
      number: 2,
      title: "Call Emergency",
      instruction: "Dial 1122 or ask someone to call for help",
      duration: "Immediately",
    },
    {
      number: 3,
      title: "Open Airway",
      instruction: "Tilt head back, lift chin to open airway",
      duration: "3 seconds",
    },
    {
      number: 4,
      title: "Check Breathing",
      instruction: "Look, listen, and feel for breathing (10 seconds)",
      duration: "10 seconds",
    },
    {
      number: 5,
      title: "Start Chest Compressions",
      instruction:
        "Place hands on center of chest, push hard and fast (100-120 per minute)",
      duration: "Continuous",
    },
  ];

  // Utility to get step-specific AR configuration
  const getStepARConfig = (step) => {
    const configs = {
      1: {
        type: "tap",
        icon: "✋",
        color: "#FF9800",
        position: "shoulder",
        animation: "tap",
        guideText: "Tap shoulder and shout",
        model: "hand",
        scale: 0.3,
      },
      2: {
        type: "phone",
        icon: "📞",
        color: "#4CAF50",
        position: "head",
        animation: "ring",
        guideText: "Call 1122",
        model: "phone",
        scale: 0.4,
      },
      3: {
        type: "head",
        icon: "👤",
        color: "#2196F3",
        position: "head",
        animation: "tilt",
        guideText: "Tilt head back",
        model: "head",
        scale: 0.5,
      },
      4: {
        type: "breath",
        icon: "💨",
        color: "#9C27B0",
        position: "mouth",
        animation: "breathe",
        guideText: "Check breathing",
        model: "breath",
        scale: 0.6,
      },
      5: {
        type: "compression",
        icon: "👐",
        color: "#F44336",
        position: "chest",
        animation: "compress",
        guideText: "Push hard & fast",
        model: "hands",
        scale: 0.8,
        compressionRate: "100-120/min",
      },
    };
    return configs[step] || configs[1];
  };

  const startAR = () => {
    if (
      navigator.xr ||
      navigator.userAgent.includes("Chrome") ||
      navigator.userAgent.includes("Safari")
    ) {
      setIsARActive(true);
      setTimeout(() => {
        alert(
          "AR Mode Activated! Point camera at yourself or a mannequin.\n\nFor best experience:\n1. Use Chrome on Android\n2. Ensure good lighting\n3. Keep camera steady"
        );
      }, 500);
    } else {
      alert(
        "WebXR not fully supported in this browser.\n\nTry:\n• Chrome on Android\n• Safari on iOS"
      );
    }
  };

  const speakInstruction = (text) => {
    if ("speechSynthesis" in window) {
      setIsSpeaking(true);
      const speech = new SpeechSynthesisUtterance(text);
      speech.rate = 0.9;
      speech.pitch = 1;
      speech.volume = 1;

      speech.onend = () => setIsSpeaking(false);
      speech.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(speech);
    } else {
      alert("Text-to-speech not supported in this browser.");
    }
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  useEffect(() => {
    // Auto-speak when step changes
    speakInstruction(steps[step - 1].instruction);

    return () => {
      stopSpeaking();
    };
  }, [step]);

  const currentStep = steps[step - 1];
  const arConfig = getStepARConfig(step);

  return (
    <div className="cpr-module">
      <div className="module-header">
        <button className="btn-back" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
        <h2>🧡 CPR (Cardiopulmonary Resuscitation)</h2>
        <p className="module-subtitle">
          Follow AR instructions for life-saving CPR
        </p>
      </div>

      <div className="ar-container">
        {!isARActive ? (
          <div className="ar-prompt">
            <div className="camera-icon">📷</div>
            <h3>Enable AR Camera</h3>
            <p>Point your camera at yourself to start AR guidance</p>
            <button className="btn-ar-start" onClick={startAR}>
              Start AR Experience
            </button>
            <div className="ar-tips">
              <p>
                💡 <strong>Tips:</strong>
              </p>
              <p>• Ensure good lighting</p>
              <p>• Stand 2-3 meters from camera</p>
              <p>• Wear fitted clothing for better tracking</p>
              <p>• Use Chrome on mobile for best experience</p>
            </div>
          </div>
        ) : (
          <>
            <div className="ar-camera-feed" style={{ width: "100%", height: "800px" }}>
              <ChestAR currentStep={step} arConfig={arConfig} />
            </div>
            
            {/* Step Information Overlay */}
            <div className="ar-step-info" style={{ borderLeft: `4px solid ${arConfig.color}` }}>
              <div className="ar-step-icon">{arConfig.icon}</div>
              <div className="ar-step-content">
                <h4>Step {step}: {currentStep.title}</h4>
                <p>{arConfig.guideText}</p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="instructions-panel">
        <div className="step-indicator">
          <div className="step-header">
            <span className="current-step">
              Step {step} of {steps.length}
            </span>
            <span className="step-duration">⏱️ {currentStep.duration}</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ 
                width: `${(step / steps.length) * 100}%`,
                backgroundColor: arConfig.color 
              }}
            ></div>
          </div>
        </div>

        <div className="current-instruction" style={{ borderLeft: `4px solid ${arConfig.color}` }}>
          <div className="instruction-header">
            <h3>{currentStep.title}</h3>
            <button
              className={`btn-audio-small ${isSpeaking ? "speaking" : ""}`}
              onClick={() =>
                isSpeaking
                  ? stopSpeaking()
                  : speakInstruction(currentStep.instruction)
              }
            >
              {isSpeaking ? "🔊 Stop" : "🔈 Repeat"}
            </button>
          </div>
          <p>{currentStep.instruction}</p>
        </div>

        <div className="step-controls">
          <button
            className="btn-step prev"
            onClick={() => setStep((prev) => Math.max(1, prev - 1))}
            disabled={step === 1}
          >
            ◀ Previous Step
          </button>

          <button
            className="btn-step next"
            onClick={() => setStep((prev) => Math.min(steps.length, prev + 1))}
            disabled={step === steps.length}
          >
            Next Step ▶
          </button>
        </div>

        <div className="steps-list">
          {steps.map((s) => {
            const stepConfig = getStepARConfig(s.number);
            return (
              <div
                key={s.number}
                className={`step-item ${step === s.number ? "active" : ""}`}
                onClick={() => setStep(s.number)}
                style={step === s.number ? { 
                  borderLeft: `4px solid ${stepConfig.color}`,
                  backgroundColor: `${stepConfig.color}15` 
                } : {}}
              >
                <span 
                  className="step-number"
                  style={{ backgroundColor: stepConfig.color }}
                >
                  {s.number}
                </span>
                <div className="step-content">
                  <span className="step-title">{s.title}</span>
                  <span className="step-info">{s.duration}</span>
                </div>
                {step === s.number && (
                  <span className="step-current">Current</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="action-buttons">
        <button
          className="btn-emergency"
          onClick={() =>
            alert(
              "📞 Emergency Services: 1122\n\nPlease call immediately if this is a real emergency!"
            )
          }
        >
          🚨 Call Emergency (1122)
        </button>
        <button
          className="btn-reset"
          onClick={() => {
            setStep(1);
            stopSpeaking();
          }}
        >
          🔄 Restart Procedure
        </button>
      </div>

      <div className="safety-notice">
        <h4>⚠️ IMPORTANT SAFETY INFORMATION</h4>
        <p>
          <strong>For Training Purposes Only:</strong> This is a simulation for learning.
        </p>
        <p>
          <strong>In Real Emergency:</strong> Call 1122 immediately before starting CPR.
        </p>
        <p>
          <strong>Compression Guidelines:</strong> Rate: 100-120/min | Depth: 5-6cm | Allow chest recoil
        </p>
        <p>
          <strong>Source:</strong> Based on Red Cross & WHO 2023 Guidelines
        </p>
      </div>

      <div className="device-support">
        <p>
          <strong>📱 Supported Devices:</strong> Chrome (Android), Safari (iOS), Edge (Windows)
        </p>
        <p>
          <strong>🌐 Requirements:</strong> Camera access, WebGL support, Good lighting
        </p>
      </div>
    </div>
  );
};

export default CPRModule;