import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { useSceneStore } from '../../store/sceneStore';
import Model from './Model';

const Viewer: React.FC = () => {
  const { modelUrl, modelType, isTracking } = useSceneStore();

  return (
    <Canvas shadows camera={{ position: [0, 2, 5], fov: 50 }}>
      <color attach="background" args={['#050505']} />
      
      <ambientLight intensity={0.5} />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={1} 
        castShadow 
        shadow-mapSize={2048}
      />
      
      <Environment preset="city" />

      <Suspense fallback={null}>
        {modelUrl && modelType ? (
          <Model url={modelUrl} type={modelType} />
        ) : null}
      </Suspense>

      <ContactShadows 
        resolution={1024} 
        scale={10} 
        blur={2} 
        opacity={0.5} 
        far={10} 
        color="#000000" 
      />

      <gridHelper args={[20, 20, '#111', '#111']} position={[0, -0.01, 0]} />

      <OrbitControls makeDefault enabled={!isTracking} />
    </Canvas>
  );
};

export default Viewer;
