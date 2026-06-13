import React, { useState, useEffect, useRef } from "react";
import "aframe";
import "webxr-polyfill";
import "./ChokingModule.css";
import { useNavigate } from "react-router-dom";
import ChokingAR from "./ChokingAR";

const ChokingModule = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isARActive, setIsARActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [victimType, setVictimType] = useState('adult');
  const sceneRef = useRef(null);

  const steps = {
    adult: [
      {
        number: 1,
        title: "Identify Choking",
        instruction: "Ask: 'Are you choking?' If person cannot speak, cough, or breathe, proceed immediately.",
        duration: "5 seconds",
      },
      {
        number: 2,
        title: "Call Emergency",
        instruction: "Shout for help. Ask someone to call 1122 immediately.",
        duration: "Immediately",
      },
      {
        number: 3,
        title: "Back Blows (5 Times)",
        instruction: "Stand behind the person. Lean them forward. Give 5 sharp blows between shoulder blades with heel of your hand.",
        duration: "10 seconds",
      },
      {
        number: 4,
        title: "Abdominal Thrusts (5 Times)",
        instruction: "Stand behind person. Make a fist above navel. Grasp fist with other hand. Pull inward and upward.",
        duration: "10 seconds",
      },
      {
        number: 5,
        title: "Continue Until Help Arrives",
        instruction: "Alternate 5 back blows and 5 abdominal thrusts until object is dislodged or person becomes unconscious.",
        duration: "Continuous",
      }
    ],
    child: [
      {
        number: 1,
        title: "Kneel Behind Child",
        instruction: "Kneel behind the child if they are small. For larger child, stand behind as with adult.",
        duration: "5 seconds",
      },
      {
        number: 2,
        title: "Gentler Back Blows",
        instruction: "Use less force for back blows. Support child's chest with other hand.",
        duration: "10 seconds",
      },
      {
        number: 3,
        title: "Child Abdominal Thrusts",
        instruction: "Use less force. Be careful with smaller children.",
        duration: "10 seconds",
      },
      {
        number: 4,
        title: "Check Mouth",
        instruction: "If object visible, remove it with finger sweep. Do NOT do blind finger sweep.",
        duration: "5 seconds",
      },
      {
        number: 5,
        title: "Continue Until Help Arrives",
        instruction: "Keep alternating techniques until object is removed or help arrives.",
        duration: "Continuous",
      }
    ]
  };

  const getStepARConfig = (step, type) => {
    const configs = {
      adult: {
        1: {
          type: "identify",
          icon: "❓",
          color: "#FF0000",
          position: "throat",
          animation: "pulse",
          guideText: "Ask: Are you choking?",
          model: "question",
          scale: 0.4,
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
          type: "backblow",
          icon: "🤚",
          color: "#FF9800",
          position: "upperback",
          animation: "strike",
          guideText: "5 Back Blows",
          model: "hand",
          scale: 0.5,
        },
        4: {
          type: "abdominal",
          icon: "👊",
          color: "#F44336",
          position: "abdomen",
          animation: "thrust",
          guideText: "5 Abdominal Thrusts",
          model: "fist",
          scale: 0.6,
        },
        5: {
          type: "continue",
          icon: "🔄",
          color: "#2196F3",
          position: "center",
          animation: "rotate",
          guideText: "Continue Cycles",
          model: "cycle",
          scale: 0.5,
        },
      },
      child: {
        1: {
          type: "kneel",
          icon: "🧎",
          color: "#9C27B0",
          position: "floor",
          animation: "kneel",
          guideText: "Kneel behind child",
          model: "kneel",
          scale: 0.4,
        },
        2: {
          type: "gentlebackblow",
          icon: "✋",
          color: "#FF9800",
          position: "upperback",
          animation: "gentle",
          guideText: "Gentle back blows",
          model: "hand",
          scale: 0.4,
        },
        3: {
          type: "childabdominal",
          icon: "👊",
          color: "#F44336",
          position: "abdomen",
          animation: "gentlethrust",
          guideText: "Gentle thrusts",
          model: "fist",
          scale: 0.5,
        },
        4: {
          type: "checkmouth",
          icon: "👄",
          color: "#E91E63",
          position: "mouth",
          animation: "check",
          guideText: "Check mouth",
          model: "mouth",
          scale: 0.4,
        },
        5: {
          type: "continue",
          icon: "🔄",
          color: "#2196F3",
          position: "center",
          animation: "rotate",
          guideText: "Continue Cycles",
          model: "cycle",
          scale: 0.5,
        },
      }
    };
    return configs[type][step] || configs[type][1];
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
          "AR Mode Activated for Choking Relief!\n\nFor best experience:\n1. Position camera to see full upper body\n2. Stand behind victim or use mannequin\n3. Follow AR overlays for hand positions"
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
    const currentSteps = steps[victimType];
    speakInstruction(currentSteps[step - 1].instruction);

    return () => {
      stopSpeaking();
    };
  }, [step, victimType]);

  const currentSteps = steps[victimType];
  const currentStep = currentSteps[step - 1];
  const arConfig = getStepARConfig(step, victimType);

  return (
    <div className="choking-module">
      <div className="module-header">
        <button className="btn-back" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
        <h2>😷 Choking Relief Guide</h2>
        <p className="module-subtitle">
          Heimlich Maneuver & Back Blows - AR Guided
        </p>
      </div>

      {/* Victim Type Selection */}
      <div className="victim-selection">
        <h4>Select Victim Type:</h4>
        <div className="victim-buttons">
          <button
            className={victimType === "adult" ? "active" : ""}
            onClick={() => {
              setVictimType("adult");
              setStep(1);
            }}
          >
            👨‍🦰 Adult (12+ years)
          </button>
          <button
            className={victimType === "child" ? "active" : ""}
            onClick={() => {
              setVictimType("child");
              setStep(1);
            }}
          >
            👶 Child (1-12 years)
          </button>
        </div>
      </div>

      <div className="ar-container">
        {!isARActive ? (
          <div className="ar-prompt">
            <div className="camera-icon">📷</div>
            <h3>Enable AR for Choking Relief</h3>
            <p>See AR overlays for correct hand positions and techniques</p>
            <button className="btn-ar-start" onClick={startAR}>
              Start AR Experience
            </button>
            <div className="ar-tips">
              <p>
                💡 <strong>Important:</strong>
              </p>
              <p>• For conscious choking victims only</p>
              <p>• If person becomes unconscious, start CPR</p>
              <p>• Call emergency services first</p>
              <p>• Practice on mannequin, not real person</p>
            </div>
          </div>
        ) : (
          <>
            <div
              className="ar-camera-feed"
              style={{ width: "100%", height: "800px" }}
            >
              <ChokingAR
                currentStep={step}
                arConfig={arConfig}
                victimType={victimType}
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
              </div>
            </div>
          </>
        )}
      </div>

      <div className="instructions-panel">
        <div className="step-indicator">
          <div className="step-header">
            <span className="current-step">
              Step {step} of {currentSteps.length} ({victimType})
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
          {victimType === "child" && (
            <div className="child-warning">
              ⚠️ <strong>For Children:</strong> Use gentler force. Support
              chest with other hand.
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
            const stepConfig = getStepARConfig(s.number, victimType);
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
              "🚨 EMERGENCY PROTOCOL:\n\n1. Call 1122 immediately\n2. Continue choking relief\n3. If unconscious, start CPR\n4. Do NOT leave person alone"
            )
          }
        >
          🚨 Emergency Protocol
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
        <h4>⚠️ CHOKING RELIEF SAFETY</h4>
        <p>
          <strong>DO:</strong> Call emergency first, Use proper technique,
          Continue until help arrives
        </p>
        <p>
          <strong>DO NOT:</strong> Perform on unconscious person, Use excessive
          force on children, Perform if person can cough/speak
        </p>
        <p>
          <strong>Infant Choking:</strong> For babies under 1 year, use back
          blows and chest thrusts (NOT abdominal)
        </p>
        <p>
          <strong>Source:</strong> Red Cross & American Heart Association
          Guidelines
        </p>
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

export default ChokingModule;