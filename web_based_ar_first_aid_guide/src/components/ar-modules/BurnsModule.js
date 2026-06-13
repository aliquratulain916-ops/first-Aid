import React, { useState, useEffect, useRef } from "react";
import "aframe";
import "webxr-polyfill";
import "./BurnsModule.css";
import { useNavigate } from "react-router-dom";
import BurnsAR from "./BurnsAR";

const BurnsModule = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isARActive, setIsARActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [burnDegree, setBurnDegree] = useState("first"); // first, second, third
  const [bodyPart, setBodyPart] = useState("arm"); // arm, leg, chest, face
  const sceneRef = useRef(null);

  const burnSteps = {
    first: [
      {
        number: 1,
        title: "Stop Burning Process",
        instruction: "Remove person from heat source. Remove any smoldering clothing or jewelry carefully.",
        duration: "Immediately",
        severity: "mild",
        color: "#FF6600",
      },
      {
        number: 2,
        title: "Cool the Burn",
        instruction: "Hold under cool (not cold) running water for 10-15 minutes. Do NOT use ice.",
        duration: "10-15 minutes",
        severity: "mild",
        color: "#0099FF",
      },
      {
        number: 3,
        title: "Protect the Burn",
        instruction: "Cover with sterile non-stick dressing or clean cloth. Do NOT break blisters.",
        duration: "5 minutes",
        severity: "mild",
        color: "#66CC66",
      },
      {
        number: 4,
        title: "Assess Need for Medical Care",
        instruction: "If burn is larger than 3 inches, on face/hands/feet, or is deep, seek medical help.",
        duration: "Assessment",
        severity: "mild",
        color: "#FF0000",
      },
    ],
    second: [
      {
        number: 1,
        title: "Stop Burning & Cool",
        instruction: "Remove from heat source. Cool with running water for 15-20 minutes.",
        duration: "15-20 minutes",
        severity: "moderate",
        color: "#FF3300",
      },
      {
        number: 2,
        title: "Do NOT Break Blisters",
        instruction: "Blisters protect underlying skin. Breaking increases infection risk.",
        duration: "Important",
        severity: "moderate",
        color: "#FFFF00",
      },
      {
        number: 3,
        title: "Apply Antibiotic Ointment",
        instruction: "After cooling, apply thin layer of antibiotic ointment if available.",
        duration: "5 minutes",
        severity: "moderate",
        color: "#FF99CC",
      },
      {
        number: 4,
        title: "Cover with Sterile Dressing",
        instruction: "Use non-stick sterile dressing. Change daily or when wet.",
        duration: "5 minutes",
        severity: "moderate",
        color: "#FFFFFF",
      },
      {
        number: 5,
        title: "Seek Medical Attention",
        instruction: "2nd degree burns usually require medical evaluation, especially if large.",
        duration: "Immediately",
        severity: "moderate",
        color: "#FF0000",
      },
    ],
    third: [
      {
        number: 1,
        title: "Call Emergency Immediately",
        instruction: "Dial 1122. Third-degree burns are medical emergencies.",
        duration: "Immediately",
        severity: "severe",
        color: "#FF0000",
      },
      {
        number: 2,
        title: "Do NOT Remove Clothing",
        instruction: "If clothing is stuck to burn, leave it. Removing can cause more damage.",
        duration: "Important",
        severity: "severe",
        color: "#8B4513",
      },
      {
        number: 3,
        title: "Do NOT Apply Water",
        instruction: "For third-degree burns, do NOT apply water. Cover with dry sterile dressing.",
        duration: "Important",
        severity: "severe",
        color: "#333333",
      },
      {
        number: 4,
        title: "Elevate Burned Area",
        instruction: "If possible, elevate burned area above heart level to reduce swelling.",
        duration: "Continuous",
        severity: "severe",
        color: "#2196F3",
      },
      {
        number: 5,
        title: "Monitor Breathing",
        instruction: "Check airway and breathing. Be prepared for CPR if needed.",
        duration: "Continuous",
        severity: "severe",
        color: "#FF9800",
      },
    ],
  };

  const getStepARConfig = (step, degree) => {
    const configs = {
      first: {
        1: {
          type: "stop",
          icon: "🛑",
          color: "#FF6600",
          position: "affectedArea",
          animation: "pulse",
          guideText: "Remove from heat source",
          model: "stop",
          scale: 0.4,
        },
        2: {
          type: "cool",
          icon: "💧",
          color: "#0099FF",
          position: "affectedArea",
          animation: "flow",
          guideText: "Cool with running water",
          model: "water",
          scale: 0.5,
        },
        3: {
          type: "protect",
          icon: "🩹",
          color: "#66CC66",
          position: "affectedArea",
          animation: "cover",
          guideText: "Cover with dressing",
          model: "dressing",
          scale: 0.6,
        },
        4: {
          type: "assess",
          icon: "📋",
          color: "#FF0000",
          position: "center",
          animation: "scan",
          guideText: "Assess need for medical care",
          model: "assess",
          scale: 0.5,
        },
      },
      second: {
        1: {
          type: "stopCool",
          icon: "🛑💧",
          color: "#FF3300",
          position: "affectedArea",
          animation: "pulse",
          guideText: "Stop and cool burn",
          model: "stopCool",
          scale: 0.5,
        },
        2: {
          type: "blisters",
          icon: "🟡",
          color: "#FFFF00",
          position: "affectedArea",
          animation: "float",
          guideText: "Do NOT break blisters",
          model: "blisters",
          scale: 0.6,
        },
        3: {
          type: "ointment",
          icon: "💊",
          color: "#FF99CC",
          position: "affectedArea",
          animation: "apply",
          guideText: "Apply antibiotic ointment",
          model: "ointment",
          scale: 0.4,
        },
        4: {
          type: "dressing",
          icon: "🩹",
          color: "#FFFFFF",
          position: "affectedArea",
          animation: "wrap",
          guideText: "Cover with sterile dressing",
          model: "dressing",
          scale: 0.6,
        },
        5: {
          type: "medical",
          icon: "🏥",
          color: "#FF0000",
          position: "center",
          animation: "alert",
          guideText: "Seek medical attention",
          model: "medical",
          scale: 0.5,
        },
      },
      third: {
        1: {
          type: "emergency",
          icon: "🚨",
          color: "#FF0000",
          position: "center",
          animation: "emergency",
          guideText: "Call 1122 immediately",
          model: "emergency",
          scale: 0.6,
        },
        2: {
          type: "clothing",
          icon: "👕",
          color: "#8B4513",
          position: "affectedArea",
          animation: "stay",
          guideText: "Do NOT remove clothing",
          model: "clothing",
          scale: 0.5,
        },
        3: {
          type: "nowater",
          icon: "🚫💧",
          color: "#333333",
          position: "affectedArea",
          animation: "forbidden",
          guideText: "Do NOT apply water",
          model: "nowater",
          scale: 0.5,
        },
        4: {
          type: "elevate",
          icon: "⬆️",
          color: "#2196F3",
          position: "affectedArea",
          animation: "elevate",
          guideText: "Elevate burned area",
          model: "elevate",
          scale: 0.5,
        },
        5: {
          type: "monitor",
          icon: "📊",
          color: "#FF9800",
          position: "chest",
          animation: "monitor",
          guideText: "Monitor breathing",
          model: "monitor",
          scale: 0.5,
        },
      },
    };
    return configs[degree][step] || configs[degree][1];
  };

  const bodyParts = [
    { id: "arm", name: "Arm", icon: "💪" },
    { id: "leg", name: "Leg", icon: "🦵" },
    { id: "chest", name: "Chest", icon: "👕" },
    { id: "face", name: "Face", icon: "👁️" },
  ];

  const startAR = () => {
    if (
      navigator.xr ||
      navigator.userAgent.includes("Chrome") ||
      navigator.userAgent.includes("Safari")
    ) {
      setIsARActive(true);
      setTimeout(() => {
        alert(
          "AR Mode Activated for Burns Treatment!\n\nFor best experience:\n1. Position camera to see affected body part\n2. Follow AR overlays for treatment guidance\n3. Keep good lighting for accurate detection"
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
    const currentSteps = burnSteps[burnDegree];
    speakInstruction(currentSteps[step - 1].instruction);

    return () => {
      stopSpeaking();
    };
  }, [step, burnDegree]);

  const currentSteps = burnSteps[burnDegree];
  const currentStep = currentSteps[step - 1];
  const arConfig = getStepARConfig(step, burnDegree);

  return (
    <div className="burns-module">
      <div className="module-header">
        <button className="btn-back" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
        <h2>🔥 Burns Treatment Guide</h2>
        <p className="module-subtitle">AR-guided treatment for different burn degrees</p>
      </div>

      {/* Burn Degree Selection */}
      <div className="burn-selection">
        <h4>Select Burn Degree:</h4>
        <div className="degree-buttons">
          <button
            className={burnDegree === "first" ? "active" : ""}
            onClick={() => {
              setBurnDegree("first");
              setStep(1);
            }}
          >
            🔴 First Degree
            <span className="degree-desc">(Superficial - Redness)</span>
          </button>
          <button
            className={burnDegree === "second" ? "active" : ""}
            onClick={() => {
              setBurnDegree("second");
              setStep(1);
            }}
          >
            🟡 Second Degree
            <span className="degree-desc">(Blisters - Partial Thickness)</span>
          </button>
          <button
            className={burnDegree === "third" ? "active" : ""}
            onClick={() => {
              setBurnDegree("third");
              setStep(1);
            }}
          >
            ⚫ Third Degree
            <span className="degree-desc">(Full Thickness - Medical Emergency)</span>
          </button>
        </div>

        {/* Body Part Selection */}
        <div className="bodypart-selection">
          <h4>Select Affected Body Part:</h4>
          <div className="bodypart-buttons">
            {bodyParts.map((part) => (
              <button
                key={part.id}
                className={bodyPart === part.id ? "active" : ""}
                onClick={() => setBodyPart(part.id)}
              >
                {part.icon} {part.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ar-container">
        {!isARActive ? (
          <div className="ar-prompt">
            <div className="burn-icon">🔥</div>
            <h3>Enable AR for Burns Treatment</h3>
            <p>Visualize burn degrees and proper treatment techniques on body</p>
            <button className="btn-ar-start" onClick={startAR}>
              Start AR Experience
            </button>
            <div className="ar-tips">
              <p>
                💡 <strong>Burn Identification:</strong>
              </p>
              <p>• 1st Degree: Red, painful, no blisters</p>
              <p>• 2nd Degree: Blisters, swelling, severe pain</p>
              <p>• 3rd Degree: White/black leathery, little pain</p>
            </div>
          </div>
        ) : (
          <>
            <div className="ar-camera-feed" style={{ width: "100%", height: "800px" }}>
              <BurnsAR
                currentStep={step}
                arConfig={arConfig}
                burnDegree={burnDegree}
                bodyPart={bodyPart}
              />
            </div>

            <div
              className="ar-step-info"
              style={{ borderLeft: `4px solid ${arConfig.color}` }}
            >
              <div className="ar-step-icon">{arConfig.icon}</div>
              <div className="ar-step-content">
                <h4>
                  Step {step}: {currentStep.title}
                </h4>
                <p>{arConfig.guideText}</p>
                <small>Body Part: {bodyParts.find(p => p.id === bodyPart)?.name}</small>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="instructions-panel">
        <div className="step-indicator">
          <div className="step-header">
            <span className="current-step">
              Step {step} of {currentSteps.length} ({burnDegree} degree)
            </span>
            <span className="step-duration">⏱️ {currentStep.duration}</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{
                width: `${(step / currentSteps.length) * 100}%`,
                backgroundColor: arConfig.color,
              }}
            ></div>
          </div>
        </div>

        <div
          className="current-instruction"
          style={{ borderLeft: `4px solid ${arConfig.color}` }}
        >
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
          {burnDegree === "third" && step === 1 && (
            <div className="emergency-alert">
              🚨 <strong>MEDICAL EMERGENCY:</strong> Third-degree burns require
              immediate professional medical care!
            </div>
          )}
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
            onClick={() =>
              setStep((prev) => Math.min(currentSteps.length, prev + 1))
            }
            disabled={step === currentSteps.length}
          >
            Next Step ▶
          </button>
        </div>

        <div className="steps-list">
          {currentSteps.map((s) => {
            const stepConfig = getStepARConfig(s.number, burnDegree);
            return (
              <div
                key={s.number}
                className={`step-item ${step === s.number ? "active" : ""}`}
                onClick={() => setStep(s.number)}
                style={
                  step === s.number
                    ? {
                        borderLeft: `4px solid ${stepConfig.color}`,
                        backgroundColor: `${stepConfig.color}15`,
                      }
                    : {}
                }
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
              "🚨 BURNS EMERGENCY PROTOCOL:\n\n1. Call 1122 immediately for 3rd degree burns\n2. Remove from heat source\n3. Cool with water (1st & 2nd degree only)\n4. Do NOT apply ice, butter, or ointments to severe burns\n5. Cover with sterile dressing\n6. Elevate burned area\n7. Monitor breathing and consciousness"
            )
          }
        >
          🚨 Burn Emergency Protocol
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
        <h4>⚠️ BURNS TREATMENT SAFETY</h4>
        <p>
          <strong>DO:</strong> Cool with running water, Cover with sterile
          dressing, Seek medical help for severe burns, Elevate burned area
        </p>
        <p>
          <strong>DO NOT:</strong> Use ice, Break blisters, Apply butter/ointment
          to severe burns, Remove stuck clothing
        </p>
        <p>
          <strong>When to Seek Medical Care:</strong> Burns on face/hands/feet,
          Larger than 3 inches, 3rd degree burns, Chemical/electrical burns,
          Difficulty breathing
        </p>
        <p>
          <strong>Source:</strong> American Burn Association & Red Cross
          Guidelines
        </p>
      </div>

      <div className="burn-comparison">
        <h4>📊 Burn Degree Comparison</h4>
        <div className="comparison-grid">
          <div className="comparison-item">
            <h5>1st Degree</h5>
            <p>• Redness, pain</p>
            <p>• No blisters</p>
            <p>• Superficial</p>
            <p>• Heals in 3-6 days</p>
          </div>
          <div className="comparison-item">
            <h5>2nd Degree</h5>
            <p>• Blisters, swelling</p>
            <p>• Severe pain</p>
            <p>• Partial thickness</p>
            <p>• Heals in 2-3 weeks</p>
          </div>
          <div className="comparison-item">
            <h5>3rd Degree</h5>
            <p>• White/black leathery</p>
            <p>• Little pain</p>
            <p>• Full thickness</p>
            <p>• Requires skin graft</p>
          </div>
        </div>
      </div>

      <div className="device-support">
        <p>
          <strong>📱 Supported Devices:</strong> Chrome (Android), Safari (iOS),
          Edge (Windows)
        </p>
        <p>
          <strong>🌐 Requirements:</strong> Camera access, WebGL support, Good
          lighting
        </p>
      </div>
    </div>
  );
};

export default BurnsModule;