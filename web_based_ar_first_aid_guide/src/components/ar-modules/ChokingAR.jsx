import { useRef, useEffect, useState } from 'react';
import { Pose } from '@mediapipe/pose';
import { Camera } from '@mediapipe/camera_utils';
import { Canvas } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import StepARModel_choking from './StepARModel_choking.jsx';

export default function ChokingAR({ currentStep, arConfig, victimType }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isPoseDetected, setIsPoseDetected] = useState(false);

  const poseDataRef = useRef({
    leftShoulder: { x: 0.5, y: 0.5 },
    rightShoulder: { x: 0.5, y: 0.5 },
    nose: { x: 0.5, y: 0.5 },
    leftHip: { x: 0.5, y: 0.5 },
    rightHip: { x: 0.5, y: 0.5 },
    upperBack: { x: 0.5, y: 0.5 },
    abdomen: { x: 0.5, y: 0.5 },
    throat: { x: 0.5, y: 0.5 }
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

      // Calculate key positions for choking relief
      const leftShoulder = landmarks[12];
      const rightShoulder = landmarks[11];
      const leftHip = landmarks[24];
      const rightHip = landmarks[23];
      const nose = landmarks[0];

      // Mirror X coordinates and swap left/right
      poseDataRef.current = {
        leftShoulder: {
          x: 1 - (leftShoulder?.x || 0.5),
          y: leftShoulder?.y || 0.5
        },
        rightShoulder: {
          x: 1 - (rightShoulder?.x || 0.5),
          y: rightShoulder?.y || 0.5
        },
        nose: {
          x: 1 - (nose?.x || 0.5),
          y: nose?.y || 0.5
        },
        leftHip: {
          x: 1 - (leftHip?.x || 0.5),
          y: leftHip?.y || 0.5
        },
        rightHip: {
          x: 1 - (rightHip?.x || 0.5),
          y: rightHip?.y || 0.5
        },
        // Upper back: between shoulder blades
        upperBack: {
          x: 1 - ((leftShoulder?.x + rightShoulder?.x) / 2 || 0.5),
          y: ((leftShoulder?.y + rightShoulder?.y) / 2 || 0.5) + 0.05
        },
        // Abdomen: between chest and hips
        abdomen: {
          x: 1 - ((leftHip?.x + rightHip?.x) / 2 || 0.5),
          y: ((leftShoulder?.y + leftHip?.y) / 2 + 0.1 || 0.5)
        },
        // Throat: slightly below nose
        throat: {
          x: 1 - (nose?.x || 0.5),
          y: (nose?.y || 0.5) + 0.08
        }
      };

      // Draw debug markers
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        // Draw key points for choking relief
        const drawPoint = (point, color, label) => {
          const x = point.x * canvasRef.current.width;
          const y = point.y * canvasRef.current.height;

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, 2 * Math.PI);
          ctx.fill();

          if (label) {
            ctx.fillStyle = 'white';
            ctx.font = '12px Arial';
            ctx.fillText(label, x + 10, y);
          }
        };

        // drawPoint(poseDataRef.current.upperBack, '#FF9800', 'Back');
        // drawPoint(poseDataRef.current.abdomen, '#F44336', 'Abdomen');
        // drawPoint(poseDataRef.current.throat, '#FF0000', 'Throat');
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
          transform: 'scaleX(-1)',
        }}
      />

      {/* Debug canvas */}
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

        <StepARModel_choking
          currentStep={currentStep}
          arConfig={arConfig}
          poseDataRef={poseDataRef}
          victimType={victimType}
        />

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