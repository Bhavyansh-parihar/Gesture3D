import { useEffect, useRef } from 'react';
import { useSceneStore } from '../store/sceneStore';
import { distance3D } from '../utils/math';
import * as THREE from 'three';

const PINCH_THRESHOLD = 0.05;
const SCALE_SENSITIVITY = 5.0;
const ROTATION_SENSITIVITY = 3.0;

export const useGestures = () => {
  // Only subscribe to landmarks to avoid infinite render loops
  const landmarks = useSceneStore((state) => state.landmarks);
  
  const prevPinchCenter = useRef<THREE.Vector3 | null>(null);
  const prevPinchDist = useRef<number | null>(null);
  const prevPalmNormal = useRef<THREE.Vector3 | null>(null);

  useEffect(() => {
    // Read current state values without subscribing to them
    const state = useSceneStore.getState();
    const { gestureState, isGrabbed, position, rotation, scale, setGestureState, setGrabbed, setTransform } = state;

    if (!landmarks || landmarks.length === 0) {
      if (isGrabbed) {
        setGrabbed(false);
        setGestureState('idle');
      }
      prevPinchCenter.current = null;
      prevPinchDist.current = null;
      prevPalmNormal.current = null;
      return;
    }

    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const wrist = landmarks[0];
    const indexBase = landmarks[5];
    const middleBase = landmarks[9];
    const pinkyBase = landmarks[17];

    // Detect if fingers are crossed (Index and Middle finger)
    // If crossed, the vector between their tips will point opposite to the vector between their bases
    const baseLine = new THREE.Vector3().subVectors(
      new THREE.Vector3(middleBase.x, middleBase.y, middleBase.z),
      new THREE.Vector3(indexBase.x, indexBase.y, indexBase.z)
    );
    const tipLine = new THREE.Vector3().subVectors(
      new THREE.Vector3(middleTip.x, middleTip.y, middleTip.z),
      new THREE.Vector3(indexTip.x, indexTip.y, indexTip.z)
    );
    
    // If dot product is negative, the tips have crossed each other relative to their bases
    const isFingersCrossed = baseLine.dot(tipLine) < -0.01; 

    if (isFingersCrossed) {
      if (isGrabbed || gestureState !== 'idle') {
        setGrabbed(false);
        setGestureState('idle');
      }
      prevPinchCenter.current = null;
      prevPinchDist.current = null;
      prevPalmNormal.current = null;
      return; // Block any further action
    }

    const dist = distance3D(thumbTip, indexTip);
    const isPinching = dist < PINCH_THRESHOLD;
    
    // Scale tracking: thumb-index distance when NOT pinching
    const isScaling = !isPinching && dist > 0.15;
    
    const pinchCenterX = (thumbTip.x + indexTip.x) / 2;
    const pinchCenterY = (thumbTip.y + indexTip.y) / 2;
    const pinchCenterZ = (thumbTip.z + indexTip.z) / 2;
    
    // Reverse X since webcam is mirrored
    const currentCenter = new THREE.Vector3(
      -(pinchCenterX - 0.5) * 15,
      -(pinchCenterY - 0.5) * 10,
      -pinchCenterZ * 10
    );

    // Calculate palm normal for rotation safely
    const vec1 = new THREE.Vector3(indexBase.x - wrist.x, indexBase.y - wrist.y, indexBase.z - wrist.z);
    const vec2 = new THREE.Vector3(pinkyBase.x - wrist.x, pinkyBase.y - wrist.y, pinkyBase.z - wrist.z);
    const currentPalmNormal = new THREE.Vector3().crossVectors(vec1, vec2);
    if (currentPalmNormal.lengthSq() > 0) {
      currentPalmNormal.normalize();
    } else {
      currentPalmNormal.set(0,1,0);
    }

    if (isPinching) {
      if (gestureState !== 'pinching') {
        setGestureState('pinching');
        setGrabbed(true);
      }

      if (prevPinchCenter.current && isGrabbed) {
        // Translation
        const deltaPos = new THREE.Vector3().subVectors(currentCenter, prevPinchCenter.current);
        const newPos = position.clone().add(deltaPos);
        
        // Rotation (twisting wrist)
        const newRot = rotation.clone();
        if (prevPalmNormal.current) {
           const deltaRotX = (currentPalmNormal.y - prevPalmNormal.current.y) * ROTATION_SENSITIVITY;
           const deltaRotY = (currentPalmNormal.x - prevPalmNormal.current.x) * ROTATION_SENSITIVITY;
           
           if (!isNaN(deltaRotX) && !isNaN(deltaRotY)) {
             newRot.x += deltaRotX;
             newRot.y += deltaRotY;
           }
        }

        if (!isNaN(newPos.x) && !isNaN(newRot.x)) {
          setTransform({ position: newPos, rotation: newRot });
        }
      }
      
      prevPinchCenter.current = currentCenter.clone();
      prevPalmNormal.current = currentPalmNormal.clone();
      prevPinchDist.current = null;
    } else if (isScaling) {
      if (gestureState !== 'scaling') {
        setGestureState('scaling');
        setGrabbed(false);
      }

      if (prevPinchDist.current !== null) {
        const deltaScale = (dist - prevPinchDist.current) * SCALE_SENSITIVITY;
        const newScale = scale.clone().addScalar(deltaScale);
        
        // Clamp scale safely
        if (!isNaN(newScale.x)) {
          newScale.clampScalar(0.1, 10);
          setTransform({ scale: newScale });
        }
      }

      prevPinchDist.current = dist;
      prevPinchCenter.current = null;
      prevPalmNormal.current = null;
    } else {
      if (gestureState !== 'idle') {
        setGestureState('idle');
        setGrabbed(false);
      }
      prevPinchCenter.current = null;
      prevPinchDist.current = null;
      prevPalmNormal.current = null;
    }

  }, [landmarks]); // ONLY trigger on landmarks change
};
