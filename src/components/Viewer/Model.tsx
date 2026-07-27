import React, { useEffect, useMemo, useRef } from 'react';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';
import { useSceneStore } from '../../store/sceneStore';

interface ModelProps {
  url: string;
  type: 'glb' | 'gltf' | 'obj';
}

const Model: React.FC<ModelProps> = ({ url, type }) => {
  const groupRef = useRef<THREE.Group>(null);
  const { position, rotation, scale, isGrabbed } = useSceneStore();
  
  // Conditionally load based on type
  const isGLTF = type === 'glb' || type === 'gltf';
  
  // We use useLoader. Note that useGLTF from drei can also be used for GLTF, 
  // but useLoader with explicit loaders is safer for dynamic formats.
  const gltfData = isGLTF ? useLoader(GLTFLoader, url) : null;
  const objData = !isGLTF ? useLoader(OBJLoader, url) : null;

  const modelScene = useMemo(() => {
    let sceneToUse: THREE.Object3D | null = null;
    
    if (isGLTF && gltfData) {
      sceneToUse = gltfData.scene.clone(); // Clone to allow reuse/reset
    } else if (!isGLTF && objData) {
      sceneToUse = objData.clone();
    }

    if (sceneToUse) {
      // Auto-center and normalize scale
      const box = new THREE.Box3().setFromObject(sceneToUse);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      
      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 2.0; // Desired bounding box size in world units
      const scaleFactor = targetSize / maxDim;

      sceneToUse.scale.setScalar(scaleFactor);
      
      // Recompute bounding box after scale
      const scaledBox = new THREE.Box3().setFromObject(sceneToUse);
      const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
      
      sceneToUse.position.x = -scaledCenter.x;
      sceneToUse.position.y = -scaledCenter.y;
      sceneToUse.position.z = -scaledCenter.z;

      // Ensure materials cast/receive shadows
      sceneToUse.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          // Clone material to avoid sharing state if multiple models are loaded
          if (child.material) {
            child.material = child.material.clone();
          }
        }
      });
    }

    return sceneToUse;
  }, [gltfData, objData, isGLTF]);

  // Apply transformations from store
  return (
    <group 
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {modelScene && <primitive object={modelScene} />}
      
      {/* Visual feedback when grabbed */}
      {isGrabbed && modelScene && (
        <boxHelper args={[modelScene, 0x00aaff]} />
      )}
    </group>
  );
};

export default Model;
