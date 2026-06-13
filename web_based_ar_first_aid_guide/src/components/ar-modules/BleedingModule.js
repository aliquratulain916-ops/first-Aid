import React, { useState, useEffect, useRef } from "react";
import "aframe";
import "webxr-polyfill";
import "./BleedingModule.css";
import { useNavigate } from "react-router-dom";
import BleedingAR from "./BleedingAR";

const BleedingModule = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isARActive, setIsARActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [bleedingType, setBleedingType] = useState("minor"); // minor, major, arterial
  const [bodyPart, setBodyPart] = useState("arm"); // arm, leg, head, torso
  const sceneRef = useRef(null);

  const bleedingSteps = {
    minor: [
      {
        number: 1,
        title: "Clean Your Hands",
        instruction: "Wash hands thoroughly with soap and water or use hand sanitizer if available.",
        duration: "1 minute",
        severity: "mild",
        color: "#0099FF",
      },
      {
        number: 2,
        title: "Apply Direct Pressure",
        instruction: "Use clean cloth or gauze. Apply firm, direct pressure on the wound with palm.",
        duration: "5-10 minutes",
        severity: "mild",
        color: "#FF6666",
      },
      {
        number: 3,
        title: "Clean the Wound",
        instruction: "Rinse with clean running water. Remove debris with sterile tweezers if needed.",
        duration: "3-5 minutes",
        severity: "mild",
        color: "#0099FF",
      },
      {
        number: 4,
        title: "Apply Antibiotic Ointment",
        instruction: "Apply thin layer of antibiotic ointment if available to prevent infection.",
        duration: "2 minutes",
        severity: "mild",
        color: "#FF99CC",
      },
      {
        number: 5,
        title: "Cover with Bandage",
        instruction: "Use sterile bandage or adhesive strip. Change daily or when wet.",
        duration: "3 minutes",
        severity: "mild",
        color: "#FFFFFF",
      },
    ],
    major: [
      {
        number: 1,
        title: "Call Emergency Immediately",
        instruction: "Dial 1122 or have someone call while you provide first aid.",
        duration: "Immediately",
        severity: "moderate",
        color: "#FF0000",
      },
      {
        number: 2,
        title: "Apply Direct Pressure",
        instruction: "Use both hands if needed. Apply firm pressure directly on wound.",
        duration: "Continuous",
        severity: "moderate",
        color: "#FF3333",
      },
      {
        number: 3,
        title: "Elevate the Wound",
        instruction: "Raise injured area above heart level if no fractures suspected.",
        duration: "Continuous",
        severity: "moderate",
        color: "#2196F3",
      },
      {
        number: 4,
        title: "Add More Layers",
        instruction: "If blood soaks through, add more cloth on top. DO NOT remove original dressing.",
        duration: "As needed",
        severity: "moderate",
        color: "#8B4513",
      },
      {
        number: 5,
        title: "Monitor Vital Signs",
        instruction: "Check breathing and consciousness. Be prepared for shock symptoms.",
        duration: "Continuous",
        severity: "moderate",
        color: "#FF9800",
      },
    ],
    arterial: [
      {
        number: 1,
        title: "LIFE-THREATENING EMERGENCY",
        instruction: "Call 1122 immediately! Arterial bleeding pumps with heartbeat.",
        duration: "IMMEDIATE",
        severity: "severe",
        color: "#FF0000",
      },
      {
        number: 2,
        title: "Apply Extreme Pressure",
        instruction: "Use heel of hand or both hands. Apply maximum pressure on wound.",
        duration: "Continuous",
        severity: "severe",
        color: "#FF3300",
      },
      {
        number: 3,
        title: "Pressure Points (If Trained)",
        instruction: "If direct pressure fails, apply pressure to artery between wound and heart.",
        duration: "Continuous",
        severity: "severe",
        color: "#FF6600",
      },
      {
        number: 4,
        title: "Tourniquet Application",
        instruction: "ONLY if trained and bleeding uncontrolled. Place 2-3 inches above wound.",
        duration: "Last Resort",
        severity: "severe",
        color: "#8B0000",
      },
      {
        number: 5,
        title: "Treat for Shock",
        instruction: "Keep person warm, lying down, elevate legs unless head/neck injury.",
        duration: "Continuous",
        severity: "severe",
        color: "#FF9800",
      },
    ],
  };

  const getStepARConfig = (step, type) => {
    const configs = {
      minor: {
        1: {
          type: "cleanHands",
          icon: "🧼",
          color: "#0099FF",
          position: "hands",
          animation: "wash",
          guideText: "Clean hands first",
          model: "cleanHands",
          scale: 0.5,
        },
        2: {
          type: "pressure",
          icon: "✋",
          color: "#FF6666",
          position: "wound",
          animation: "press",
          guideText: "Apply direct pressure",
          model: "pressure",
          scale: 0.6,
        },
        3: {
          type: "cleanWound",
          icon: "💧",
          color: "#0099FF",
          position: "wound",
          animation: "flow",
          guideText: "Clean wound with water",
          model: "cleanWound",
          scale: 0.5,
        },
        4: {
          type: "ointment",
          icon: "💊",
          color: "#FF99CC",
          position: "wound",
          animation: "apply",
          guideText: "Apply antibiotic ointment",
          model: "ointment",
          scale: 0.4,
        },
        5: {
          type: "bandage",
          icon: "🩹",
          color: "#FFFFFF",
          position: "wound",
          animation: "wrap",
          guideText: "Cover with bandage",
          model: "bandage",
          scale: 0.6,
        },
      },
      major: {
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
          type: "firmPressure",
          icon: "✋✋",
          color: "#FF3333",
          position: "wound",
          animation: "pressFirm",
          guideText: "Apply firm pressure",
          model: "firmPressure",
          scale: 0.7,
        },
        3: {
          type: "elevate",
          icon: "⬆️",
          color: "#2196F3",
          position: "wound",
          animation: "elevate",
          guideText: "Elevate wound",
          model: "elevate",
          scale: 0.5,
        },
        4: {
          type: "addLayers",
          icon: "➕",
          color: "#8B4513",
          position: "wound",
          animation: "layer",
          guideText: "Add more layers if soaked",
          model: "addLayers",
          scale: 0.6,
        },
        5: {
          type: "monitor",
          icon: "📊",
          color: "#FF9800",
          position: "chest",
          animation: "monitor",
          guideText: "Monitor vital signs",
          model: "monitor",
          scale: 0.5,
        },
      },
      arterial: {
        1: {
          type: "arterialEmergency",
          icon: "💥",
          color: "#FF0000",
          position: "center",
          animation: "pulseEmergency",
          guideText: "ARTERIAL EMERGENCY",
          model: "arterialEmergency",
          scale: 0.7,
        },
        2: {
          type: "extremePressure",
          icon: "🖐️",
          color: "#FF3300",
          position: "wound",
          animation: "pressExtreme",
          guideText: "MAXIMUM PRESSURE",
          model: "extremePressure",
          scale: 0.8,
        },
        3: {
          type: "pressurePoint",
          icon: "📍",
          color: "#FF6600",
          position: "pressurePoint",
          animation: "pulse",
          guideText: "Pressure point if trained",
          model: "pressurePoint",
          scale: 0.5,
        },
        4: {
          type: "tourniquet",
          icon: "🎗️",
          color: "#8B0000",
          position: "aboveWound",
          animation: "tighten",
          guideText: "Tourniquet (if trained)",
          model: "tourniquet",
          scale: 0.6,
        },
        5: {
          type: "shockTreatment",
          icon: "🌡️",
          color: "#FF9800",
          position: "center",
          animation: "warm",
          guideText: "Treat for shock",
          model: "shockTreatment",
          scale: 0.5,
        },
      },
    };
    return configs[type][step] || configs[type][1];
  };

  const bodyParts = [
    { id: "arm", name: "Arm", icon: "💪", pressurePoint: "brachial" },
    { id: "leg", name: "Leg", icon: "🦵", pressurePoint: "femoral" },
    { id: "head", name: "Head/Neck", icon: "🧠", pressurePoint: "carotid" },
    { id: "torso", name: "Torso", icon: "👕", pressurePoint: "subclavian" },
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
          "AR Mode Activated for Bleeding Control!\n\nFor best experience:\n1. Position camera to see affected body part\n2. Follow AR overlays for pressure application\n3. Practice hand positioning on simulated wounds"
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
    const currentSteps = bleedingSteps[bleedingType];
    speakInstruction(currentSteps[step - 1].instruction);

    return () => {
      stopSpeaking();
    };
  }, [step, bleedingType]);

  const currentSteps = bleedingSteps[bleedingType];
  const currentStep = currentSteps[step - 1];
  const arConfig = getStepARConfig(step, bleedingType);

  return (
    <div className="bleeding-module">
      <div className="module-header">
        <button className="btn-back" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
        <h2>🩸 Bleeding Control Guide</h2>
        <p className="module-subtitle">Pressure application and wound management - AR Guided</p>
      </div>

      {/* Bleeding Type Selection */}
      <div className="bleeding-selection">
        <h4>Select Bleeding Type:</h4>
        <div className="type-buttons">
          <button
            className={bleedingType === "minor" ? "active" : ""}
            onClick={() => {
              setBleedingType("minor");
              setStep(1);
            }}
          >
            🟢 Minor Bleeding
            <span className="type-desc">(Small cut, scrapes)</span>
          </button>
          <button
            className={bleedingType === "major" ? "active" : ""}
            onClick={() => {
              setBleedingType("major");
              setStep(1);
            }}
          >
            🟡 Major Bleeding
            <span className="type-desc">(Deep wound, significant blood loss)</span>
          </button>
          <button
            className={bleedingType === "arterial" ? "active" : ""}
            onClick={() => {
              setBleedingType("arterial");
              setStep(1);
            }}
          >
            🔴 Arterial Bleeding
            <span className="type-desc">(Life-threatening, pumps with heartbeat)</span>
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
                {bleedingType === "arterial" && (
                  <span className="pressure-point">({part.pressurePoint})</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ar-container">
        {!isARActive ? (
          <div className="ar-prompt">
            <div className="bleeding-icon">🩸</div>
            <h3>Enable AR for Bleeding Control</h3>
            <p>Visualize pressure points and proper bandaging techniques</p>
            <button className="btn-ar-start" onClick={startAR}>
              Start AR Experience
            </button>
            <div className="ar-tips">
              <p>
                💡 <strong>Bleeding Identification:</strong>
              </p>
              <p>• Minor: Slow oozing, small amount</p>
              <p>• Major: Steady flow, significant amount</p>
              <p>• Arterial: Bright red, spurts with heartbeat</p>
            </div>
          </div>
        ) : (
          <>
            <div
              className="ar-camera-feed"
              style={{ width: "100%", height: "800px" }}
            >
              <BleedingAR
                currentStep={step}
                arConfig={arConfig}
                bleedingType={bleedingType}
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
                <small>
                  Body Part: {bodyParts.find((p) => p.id === bodyPart)?.name}
                </small>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="instructions-panel">
        <div className="step-indicator">
          <div className="step-header">
            <span className="current-step">
              Step {step} of {currentSteps.length} ({bleedingType} bleeding)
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
          {bleedingType === "arterial" && (
            <div className="arterial-alert">
              ⚠️ <strong>LIFE-THREATENING:</strong> Arterial bleeding can cause
              death in minutes! Call emergency immediately!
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
            const stepConfig = getStepARConfig(s.number, bleedingType);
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
              "🚨 BLEEDING EMERGENCY PROTOCOL:\n\n1. Call 1122 immediately for major/arterial bleeding\n2. Apply DIRECT PRESSURE on wound\n3. Elevate injured area above heart\n4. DO NOT remove soaked dressings - add more on top\n5. Monitor for shock symptoms\n6. If arterial: Apply pressure to artery between wound and heart\n7. Tourniquet ONLY if trained and bleeding uncontrolled"
            )
          }
        >
          🚨 Bleeding Emergency Protocol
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
        <h4>⚠️ BLEEDING CONTROL SAFETY</h4>
        <p>
          <strong>DO:</strong> Apply direct pressure, Elevate wound, Call
          emergency for severe bleeding, Use clean materials, Wash hands first
        </p>
        <p>
          <strong>DO NOT:</strong> Remove embedded objects, Use tourniquet
          unless trained, Apply ice directly to wound, Use herbal remedies,
          Remove original soaked dressing
        </p>
        <p>
          <strong>When to Seek Medical Care:</strong> Bleeding doesn't stop
          after 10 minutes, Signs of infection, Embedded object, Animal/human
          bite, Deep puncture wounds
        </p>
        <p>
          <strong>Source:</strong> American Red Cross & Stop the Bleed Campaign
          Guidelines
        </p>
      </div>

      <div className="bleeding-comparison">
        <h4>📊 Bleeding Type Comparison</h4>
        <div className="comparison-grid">
          <div className="comparison-item">
            <h5>🟢 Minor Bleeding</h5>
            <p>• Slow oozing</p>
            <p>• Small amount</p>
            <p>• Home treatable</p>
            <p>• Usually stops with pressure</p>
          </div>
          <div className="comparison-item">
            <h5>🟡 Major Bleeding</h5>
            <p>• Steady flow</p>
            <p>• Significant loss</p>
            <p>• Medical care needed</p>
            <p>• May cause shock</p>
          </div>
          <div className="comparison-item">
            <h5>🔴 Arterial Bleeding</h5>
            <p>• Bright red spurts</p>
            <p>• Life-threatening</p>
            <p>• EMERGENCY</p>
            <p>• Requires immediate pressure</p>
          </div>
        </div>
      </div>

      <div className="pressure-points-info">
        <h4>📍 Major Pressure Points</h4>
        <div className="pressure-grid">
          <div className="pressure-item">
            <h5>Brachial Artery</h5>
            <p>• Inner upper arm</p>
            <p>• For arm bleeding</p>
            <p>• Press against bone</p>
          </div>
          <div className="pressure-item">
            <h5>Femoral Artery</h5>
            <p>• Groin area</p>
            <p>• For leg bleeding</p>
            <p>• Use heel of hand</p>
          </div>
          <div className="pressure-item">
            <h5>Carotid Artery</h5>
            <p>• Side of neck</p>
            <p>• For head/neck bleeding</p>
            <p>• EXTREME CAUTION</p>
          </div>
          <div className="pressure-item">
            <h5>Subclavian Artery</h5>
            <p>• Collarbone area</p>
            <p>• For torso/armpit bleeding</p>
            <p>• Medical personnel only</p>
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

export default BleedingModule;