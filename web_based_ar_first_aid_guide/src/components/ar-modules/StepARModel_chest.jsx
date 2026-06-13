import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Text, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export default function StepARModelGLB({ currentStep, arConfig, poseDataRef }) {
  // References for each step's icon
  const modelRefs = {
    checkResponsiveness: useRef(),
    callEmergency: useRef(),
    openAirway: useRef(),
    checkBreathing: useRef(),
    chestCompressions: useRef()
  };

  // Step configurations with icons
  const stepConfigurations = {
    checkResponsiveness: { icon: '🤚🏻', label: 'Tap Shoulder', fontSize: 0.5, animationType: 'tap' },
    callEmergency: { icon: '📱', label: 'Call 1122', fontSize: 0.5, animationType: 'ring' },
    openAirway: { icon: '👤', label: 'Tilt Head', fontSize: 0.5, animationType: 'tilt' },
    checkBreathing: { icon: '🗣️', label: 'Check Breathing', fontSize: 0.5, animationType: 'pulse' },
    chestCompressions: { icon: '👐🏻', label: 'Push Here', fontSize: 0.5, animationType: 'compress' }
  };

  // **Load full-body GLB from public folder**
  const model = useGLTF('/assets/models/transparent_human.glb'); // note: models plural

  // Make GLB transparent
  model.scene.traverse((child) => {
    if (child.isMesh) {
      child.material.transparent = true;
      child.material.opacity = 0.4; // adjust as needed
    }
  });

  // Animated icon component
  const AnimatedIcon = ({ config }) => {
    const groupRef = useRef();
    const iconRef = useRef();

    useFrame((state) => {
      if (!groupRef.current || !iconRef.current) return;
      const time = state.clock.elapsedTime;

      switch(config.animationType) {
        case 'tap':
          iconRef.current.position.z = Math.sin(time * 4) * 0.1;
          iconRef.current.rotation.z = Math.sin(time * 4) * 0.2;
          break;
        case 'ring':
          iconRef.current.rotation.z = Math.sin(time * 6) * 0.3;
          break;
        case 'tilt':
          iconRef.current.position.y = Math.sin(time * 2) * 0.2;
          iconRef.current.rotation.z = Math.sin(time * 2) * 0.15;
          break;
        case 'pulse':
          const pulse = 1 + Math.sin(time * 3) * 0.2;
          iconRef.current.scale.setScalar(pulse);
          break;
        case 'compress':
          iconRef.current.position.y = -Math.abs(Math.sin(time * 4)) * 0.15;
          const compress = 1 - Math.abs(Math.sin(time * 4)) * 0.15;
          iconRef.current.scale.set(1, compress, 1);
          break;
      }

      groupRef.current.position.z = Math.sin(time * 1.5) * 0.05;
    });

    return (
      <group ref={groupRef}>
        <group ref={iconRef}>
          <Text
            position={[0, 0, 0]}
            fontSize={config.fontSize}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.08}
            outlineColor="#000000"
            outlineOpacity={0.8}
          >
            {config.icon}
          </Text>

          <Text
            position={[0, -0.5, 0]}
            fontSize={0.2}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.03}
            outlineColor="#000000"
            outlineOpacity={0.8}
          >
            {config.label}
          </Text>
        </group>
      </group>
    );
  };

  // Update icon positions based on pose
  useFrame(() => {
    if (!poseDataRef.current) return;
    const { centerChest, leftShoulder, rightShoulder, nose } = poseDataRef.current;

    // Hide all icons first
    Object.values(modelRefs).forEach(ref => {
      if (ref.current) ref.current.visible = false;
    });

    // Show current step icon
    const stepKey = getStepKey(currentStep);
    const currentRef = modelRefs[stepKey];

    if (currentRef?.current) {
      currentRef.current.visible = true;

      switch(currentStep) {
        case 1:
          currentRef.current.position.x = (leftShoulder.x - 0.5) * 8;
          currentRef.current.position.y = -(leftShoulder.y - 0.5) * 6;
          break;
        case 2:
          currentRef.current.position.x = (nose.x - 0.5) * 8 + 1;
          currentRef.current.position.y = -(nose.y - 0.5) * 6 + 0.8;
          break;
        case 3:
          currentRef.current.position.x = (nose.x - 0.5) * 8;
          currentRef.current.position.y = -(nose.y - 0.5) * 6 - 0.5;
          break;
        case 4:
          currentRef.current.position.x = (nose.x - 0.5) * 8;
          currentRef.current.position.y = -(nose.y - 0.5) * 6 - 0.3;
          break;
        case 5:
          currentRef.current.position.x = (centerChest.x - 0.5) * 8;
          currentRef.current.position.y = -(centerChest.y - 0.5) * 6;
          break;
      }

      currentRef.current.position.z = 0;
      currentRef.current.lookAt(0, 0, 5);
    }
  });

  const getStepKey = (step) => {
    const keys = [
      'checkResponsiveness',
      'callEmergency',
      'openAirway',
      'checkBreathing',
      'chestCompressions'
    ];
    return keys[step - 1];
  };

  return (
    <>
      {/* Render full-body transparent human model */}
      <primitive object={model.scene} position={[0, -2.5, -2]} scale={[0.9, 0.9, 0.9]} />

      {/* Render animated step icons */}
      {Object.keys(stepConfigurations).map((key) => (
        <group 
          key={key}
          ref={modelRefs[key]}
          visible={false}
        >
          <AnimatedIcon config={stepConfigurations[key]} />
        </group>
      ))}
    </>
  );
}
