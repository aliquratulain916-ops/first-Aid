import { useRef, useEffect, useState } from 'react';
import { Pose } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';
import { Canvas } from '@react-three/fiber';
import { Text } from '@react-three/drei'; // Add this import
import StepARModel from './StepARModel_chest.jsx';

export default function ChestAR({ currentStep, arConfig }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isPoseDetected, setIsPoseDetected] = useState(false);

  const poseDataRef = useRef({
    leftShoulder: { x: 0.5, y: 0.5 },
    rightShoulder: { x: 0.5, y: 0.5 },
    nose: { x: 0.5, y: 0.5 },
    centerChest: { x: 0.5, y: 0.5 }
  });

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

      // Mirror the X coordinates (1 - x) to match mirrored video
      // Also swap left and right since video is mirrored
      poseDataRef.current = {
        // Swap left and right shoulders for mirrored video
        leftShoulder: {
          x: 1 - (landmarks[12]?.x || 0.5), // Right shoulder becomes left in mirror
          y: landmarks[12]?.y || 0.5
        },
        rightShoulder: {
          x: 1 - (landmarks[11]?.x || 0.5), // Left shoulder becomes right in mirror
          y: landmarks[11]?.y || 0.5
        },
        nose: {
          x: 1 - (landmarks[0]?.x || 0.5),
          y: landmarks[0]?.y || 0.5
        },
        centerChest: {
          x: 1 - ((landmarks[11]?.x + landmarks[12]?.x) / 2 || 0.5),
          y: (landmarks[11]?.y + landmarks[12]?.y) / 2 || 0.5,
        }
      };

      // Optional: Draw pose landmarks for debugging
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        // Draw chest center
        const chestX = poseDataRef.current.centerChest.x * canvasRef.current.width;
        const chestY = poseDataRef.current.centerChest.y * canvasRef.current.height;

        ctx.fillStyle = 'transparent';
        ctx.beginPath();
        ctx.arc(chestX, chestY, 10, 0, 2 * Math.PI);
        ctx.fill();

        // Draw shoulder points
        ctx.fillStyle = 'transparent';
        const leftX = poseDataRef.current.leftShoulder.x * canvasRef.current.width;
        const leftY = poseDataRef.current.leftShoulder.y * canvasRef.current.height;
        ctx.beginPath();
        ctx.arc(leftX, leftY, 8, 0, 2 * Math.PI);
        ctx.fill();

        const rightX = poseDataRef.current.rightShoulder.x * canvasRef.current.width;
        const rightY = poseDataRef.current.rightShoulder.y * canvasRef.current.height;
        ctx.beginPath();
        ctx.arc(rightX, rightY, 8, 0, 2 * Math.PI);
        ctx.fill();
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
  }, []);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Camera Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: 'scaleX(-1)', // Mirror for natural viewing
        }}
      />

      {/* Debug canvas for pose tracking (optional) */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          opacity: 0.7
        }}
        width={640}
        height={480}
      />

      {/* AR Overlay Canvas */}
      <Canvas
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          pointerEvents: 'none',
        }}
        camera={{ position: [0, 0, 5], fov: 50 }}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[5, 5, 5]} />

        {/* Render step-specific AR model */}
        <StepARModel
          currentStep={currentStep}
          arConfig={arConfig}
          poseDataRef={poseDataRef}
        />

        {/* Show guidance if no pose detected */}
        {!isPoseDetected && (
          <Text
            position={[0, 1, 0]}
            fontSize={0.2}
            color="#FF9800"
            anchorX="center"
            anchorY="middle"
          >
            Move into camera view
          </Text>
        )}
      </Canvas>

      {/* Status indicator */}
      <div style={{
        position: 'absolute',
        top: 10,
        left: 10,
        background: isPoseDetected ? "rgba(76, 175, 80, 0.8)" : "rgba(244, 67, 54, 0.8)",
        color: 'white',
        padding: '5px 10px',
        borderRadius: '5px',
        fontSize: '12px',
        zIndex: 1000
      }}>
        {isPoseDetected ? '✓ Pose Detected' : '⏳ Detecting pose...'}
      </div>
    </div>
  );
}