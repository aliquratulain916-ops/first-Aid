import { useRef, useEffect, useState } from "react";
import { Pose } from "@mediapipe/pose";
import { Camera } from "@mediapipe/camera_utils";
import { Canvas } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import StepARModel_bleeding from "./StepARModel_bleeding.jsx";

export default function BleedingAR({
  currentStep,
  arConfig,
  bleedingType,
  bodyPart,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isPoseDetected, setIsPoseDetected] = useState(false);

  const poseDataRef = useRef({
    // Body landmarks
    leftShoulder: { x: 0.5, y: 0.5 },
    rightShoulder: { x: 0.5, y: 0.5 },
    leftElbow: { x: 0.5, y: 0.5 },
    rightElbow: { x: 0.5, y: 0.5 },
    leftWrist: { x: 0.5, y: 0.5 },
    rightWrist: { x: 0.5, y: 0.5 },
    leftHip: { x: 0.5, y: 0.5 },
    rightHip: { x: 0.5, y: 0.5 },
    leftKnee: { x: 0.5, y: 0.5 },
    rightKnee: { x: 0.5, y: 0.5 },
    leftAnkle: { x: 0.5, y: 0.5 },
    rightAnkle: { x: 0.5, y: 0.5 },
    nose: { x: 0.5, y: 0.5 },
    // Wound positions for different body parts
    armWound: { x: 0.5, y: 0.5 },
    legWound: { x: 0.5, y: 0.5 },
    headWound: { x: 0.5, y: 0.5 },
    torsoWound: { x: 0.5, y: 0.5 },
    // Pressure points
    brachialPoint: { x: 0.5, y: 0.5 },
    femoralPoint: { x: 0.5, y: 0.5 },
    carotidPoint: { x: 0.5, y: 0.5 },
    subclavianPoint: { x: 0.5, y: 0.5 },
  });

  const getWoundPosition = (bodyPart, landmarks) => {
    switch (bodyPart) {
      case "arm":
        // Middle of upper arm
        const leftShoulder = landmarks[12];
        const leftElbow = landmarks[14];
        const rightShoulder = landmarks[11];
        const rightElbow = landmarks[13];
        return {
          x: 1 - ((leftShoulder?.x + leftElbow?.x) / 2 || 0.5),
          y: ((leftShoulder?.y + leftElbow?.y) / 2 || 0.5) + 0.05,
        };
      case "leg":
        // Middle of thigh
        const leftHip = landmarks[24];
        const leftKnee = landmarks[26];
        const rightHip = landmarks[23];
        const rightKnee = landmarks[25];
        return {
          x: 1 - ((leftHip?.x + leftKnee?.x) / 2 || 0.5),
          y: ((leftHip?.y + leftKnee?.y) / 2 || 0.5) + 0.05,
        };
      case "head":
        // Forehead area
        const nose = landmarks[0];
        return {
          x: 1 - (nose?.x || 0.5),
          y: (nose?.y || 0.5) + 0.15,
        };
      case "torso":
        // Chest area
        const leftShoulderC = landmarks[12];
        const rightShoulderC = landmarks[11];
        const leftHipC = landmarks[24];
        return {
          x: 1 - ((leftShoulderC?.x + rightShoulderC?.x) / 2 || 0.5),
          y: ((leftShoulderC?.y + leftHipC?.y) / 2 || 0.5) - 0.1,
        };
      default:
        return { x: 0.5, y: 0.5 };
    }
  };

  const getPressurePoint = (bodyPart, landmarks) => {
    switch (bodyPart) {
      case "arm":
        // Brachial artery - inner upper arm
        return {
          x: 1 - (landmarks[14]?.x || 0.5) - 0.05,
          y: (landmarks[14]?.y || 0.5) + 0.1,
        };
      case "leg":
        // Femoral artery - groin area
        return {
          x: 1 - (landmarks[24]?.x || 0.5) + 0.05,
          y: (landmarks[24]?.y || 0.5) - 0.15,
        };
      case "head":
        // Carotid artery - side of neck
        return {
          x: 1 - (landmarks[0]?.x || 0.5) - 0.15,
          y: (landmarks[0]?.y || 0.5) + 0.05,
        };
      case "torso":
        // Subclavian artery - under collarbone
        return {
          x: 1 - (landmarks[12]?.x || 0.5),
          y: (landmarks[12]?.y || 0.5) - 0.05,
        };
      default:
        return { x: 0.5, y: 0.5 };
    }
  };

  useEffect(() => {
    const pose = new Pose({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    pose.onResults((res) => {
      if (!res.poseLandmarks) {
        setIsPoseDetected(false);
        return;
      }

      setIsPoseDetected(true);
      const landmarks = res.poseLandmarks;

      poseDataRef.current = {
        // Basic landmarks
        leftShoulder: {
          x: 1 - (landmarks[12]?.x || 0.5),
          y: landmarks[12]?.y || 0.5,
        },
        rightShoulder: {
          x: 1 - (landmarks[11]?.x || 0.5),
          y: landmarks[11]?.y || 0.5,
        },
        leftElbow: {
          x: 1 - (landmarks[14]?.x || 0.5),
          y: landmarks[14]?.y || 0.5,
        },
        rightElbow: {
          x: 1 - (landmarks[13]?.x || 0.5),
          y: landmarks[13]?.y || 0.5,
        },
        leftWrist: {
          x: 1 - (landmarks[16]?.x || 0.5),
          y: landmarks[16]?.y || 0.5,
        },
        rightWrist: {
          x: 1 - (landmarks[15]?.x || 0.5),
          y: landmarks[15]?.y || 0.5,
        },
        leftHip: {
          x: 1 - (landmarks[24]?.x || 0.5),
          y: landmarks[24]?.y || 0.5,
        },
        rightHip: {
          x: 1 - (landmarks[23]?.x || 0.5),
          y: landmarks[23]?.y || 0.5,
        },
        leftKnee: {
          x: 1 - (landmarks[26]?.x || 0.5),
          y: landmarks[26]?.y || 0.5,
        },
        rightKnee: {
          x: 1 - (landmarks[25]?.x || 0.5),
          y: landmarks[25]?.y || 0.5,
        },
        leftAnkle: {
          x: 1 - (landmarks[28]?.x || 0.5),
          y: landmarks[28]?.y || 0.5,
        },
        rightAnkle: {
          x: 1 - (landmarks[27]?.x || 0.5),
          y: landmarks[27]?.y || 0.5,
        },
        nose: {
          x: 1 - (landmarks[0]?.x || 0.5),
          y: landmarks[0]?.y || 0.5,
        },
        // Calculate wound positions
        armWound: getWoundPosition("arm", landmarks),
        legWound: getWoundPosition("leg", landmarks),
        headWound: getWoundPosition("head", landmarks),
        torsoWound: getWoundPosition("torso", landmarks),
        // Calculate pressure points
        brachialPoint: getPressurePoint("arm", landmarks),
        femoralPoint: getPressurePoint("leg", landmarks),
        carotidPoint: getPressurePoint("head", landmarks),
        subclavianPoint: getPressurePoint("torso", landmarks),
      };

      // Draw debug markers
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        // Draw wound position
        const woundPos = poseDataRef.current[`${bodyPart}Wound`];
        const drawPoint = (point, color, label, size = 8) => {
          const x = point.x * canvasRef.current.width;
          const y = point.y * canvasRef.current.height;

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, 2 * Math.PI);
          ctx.fill();

          if (label) {
            ctx.fillStyle = "white";
            ctx.font = "12px Arial";
            ctx.fillText(label, x + size + 5, y);
          }
        };

        // Draw wound
        const woundColor =
          bleedingType === "minor"
            ? "#FF6666"
            : bleedingType === "major"
              ? "#FF3333"
              : "#FF0000";
        // drawPoint(woundPos, woundColor, `Wound: ${bodyPart}`, 10);

        // Draw pressure point if arterial bleeding
        if (bleedingType === "arterial" && currentStep >= 3) {
          const pressurePoint = poseDataRef.current[`${bodyPart}Point`];
          // drawPoint(pressurePoint, "#FF6600", "Pressure Point", 6);
        }

        // Draw hand position guides
        const handOffset = {
          x: woundPos.x + 0.02,
          y: woundPos.y - 0.05,
        };
        if (currentStep === 2 || currentStep === 3) {
          // drawPoint(
          //   handOffset,
          //   arConfig.color,
          //   bleedingType === "arterial" ? "MAX PRESSURE" : "Pressure Here",
          //   12
          // );
        }
      }
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current && videoRef.current.readyState >= 2) {
          await pose.send({ image: videoRef.current });
        }
      },
      width: 640,
      height: 480,
      facingMode: 'environment' // Use back camera on mobile
    });

    camera.start();

    return () => {
      camera.stop();
    };
  }, [bodyPart, bleedingType, currentStep, arConfig.color]);

  return (
    <div style={{ width: "100%", height: "100%", position: "relative" }}>
      {/* Camera Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scaleX(-1)",
        }}
      />

      {/* Debug canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          opacity: 0.7,
        }}
        width={640}
        height={480}
      />

      {/* AR Overlay Canvas */}
      <Canvas
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          pointerEvents: "none",
        }}
        camera={{ position: [0, 0, 5], fov: 50 }}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[5, 5, 5]} />

        <StepARModel_bleeding
          currentStep={currentStep}
          arConfig={arConfig}
          poseDataRef={poseDataRef}
          bleedingType={bleedingType}
          bodyPart={bodyPart}
        />

        {!isPoseDetected && (
          <Text
            position={[0, 1, 0]}
            fontSize={0.2}
            color="#FF9800"
            anchorX="center"
            anchorY="middle"
          >
            Position {bodyPart} in camera view
          </Text>
        )}
      </Canvas>

      {/* Status indicator */}
      <div
        style={{
          position: "absolute",
          top: 10,
          left: 10,
          background: isPoseDetected
            ? "rgba(76, 175, 80, 0.8)"
            : "rgba(244, 67, 54, 0.8)",
          color: "white",
          padding: "5px 10px",
          borderRadius: "5px",
          fontSize: "12px",
          zIndex: 1000,
        }}
      >
        {isPoseDetected
          ? `✓ Pose Detected - ${bodyPart}`
          : "⏳ Detecting pose..."}
      </div>

      {/* Bleeding Type Indicator */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background:
            bleedingType === "minor"
              ? "#0099FF"
              : bleedingType === "major"
                ? "#FF3333"
                : "#FF0000",
          color: "white",
          padding: "5px 10px",
          borderRadius: "5px",
          fontSize: "12px",
          zIndex: 1000,
        }}
      >
        {bleedingType === "minor"
          ? "Minor Bleeding"
          : bleedingType === "major"
            ? "Major Bleeding"
            : "ARTERIAL EMERGENCY"}
      </div>

      {/* Blood Flow Animation for arterial */}
      {bleedingType === "arterial" && isPoseDetected && (
        <div
          style={{
            position: "absolute",
            bottom: "20%",
            left: "50%",
            transform: "translateX(-50%)",
            background: "rgba(255, 0, 0, 0.8)",
            color: "white",
            padding: "10px 20px",
            borderRadius: "25px",
            fontSize: "14px",
            zIndex: 1000,
            animation: "pulse 1s infinite",
          }}
        >
          ⚠️ ARTERIAL BLEEDING - PUMPING WITH HEARTBEAT
        </div>
      )}
    </div>
  );
}