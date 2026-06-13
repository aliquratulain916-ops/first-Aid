import { useFrame } from '@react-three/fiber';
import { useRef, useEffect } from 'react';
import { Text, useGLTF } from '@react-three/drei';

export default function StepARModel_burns({
  currentStep,
  arConfig,
  poseDataRef,
  burnDegree,
  bodyPart,
}) {
  // Load model for current body part
  const model = useGLTF(`/assets/models/${bodyPart}.glb`);

  // Make model transparent - ARMS KO TRANSPARENT KARNA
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

  // References for each burn degree and step
  const modelRefs = {
    first: {
      stop: useRef(),
      cool: useRef(),
      protect: useRef(),
      assess: useRef(),
    },
    second: {
      stopCool: useRef(),
      blisters: useRef(),
      ointment: useRef(),
      dressing: useRef(),
      medical: useRef(),
    },
    third: {
      emergency: useRef(),
      clothing: useRef(),
      nowater: useRef(),
      elevate: useRef(),
      monitor: useRef(),
    },
  };

  // Get model size and position - ARMS KA SIZE THORA BARA FOR VISIBILITY
  const getModelConfig = () => {
    switch(bodyPart) {
      case 'arm':
        return { scale: [1.0, 1.0, 1.0], position: [0.5, 1.5, 3] }; // ← ARMS THORA BARA (0.2) & UPAR
      case 'leg':
        return { scale: [0.04, 0.04, 0.04], position: [0, -1.5, 0] };
      case 'chest':
        return { scale: [4.0, 4.0, 4.0], position: [0, -0.2, 0] };
      case 'face':
        return { scale: [0.6, 0.6, 0.6], position: [0, -1.0, 0] };
      default:
        return { scale: [1.0, 1.0, 1.0], position: [0, -0.8, 0] };
    }
  };

  const modelConfig = getModelConfig();

  // Baaki sab code same hai...
  const stepConfigurations = {
    first: {
      stop: {
        icon: '🛑',
        label: 'Remove from heat',
        fontSize: 0.5,
        animationType: 'pulse'
      },
      cool: {
        icon: '💧',
        label: '10-15 minutes',
        subtitle: 'Cool water',
        fontSize: 0.5,
        animationType: 'flow'
      },
      protect: {
        icon: '🩹',
        label: 'Sterile Dressing',
        fontSize: 0.5,
        animationType: 'gentle'
      },
      assess: {
        icon: '📋',
        label: 'Medical Assessment',
        subtitle: 'If greater than 3 inches',
        fontSize: 0.5,
        animationType: 'pulse'
      }
    },
    second: {
      stopCool: {
        icon: '🛑💧',
        label: '15-20 minutes',
        subtitle: 'Stop & Cool',
        fontSize: 0.4,
        animationType: 'flow'
      },
      blisters: {
        icon: '⚠️',
        label: 'Do NOT break blisters',
        fontSize: 0.5,
        animationType: 'pulse'
      },
      ointment: {
        icon: '💊',
        label: 'Antibiotic Ointment',
        fontSize: 0.5,
        animationType: 'rotate'
      },
      dressing: {
        icon: '🩹',
        label: 'Sterile Dressing',
        fontSize: 0.5,
        animationType: 'gentle'
      },
      medical: {
        icon: '🏥',
        label: 'Seek Medical Help',
        fontSize: 0.5,
        animationType: 'pulse'
      }
    },
    third: {
      emergency: {
        icon: '🚨',
        label: 'CALL 1122',
        fontSize: 0.5,
        animationType: 'urgent'
      },
      clothing: {
        icon: '👕',
        label: 'Do NOT remove',
        subtitle: 'Leave clothing',
        fontSize: 0.5,
        animationType: 'shake'
      },
      nowater: {
        icon: '🚫💧',
        label: 'NO WATER',
        fontSize: 0.4,
        animationType: 'shake'
      },
      elevate: {
        icon: '⬆️',
        label: 'Elevate Area',
        fontSize: 0.5,
        animationType: 'rise'
      },
      monitor: {
        icon: '📊',
        label: 'Monitor',
        subtitle: 'Breathing',
        fontSize: 0.5,
        animationType: 'pulse'
      }
    }
  };

  // Animated Icon component
  const AnimatedIcon = ({ stepKey, config, burnDegree }) => {
    const groupRef = useRef();
    const iconRef = useRef();

    useFrame((state) => {
      if (!groupRef.current || !iconRef.current) return;

      const time = state.clock.elapsedTime;

      switch(config.animationType) {
        case 'pulse':
          const pulse = 1 + Math.sin(time * 3) * 0.2;
          iconRef.current.scale.setScalar(pulse);
          break;
        case 'flow':
          iconRef.current.position.y = Math.sin(time * 2) * 0.2;
          const flowScale = 1 + Math.sin(time * 2) * 0.1;
          iconRef.current.scale.setScalar(flowScale);
          break;
        case 'gentle':
          iconRef.current.position.y = Math.sin(time * 1.5) * 0.1;
          iconRef.current.rotation.z = Math.sin(time * 1.5) * 0.05;
          break;
        case 'rotate':
          iconRef.current.rotation.z = time * 1.5;
          break;
        case 'urgent':
          const urgentScale = 1 + Math.abs(Math.sin(time * 5)) * 0.3;
          iconRef.current.scale.setScalar(urgentScale);
          iconRef.current.rotation.z = Math.sin(time * 5) * 0.1;
          break;
        case 'shake':
          iconRef.current.position.x = Math.sin(time * 8) * 0.1;
          iconRef.current.rotation.z = Math.sin(time * 8) * 0.15;
          break;
        case 'rise':
          iconRef.current.position.y = Math.abs(Math.sin(time * 2)) * 0.3;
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

          {config.subtitle && (
            <Text
              position={[0, -0.75, 0]}
              fontSize={0.15}
              color="#FFEB3B"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.02}
              outlineColor="#000000"
              outlineOpacity={0.8}
            >
              {config.subtitle}
            </Text>
          )}
        </group>
      </group>
    );
  };

  // Main animation frame
  useFrame(() => {
    if (!poseDataRef.current) return;

    const bodyPartPos = poseDataRef.current[`${bodyPart}Center`];

    Object.values(modelRefs[burnDegree]).forEach(ref => {
      if (ref.current) {
        ref.current.visible = false;
      }
    });

    const stepKey = getStepKey(currentStep, burnDegree);
    const currentRef = modelRefs[burnDegree][stepKey];
    
    if (currentRef?.current && bodyPartPos) {
      currentRef.current.visible = true;
      
      if (burnDegree === 'first') {
        switch(currentStep) {
          case 1:
          case 2:
          case 3:
            currentRef.current.position.x = (bodyPartPos.x - 0.5) * 8;
            currentRef.current.position.y = -(bodyPartPos.y - 0.5) * 6;
            currentRef.current.position.z = 0;
            break;
          case 4:
            currentRef.current.position.x = 0;
            currentRef.current.position.y = 0;
            currentRef.current.position.z = 0;
            break;
        }
      } else if (burnDegree === 'second') {
        switch(currentStep) {
          case 1:
          case 2:
          case 3:
          case 4:
            currentRef.current.position.x = (bodyPartPos.x - 0.5) * 8;
            currentRef.current.position.y = -(bodyPartPos.y - 0.5) * 6;
            currentRef.current.position.z = 0;
            break;
          case 5:
            currentRef.current.position.x = 0;
            currentRef.current.position.y = 0;
            currentRef.current.position.z = 0;
            break;
        }
      } else {
        switch(currentStep) {
          case 1:
            currentRef.current.position.x = 0;
            currentRef.current.position.y = 0.5;
            currentRef.current.position.z = 0;
            break;
          case 2:
          case 3:
            currentRef.current.position.x = (bodyPartPos.x - 0.5) * 8;
            currentRef.current.position.y = -(bodyPartPos.y - 0.5) * 6;
            currentRef.current.position.z = 0;
            break;
          case 4:
            currentRef.current.position.x = (bodyPartPos.x - 0.5) * 8;
            currentRef.current.position.y = -(bodyPartPos.y - 0.5) * 6 + 0.5;
            currentRef.current.position.z = 0;
            break;
          case 5:
            if (poseDataRef.current.chestCenter) {
              currentRef.current.position.x = (poseDataRef.current.chestCenter.x - 0.5) * 8;
              currentRef.current.position.y = -(poseDataRef.current.chestCenter.y - 0.5) * 6;
              currentRef.current.position.z = 0;
            }
            break;
        }
      }
      
      currentRef.current.lookAt(0, 0, 5);
    }
  });

  const getStepKey = (step, degree) => {
    const keys = {
      first: ['stop', 'cool', 'protect', 'assess'],
      second: ['stopCool', 'blisters', 'ointment', 'dressing', 'medical'],
      third: ['emergency', 'clothing', 'nowater', 'elevate', 'monitor']
    };
    return keys[degree][step - 1];
  };

  return (
    <>
      {/* Transparent Model with proper sizing */}
      <primitive
        object={model.scene}
        position={modelConfig.position}
        scale={modelConfig.scale}
      />

      {/* Render animated icons */}
      {Object.keys(stepConfigurations.first).map((key) => (
        <group 
          key={`first-${key}`}
          ref={modelRefs.first[key]}
          visible={false}
        >
          <AnimatedIcon 
            stepKey={key}
            config={stepConfigurations.first[key]}
            burnDegree="first"
          />
        </group>
      ))}

      {Object.keys(stepConfigurations.second).map((key) => (
        <group 
          key={`second-${key}`}
          ref={modelRefs.second[key]}
          visible={false}
        >
          <AnimatedIcon 
            stepKey={key}
            config={stepConfigurations.second[key]}
            burnDegree="second"
          />
        </group>
      ))}

      {Object.keys(stepConfigurations.third).map((key) => (
        <group 
          key={`third-${key}`}
          ref={modelRefs.third[key]}
          visible={false}
        >
          <AnimatedIcon 
            stepKey={key}
            config={stepConfigurations.third[key]}
            burnDegree="third"
          />
        </group>
      ))}
    </>
  );
}