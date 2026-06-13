import { useFrame } from '@react-three/fiber';
import { useRef, useEffect } from 'react';
import { Text, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export default function StepARModel_bleeding({
  currentStep,
  arConfig,
  poseDataRef,
  bleedingType,
  bodyPart,
}) {
  // Map body part names to model file names
  const getModelFileName = () => {
    switch(bodyPart.toLowerCase()) {
      case 'arm':
      case 'arms':
      case 'hand':
      case 'hands':
        return 'arm.glb';
      case 'leg':
      case 'legs':
      case 'foot':
      case 'feet':
        return 'leg.glb';
      case 'head':
      case 'neck':
      case 'face':
        return 'face.glb'; // ← HEAD/NECK KE LIYE FACE MODEL
      case 'torso':
      case 'chest':
      case 'abdomen':
      case 'back':
        return 'chest.glb'; // ← TORSO KE LIYE CHEST MODEL
      default:
        return `${bodyPart}.glb`;
    }
  };

  const modelFileName = getModelFileName();
  
  // Load model for current body part
  const model = useGLTF(`/assets/models/${modelFileName}`);

  // Make model transparent - SAME TRANSPARENCY LOGIC
  useEffect(() => {
    if (model.scene) {
      model.scene.traverse((child) => {
        if (child.isMesh) {
          child.material.transparent = true;
          
          // Arms ko bhi 0.3 opacity pe transparent karo
          if (bodyPart === 'arm' || bodyPart === 'face' || bodyPart === 'chest' || bodyPart === 'leg') {
            child.material.opacity = 0.3;
          } else {
            child.material.opacity = 0.7;
          }
          
          child.material.depthWrite = false;
        }
      });
    }
  }, [model, bodyPart]);

  // Get model size and position - SABHI MODELS KE LIYE POSITIONS
  const getModelConfig = () => {
    // Body part ko lowercase mein convert karo
    const bodyPartLower = bodyPart.toLowerCase();
    
    if (bodyPartLower.includes('arm') || bodyPartLower.includes('hand')) {
      return { scale: [1.0, 1.0, 1.0], position: [0.5, 1.5, 3] }; // ← ARMS SIDE ME
    } 
    else if (bodyPartLower.includes('leg') || bodyPartLower.includes('foot')) {
      return { scale: [0.04, 0.04, 0.04], position: [0, -1.5, 0] };
    }
    else if (bodyPartLower.includes('head') || bodyPartLower.includes('neck') || bodyPartLower.includes('face')) {
      return { scale: [0.6, 0.6, 0.6], position: [0, -1.0, 0] }; // ← HEAD/NECK KE LIYE FACE MODEL
    }
    else if (bodyPartLower.includes('torso') || bodyPartLower.includes('chest') || bodyPartLower.includes('abdomen') || bodyPartLower.includes('back')) {
      return { scale: [4.0, 4.0, 4.0], position: [0, -0.2, 0] }; // ← TORSO KE LIYE CHEST MODEL
    }
    else {
      return { scale: [1.0, 1.0, 1.0], position: [0, -0.8, 0] };
    }
  };

  const modelConfig = getModelConfig();

  // References for each bleeding type and step
  const modelRefs = {
    minor: {
      cleanHands: useRef(),
      pressure: useRef(),
      cleanWound: useRef(),
      ointment: useRef(),
      bandage: useRef(),
    },
    major: {
      emergency: useRef(),
      firmPressure: useRef(),
      elevate: useRef(),
      addLayers: useRef(),
      monitor: useRef(),
    },
    arterial: {
      arterialEmergency: useRef(),
      extremePressure: useRef(),
      pressurePoint: useRef(),
      tourniquet: useRef(),
      shockTreatment: useRef(),
    },
  };

  // Step configurations with icons and animations
  const stepConfigurations = {
    minor: {
      cleanHands: {
        icon: '🧼',
        label: 'Clean Hands First',
        fontSize: 0.5,
        animationType: 'flow'
      },
      pressure: {
        icon: '✋',
        label: 'Direct Pressure',
        fontSize: 0.5,
        animationType: 'press'
      },
      cleanWound: {
        icon: '💧',
        label: 'Clean with Water',
        fontSize: 0.5,
        animationType: 'flow'
      },
      ointment: {
        icon: '💊',
        label: 'Antibiotic Ointment',
        fontSize: 0.5,
        animationType: 'rotate'
      },
      bandage: {
        icon: '🩹',
        label: 'Sterile Bandage',
        fontSize: 0.5,
        animationType: 'gentle'
      }
    },
    major: {
      emergency: {
        icon: '🚨',
        label: 'CALL 1122',
        fontSize: 0.6,
        animationType: 'urgent'
      },
      firmPressure: {
        icon: '✋✋',
        label: 'FIRM PRESSURE',
        fontSize: 0.5,
        animationType: 'pressFirm'
      },
      elevate: {
        icon: '⬆️',
        label: 'Elevate Above Heart',
        fontSize: 0.5,
        animationType: 'rise'
      },
      addLayers: {
        icon: '➕',
        label: 'Add More Layers',
        fontSize: 0.5,
        animationType: 'layers'
      },
      monitor: {
        icon: '📊',
        label: 'Monitor Vital Signs',
        fontSize: 0.5,
        animationType: 'pulse'
      }
    },
    arterial: {
      arterialEmergency: {
        icon: '💥',
        label: 'ARTERIAL EMERGENCY',
        subtitle: 'CALL 1122 IMMEDIATELY',
        fontSize: 0.7,
        animationType: 'emergency'
      },
      extremePressure: {
        icon: '🖐️',
        label: 'MAXIMUM PRESSURE',
        fontSize: 0.5,
        animationType: 'pressExtreme'
      },
      pressurePoint: {
        icon: '📍',
        label: 'Pressure Point',
        subtitle: '(If trained)',
        fontSize: 0.5,
        animationType: 'pulsePoint'
      },
      tourniquet: {
        icon: '🎗️',
        label: 'TOURNIQUET',
        subtitle: 'Last Resort',
        fontSize: 0.5,
        animationType: 'warning'
      },
      shockTreatment: {
        icon: '🌡️',
        label: 'Treat for Shock',
        subtitle: 'Keep Warm',
        fontSize: 0.5,
        animationType: 'gentle'
      }
    }
  };

  // Animated Icon component
  const AnimatedIcon = ({ stepKey, config, bleedingType }) => {
    const groupRef = useRef();
    const iconRef = useRef();

    useFrame((state) => {
      if (!groupRef.current || !iconRef.current) return;

      const time = state.clock.elapsedTime;

      // Different animations based on step type
      switch(config.animationType) {
        case 'pulse': // Pulsing for monitoring
          const pulse = 1 + Math.sin(time * 3) * 0.2;
          iconRef.current.scale.setScalar(pulse);
          break;

        case 'press': // Gentle pressure motion
          iconRef.current.position.y = Math.sin(time * 2) * 0.1;
          break;

        case 'pressFirm': // Firm pressure motion
          iconRef.current.position.y = Math.sin(time * 3) * 0.15;
          const firmScale = 1 + Math.sin(time * 2) * 0.1;
          iconRef.current.scale.setScalar(firmScale);
          break;

        case 'pressExtreme': // Extreme pressure motion
          iconRef.current.position.y = Math.sin(time * 4) * 0.2;
          const extremeScale = 1 + Math.abs(Math.sin(time * 5)) * 0.2;
          iconRef.current.scale.setScalar(extremeScale);
          break;

        case 'flow': // Water flow/cleaning motion
          iconRef.current.position.y = Math.sin(time * 2) * 0.2;
          iconRef.current.rotation.z = Math.sin(time * 2) * 0.05;
          break;

        case 'rotate': // Rotating for ointment
          iconRef.current.rotation.z = time * 1.5;
          break;

        case 'gentle': // Gentle placement motion
          iconRef.current.position.y = Math.sin(time * 1.5) * 0.1;
          iconRef.current.rotation.z = Math.sin(time * 1.5) * 0.03;
          break;

        case 'urgent': // Urgent emergency
          const urgentScale = 1 + Math.abs(Math.sin(time * 6)) * 0.4;
          iconRef.current.scale.setScalar(urgentScale);
          iconRef.current.rotation.y = time * 3;
          break;

        case 'emergency': // Extreme emergency (arterial)
          const emergencyScale = 1 + Math.abs(Math.sin(time * 8)) * 0.5;
          iconRef.current.scale.setScalar(emergencyScale);
          iconRef.current.rotation.x = Math.sin(time * 4) * 0.2;
          iconRef.current.rotation.y = time * 4;
          break;

        case 'rise': // Elevation motion
          iconRef.current.position.y = Math.abs(Math.sin(time * 2)) * 0.4;
          break;

        case 'layers': // Layering motion
          iconRef.current.position.y = Math.sin(time * 1.5) * 0.15;
          const layerScale = 1 + Math.sin(time * 2) * 0.15;
          iconRef.current.scale.setScalar(layerScale);
          break;

        case 'pulsePoint': // Pulsing point
          const pointPulse = 1 + Math.sin(time * 4) * 0.3;
          iconRef.current.scale.setScalar(pointPulse);
          iconRef.current.rotation.z = time * 2;
          break;

        case 'warning': // Warning shake for tourniquet
          iconRef.current.position.x = Math.sin(time * 8) * 0.15;
          iconRef.current.rotation.z = Math.sin(time * 8) * 0.2;
          break;
      }

      // Gentle floating for all
      groupRef.current.position.z = Math.sin(time * 1.5) * 0.05;
    });

    return (
      <group ref={groupRef}>
        <group ref={iconRef}>
          {/* Main Icon */}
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

          {/* Label below icon */}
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

          {/* Subtitle if exists */}
          {config.subtitle && (
            <Text
              position={[0, -0.75, 0]}
              fontSize={0.15}
              color="#FFEB3B"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.02}
              outlineColor="#000000"
            >
              {config.subtitle}
            </Text>
          )}
        </group>
      </group>
    );
  };

  // Helper function to safely get position data
  const getSafePosition = (key) => {
    if (!poseDataRef.current) return null;
    
    // Check if the key exists and has valid x, y properties
    const data = poseDataRef.current[key];
    if (data && 
        typeof data === 'object' && 
        typeof data.x === 'number' && 
        typeof data.y === 'number') {
      return data;
    }
    
    return null;
  };

  // Helper function to get position for any body part
  const getBodyPartPosition = (partName, offset = { x: 0, y: 0 }) => {
    if (!poseDataRef.current) return null;
    
    // Try different key formats to find the body part position
    const possibleKeys = [
      `${partName}Center`,
      `${partName}Wound`,
      `${partName}Point`,
      partName.toLowerCase(),
      partName
    ];
    
    // Find the first available position key
    for (const key of possibleKeys) {
      const pos = getSafePosition(key);
      if (pos) {
        return {
          x: pos.x + offset.x,
          y: pos.y + offset.y
        };
      }
    }
    
    // Fallback to default center position
    return { x: 0.5, y: 0.5 };
  };

  // Main animation frame - positions icons based on pose data
  useFrame(() => {
    if (!poseDataRef.current) return;

    // Get wound position for current body part
    const woundPos = getBodyPartPosition(bodyPart);
    
    // Hide all models first
    Object.values(modelRefs[bleedingType]).forEach(ref => {
      if (ref.current) {
        ref.current.visible = false;
      }
    });

    // Show and position current step's icon
    const stepKey = getStepKey(currentStep, bleedingType);
    const currentRef = modelRefs[bleedingType][stepKey];
    
    if (!currentRef?.current || !woundPos) return;
    
    currentRef.current.visible = true;
    
    // Position based on bleeding type and step
    if (bleedingType === 'minor') {
      switch(currentStep) {
        case 1: // Clean hands - show near hands
          const handPos = getBodyPartPosition('leftWrist') || 
                        getBodyPartPosition('rightWrist') || 
                        getBodyPartPosition('leftShoulder') ||
                        woundPos;
          currentRef.current.position.x = (handPos.x - 0.5) * 8;
          currentRef.current.position.y = -(handPos.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
        case 2: // Apply pressure
        case 3: // Clean wound
        case 4: // Ointment
        case 5: // Bandage
          currentRef.current.position.x = (woundPos.x - 0.5) * 8;
          currentRef.current.position.y = -(woundPos.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
      }
    } else if (bleedingType === 'major') {
      switch(currentStep) {
        case 1: // Emergency - always center
          currentRef.current.position.x = 0;
          currentRef.current.position.y = 0.5;
          currentRef.current.position.z = 0;
          break;
        case 2: // Firm pressure - on wound
          currentRef.current.position.x = (woundPos.x - 0.5) * 8;
          currentRef.current.position.y = -(woundPos.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
        case 3: // Elevate - above wound
          currentRef.current.position.x = (woundPos.x - 0.5) * 8;
          currentRef.current.position.y = -(woundPos.y - 0.5) * 6 + 0.5;
          currentRef.current.position.z = 0;
          break;
        case 4: // Add layers - on wound
          currentRef.current.position.x = (woundPos.x - 0.5) * 8;
          currentRef.current.position.y = -(woundPos.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
        case 5: // Monitor - use chest or center
          const chestPos = getBodyPartPosition('chest') || 
                         getBodyPartPosition('torso') || 
                         woundPos;
          currentRef.current.position.x = (chestPos.x - 0.5) * 8;
          currentRef.current.position.y = -(chestPos.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
      }
    } else { // arterial bleeding
      switch(currentStep) {
        case 1: // Emergency - always center
          currentRef.current.position.x = 0;
          currentRef.current.position.y = 0.5;
          currentRef.current.position.z = 0;
          break;
        case 2: // Extreme pressure - on wound
          currentRef.current.position.x = (woundPos.x - 0.5) * 8;
          currentRef.current.position.y = -(woundPos.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
        case 3: // Pressure point - SAFE ACCESS
          // First try to get pressure point, fall back to wound position if not available
          const pressurePoint = getBodyPartPosition(`${bodyPart}Point`) || 
                              getBodyPartPosition(`${bodyPart}Center`) || 
                              woundPos;
          
          currentRef.current.position.x = (pressurePoint.x - 0.5) * 8;
          currentRef.current.position.y = -(pressurePoint.y - 0.5) * 6;
          currentRef.current.position.z = 0;
          break;
        case 4: // Tourniquet - above wound (for limbs) or center (for head/torso)
          const limbKeywords = ['arm', 'leg', 'hand', 'foot', 'forearm', 'calf', 'wrist', 'ankle'];
          const isLimb = limbKeywords.some(keyword => 
            bodyPart.toLowerCase().includes(keyword)
          );
          
          if (isLimb) {
            // For limbs: show above wound
            currentRef.current.position.x = (woundPos.x - 0.5) * 8;
            currentRef.current.position.y = -(woundPos.y - 0.5) * 6 + 0.3;
            currentRef.current.position.z = 0;
          } else {
            // For head/torso: show at wound location
            currentRef.current.position.x = (woundPos.x - 0.5) * 8;
            currentRef.current.position.y = -(woundPos.y - 0.5) * 6;
            currentRef.current.position.z = 0;
          }
          break;
        case 5: // Shock treatment - center
          currentRef.current.position.x = 0;
          currentRef.current.position.y = 0;
          currentRef.current.position.z = 0;
          break;
      }
    }
    
    // Always face camera
    currentRef.current.lookAt(0, 0, 5);
  });

  const getStepKey = (step, type) => {
    const keys = {
      minor: ['cleanHands', 'pressure', 'cleanWound', 'ointment', 'bandage'],
      major: ['emergency', 'firmPressure', 'elevate', 'addLayers', 'monitor'],
      arterial: ['arterialEmergency', 'extremePressure', 'pressurePoint', 'tourniquet', 'shockTreatment']
    };
    return keys[type][step - 1];
  };

  return (
    <>
      {/* Transparent Model with proper sizing - MODEL ADD KIYA */}
      <primitive
        object={model.scene}
        position={modelConfig.position}
        scale={modelConfig.scale}
      />

      {/* Render animated icons for Minor bleeding */}
      {Object.keys(stepConfigurations.minor).map((key) => (
        <group 
          key={`minor-${key}`}
          ref={modelRefs.minor[key]}
          visible={false}
        >
          <AnimatedIcon 
            stepKey={key}
            config={stepConfigurations.minor[key]}
            bleedingType="minor"
          />
        </group>
      ))}

      {/* Render animated icons for Major bleeding */}
      {Object.keys(stepConfigurations.major).map((key) => (
        <group 
          key={`major-${key}`}
          ref={modelRefs.major[key]}
          visible={false}
        >
          <AnimatedIcon 
            stepKey={key}
            config={stepConfigurations.major[key]}
            bleedingType="major"
          />
        </group>
      ))}

      {/* Render animated icons for Arterial bleeding */}
      {Object.keys(stepConfigurations.arterial).map((key) => (
        <group 
          key={`arterial-${key}`}
          ref={modelRefs.arterial[key]}
          visible={false}
        >
          <AnimatedIcon 
            stepKey={key}
            config={stepConfigurations.arterial[key]}
            bleedingType="arterial"
          />
        </group>
      ))}
    </>
  );
}