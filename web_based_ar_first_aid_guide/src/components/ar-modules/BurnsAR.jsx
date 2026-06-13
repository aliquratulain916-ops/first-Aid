import { useRef, useEffect, useState } from "react";
import { Pose } from "@mediapipe/pose";
import { Camera } from "@mediapipe/camera_utils";
import { Canvas } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import StepARModel_burns from "./StepARModel_burns.jsx";

export default function BurnsAR({ currentStep, arConfig, burnDegree, bodyPart }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isPoseDetected, setIsPoseDetected] = useState(false);

  const poseDataRef = useRef({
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
    // Body part positions
    armCenter: { x: 0.5, y: 0.5 },
    legCenter: { x: 0.5, y: 0.5 },
    chestCenter: { x: 0.5, y: 0.5 },
    faceCenter: { x: 0.5, y: 0.5 },
  });

  const getBodyPartPosition = (bodyPart, landmarks) => {
    switch (bodyPart) {
      case "arm":
        // Average of shoulder and elbow for arm
        const leftShoulder = landmarks[12];
        const leftElbow = landmarks[14];
        const rightShoulder = landmarks[11];
        const rightElbow = landmarks[13];
        return {
          x: 1 - ((leftShoulder?.x + leftElbow?.x + rightShoulder?.x + rightElbow?.x) / 4 || 0.5),
          y: ((leftShoulder?.y + leftElbow?.y + rightShoulder?.y + rightElbow?.y) / 4 || 0.5),
        };
      case "leg":
        const leftHip = landmarks[24];
        const leftKnee = landmarks[26];
        const rightHip = landmarks[23];
        const rightKnee = landmarks[25];
        return {
          x: 1 - ((leftHip?.x + leftKnee?.x + rightHip?.x + rightKnee?.x) / 4 || 0.5),
          y: ((leftHip?.y + leftKnee?.y + rightHip?.y + rightKnee?.y) / 4 || 0.5),
        };
      case "chest":
        const leftShoulderC = landmarks[12];
        const rightShoulderC = landmarks[11];
        const leftHipC = landmarks[24];
        const rightHipC = landmarks[23];
        return {
          x: 1 - ((leftShoulderC?.x + rightShoulderC?.x + leftHipC?.x + rightHipC?.x) / 4 || 0.5),
          y: ((leftShoulderC?.y + rightShoulderC?.y + leftHipC?.y + rightHipC?.y) / 4 || 0.5) - 0.1,
        };
      case "face":
        const nose = landmarks[0];
        const leftEye = landmarks[2];
        const rightEye = landmarks[5];
        return {
          x: 1 - ((nose?.x + leftEye?.x + rightEye?.x) / 3 || 0.5),
          y: ((nose?.y + leftEye?.y + rightEye?.y) / 3 || 0.5) + 0.05,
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
        // Calculate body part positions
        armCenter: getBodyPartPosition("arm", landmarks),
        legCenter: getBodyPartPosition("leg", landmarks),
        chestCenter: getBodyPartPosition("chest", landmarks),
        faceCenter: getBodyPartPosition("face", landmarks),
      };

      // Draw debug markers
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        // Draw body part markers
        const drawPoint = (point, color, label) => {
          const x = point.x * canvasRef.current.width;
          const y = point.y * canvasRef.current.height;

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, 2 * Math.PI);
          ctx.fill();

          if (label) {
            ctx.fillStyle = "white";
            ctx.font = "12px Arial";
            ctx.fillText(label, x + 10, y);
          }
        };

        // Draw current selected body part
        const currentPart = poseDataRef.current[`${bodyPart}Center`];
        if (currentPart) {
          // drawPoint(currentPart, arConfig.color, `Burn: ${bodyPart}`);
        }

        // Draw all body part markers for reference
        // drawPoint(poseDataRef.current.armCenter, "#FF9800", "Arm");
        // drawPoint(poseDataRef.current.legCenter, "#4CAF50", "Leg");
        // drawPoint(poseDataRef.current.chestCenter, "#2196F3", "Chest");
        // drawPoint(poseDataRef.current.faceCenter, "#E91E63", "Face");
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
  }, [bodyPart, arConfig.color]);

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

        <StepARModel_burns
          currentStep={currentStep}
          arConfig={arConfig}
          poseDataRef={poseDataRef}
          burnDegree={burnDegree}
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

      {/* Burn Degree Indicator */}
      <div
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: arConfig.color,
          color: "white",
          padding: "5px 10px",
          borderRadius: "5px",
          fontSize: "12px",
          zIndex: 1000,
        }}
      >
        {burnDegree === "first"
          ? "1st Degree Burn"
          : burnDegree === "second"
            ? "2nd Degree Burn"
            : "3rd Degree Burn"}
      </div>
    </div>
  );
}