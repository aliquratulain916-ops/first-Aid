import { useFrame } from '@react-three/fiber';
import { useRef, useEffect } from 'react';
import { Text, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

export default function StepARModel_choking({ currentStep, arConfig, poseDataRef, victimType }) {
  // References for each victim type and step
  const modelRefs = {
    adult: {
      identify: useRef(),
      callEmergency: useRef(),
      backBlow: useRef(),
      abdominalThrust: useRef(),
      continue: useRef()
    },
    child: {
      kneel: useRef(),
      gentleBackBlow: useRef(),
      childAbdominal: useRef(),
      checkMouth: useRef(),
      continue: useRef()
    }
  };

  // Load 3D GLB Models
  const adultModel = useGLTF(process.env.PUBLIC_URL + '/assets/models/adult.glb');
  const childModel = useGLTF(process.env.PUBLIC_URL + '/assets/models/child.glb');

  // Transparency effect using useEffect
  useEffect(() => {
    const applyTransparency = (scene) => {
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.material = obj.material.clone();
          obj.material.transparent = true;
          obj.material.opacity = 0.6;
          obj.material.depthWrite = false;
        }
      });
    };

    if (adultModel.scene) applyTransparency(adultModel.scene);
    if (childModel.scene) applyTransparency(childModel.scene);
  }, [adultModel, childModel]);

  // Step configurations
  const stepConfigurations = {
    adult: {
      identify: { icon: '❓', label: 'Are you choking?', fontSize: 0.5, animationType: 'pulse' },
      callEmergency: { icon: '📞', label: 'Call 1122', fontSize: 0.5, animationType: 'ring' },
      backBlow: { icon: '🫷🏼', label: '5 Back Blows', subtitle: 'Between Shoulders', fontSize: 0.5, animationType: 'strike' },
      abdominalThrust: { icon: '👊🏼', label: '5 Thrusts', subtitle: 'Inward & Upward', fontSize: 0.5, animationType: 'thrust' },
      continue: { icon: '🌀', label: 'Continue Cycles', subtitle: '5 Blows + 5 Thrusts', fontSize: 0.5, animationType: 'rotate' }
    },
    child: {
      kneel: { icon: '🧎', label: 'Kneel Behind Child', fontSize: 0.5, animationType: 'bob' },
      gentleBackBlow: { icon: '🫷🏼', label: 'Gentle Blows', subtitle: 'Support Chest', fontSize: 0.5, animationType: 'gentle' },
      childAbdominal: { icon: '👊🏼', label: 'Less Force', subtitle: 'Be Careful', fontSize: 0.4, animationType: 'softThrust' },
      checkMouth: { icon: '👄', label: 'Check Mouth', subtitle: 'Remove if visible', fontSize: 0.5, animationType: 'pulse' },
      continue: { icon: '🌀', label: 'Continue Cycles', subtitle: 'Until help arrives', fontSize: 0.5, animationType: 'rotate' }
    }
  };

  // Animated Icon Component
  const AnimatedIcon = ({ config }) => {
    const groupRef = useRef();
    const iconRef = useRef();

    useFrame((state) => {
      if (!groupRef.current || !iconRef.current) return;
      const t = state.clock.elapsedTime;

      switch (config.animationType) {
        case 'pulse':
          iconRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.25);
          break;
        case 'ring':
          iconRef.current.rotation.z = Math.sin(t * 6) * 0.3;
          break;
        case 'strike':
          iconRef.current.position.y = Math.abs(Math.sin(t * 3)) * 0.3;
          iconRef.current.rotation.x = Math.sin(t * 3) * 0.2;
          break;
        case 'thrust':
          iconRef.current.position.z = Math.sin(t * 4) * 0.15;
          iconRef.current.scale.setScalar(1 + Math.abs(Math.sin(t * 4)) * 0.2);
          break;
        case 'rotate':
          iconRef.current.rotation.z = t * 1.5;
          break;
        case 'bob':
          iconRef.current.position.y = Math.sin(t * 2) * 0.15;
          break;
        case 'gentle':
          iconRef.current.position.y = Math.abs(Math.sin(t * 2.5)) * 0.2;
          iconRef.current.rotation.x = Math.sin(t * 2.5) * 0.15;
          break;
        case 'softThrust':
          iconRef.current.position.z = Math.sin(t * 3) * 0.1;
          iconRef.current.scale.setScalar(1 + Math.abs(Math.sin(t * 3)) * 0.15);
          break;
      }

      // icons thore peechay
      groupRef.current.position.z = -0.5;
    });

    return (
      <group ref={groupRef}>
        <group ref={iconRef}>
          <Text 
            fontSize={config.fontSize} 
            color="white" 
            outlineWidth={0.08} 
            outlineColor="#000"
            anchorX="center"
            anchorY="middle"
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
            outlineColor="#000"
          >
            {config.label}
          </Text>
          {config.subtitle && (
            <Text 
              position={[0, -0.75, 0]} 
              fontSize={0.15} 
              color="#FFEB3B"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.02}
              outlineColor="#000"
            >
              {config.subtitle}
            </Text>
          )}
        </group>
      </group>
    );
  };

  // Step visibility and positioning - WITH POSE DETECTION
  useFrame(() => {
    if (!poseDataRef.current) return;
    
    // Get pose data for detection
    const { leftShoulder, rightShoulder, centerChest, nose, centerHip, leftHip, rightHip } = poseDataRef.current;
    
    // Hide all icons first
    Object.values(modelRefs[victimType]).forEach(ref => {
      if (ref.current) ref.current.visible = false;
    });
    
    // Get current step key
    const stepKey = getStepKey(currentStep, victimType);
    const currentRef = modelRefs[victimType][stepKey];
    
    if (currentRef?.current) {
      currentRef.current.visible = true;
      
      // POSITION BASED ON POSE DETECTION
      if (victimType === 'adult') {
        switch(stepKey) {
          case 'identify':
            if (nose) {
              currentRef.current.position.x = (nose.x - 0.5) * 8;
              currentRef.current.position.y = -(nose.y - 0.5) * 6;
            }
            break;
          case 'callEmergency':
            if (nose) {
              currentRef.current.position.x = (nose.x - 0.5) * 8 + 0.5;
              currentRef.current.position.y = -(nose.y - 0.5) * 6 + 0.5;
            }
            break;
          case 'backBlow':
            if (leftShoulder) {
              currentRef.current.position.x = (leftShoulder.x - 0.5) * 8;
              currentRef.current.position.y = -(leftShoulder.y - 0.5) * 6;
            }
            break;
          case 'abdominalThrust':
            if (centerHip) {
              currentRef.current.position.x = (centerHip.x - 0.5) * 8;
              currentRef.current.position.y = -(centerHip.y - 0.5) * 6;
            }
            break;
          case 'continue':
            if (centerChest) {
              currentRef.current.position.x = (centerChest.x - 0.5) * 8;
              currentRef.current.position.y = -(centerChest.y - 0.5) * 6;
            }
            break;
        }
      } else if (victimType === 'child') {
        // CHILD MODEL - "KNEEL" MESSAGE NEECHE
        switch(stepKey) {
          case 'kneel':
            // KNEEL MESSAGE NEECHE (hip ke neeche)
            if (centerHip) {
              currentRef.current.position.x = (centerHip.x - 0.5) * 8;
              currentRef.current.position.y = -(centerHip.y - 0.5) * 6 - 2.0; // AUR NEECHE (-2.0)
            }
            break;
          case 'gentleBackBlow':
            if (leftShoulder) {
              currentRef.current.position.x = (leftShoulder.x - 0.5) * 8;
              currentRef.current.position.y = -(leftShoulder.y - 0.5) * 6;
            }
            break;
          case 'childAbdominal':
            if (centerHip) {
              currentRef.current.position.x = (centerHip.x - 0.5) * 8;
              currentRef.current.position.y = -(centerHip.y - 0.5) * 6 + 0.5;
            }
            break;
          case 'checkMouth':
            if (nose) {
              currentRef.current.position.x = (nose.x - 0.5) * 8;
              currentRef.current.position.y = -(nose.y - 0.5) * 6;
            }
            break;
          case 'continue':
            if (centerChest) {
              currentRef.current.position.x = (centerChest.x - 0.5) * 8;
              currentRef.current.position.y = -(centerChest.y - 0.5) * 6;
            }
            break;
        }
      }
      
      // Fixed Z position and face camera
      currentRef.current.position.z = 0.5;
      currentRef.current.lookAt(0, 0, 5);
    }
  });

  const getStepKey = (step, type) => {
    const keys = {
      adult: ['identify', 'callEmergency', 'backBlow', 'abdominalThrust', 'continue'],
      child: ['kneel', 'gentleBackBlow', 'childAbdominal', 'checkMouth', 'continue']
    };
    return keys[type][step - 1];
  };

  return (
    <>
      {/* Adult Model - CHILD KE JITNA SIZE */}
      {victimType === 'adult' && (
        <primitive
          object={adultModel.scene}
          position={[0, -1.7, 0]} // Adjusted position for new size
          scale={[0.55, 0.55, 0.55]} // CHILD KE JITNA (0.55)
          rotation={[0, 0, 0]}
        />
      )}

      {/* Child Model - SAME SIZE, ADJUSTED POSITION */}
      {victimType === 'child' && (
        <primitive
          object={childModel.scene}
          position={[0, -1.5, 0]} // UPAR
          scale={[0.55, 0.55, 0.55]} // SAME AS ADULT
          rotation={[0, 0, 0]}
        />
      )}

      {/* Adult Step Icons */}
      {Object.keys(stepConfigurations.adult).map((key) => (
        <group 
          key={`adult-${key}`} 
          ref={modelRefs.adult[key]} 
          visible={false}
        >
          <AnimatedIcon config={stepConfigurations.adult[key]} />
        </group>
      ))}

      {/* Child Step Icons */}
      {Object.keys(stepConfigurations.child).map((key) => (
        <group 
          key={`child-${key}`} 
          ref={modelRefs.child[key]} 
          visible={false}
        >
          <AnimatedIcon config={stepConfigurations.child[key]} />
        </group>
      ))}
    </>
  );
}

// Preload models
const preloadModels = () => {
  try {
    useGLTF.preload(process.env.PUBLIC_URL + '/assets/models/adult.glb');
    useGLTF.preload(process.env.PUBLIC_URL + '/assets/models/child.glb');
  } catch (e) {
    console.log("Could not preload choking models");
  }
};

preloadModels();