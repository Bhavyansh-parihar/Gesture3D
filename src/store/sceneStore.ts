import { create } from 'zustand';
import * as THREE from 'three';

export type GestureState = 'idle' | 'pinching' | 'rotating' | 'scaling';

interface SceneState {
  // Model Data
  modelUrl: string | null;
  modelType: 'glb' | 'gltf' | 'obj' | null;
  
  // Tracking
  isTracking: boolean;
  trackingConfidence: number;
  landmarks: { x: number; y: number; z: number }[] | null;
  
  // Interaction
  gestureState: GestureState;
  isGrabbed: boolean;
  
  // Object Transform
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
  
  // Actions
  setModel: (url: string | null, type: 'glb' | 'gltf' | 'obj' | null) => void;
  setTracking: (isTracking: boolean, confidence?: number) => void;
  setLandmarks: (landmarks: { x: number; y: number; z: number }[] | null) => void;
  setGestureState: (state: GestureState) => void;
  setGrabbed: (grabbed: boolean) => void;
  setTransform: (transform: Partial<{ position: THREE.Vector3; rotation: THREE.Euler; scale: THREE.Vector3 }>) => void;
  resetTransform: () => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  modelUrl: null,
  modelType: null,
  
  isTracking: false,
  trackingConfidence: 0,
  landmarks: null,
  
  gestureState: 'idle',
  isGrabbed: false,
  
  position: new THREE.Vector3(0, 0, 0),
  rotation: new THREE.Euler(0, 0, 0),
  scale: new THREE.Vector3(1, 1, 1),
  
  setModel: (url, type) => set({ modelUrl: url, modelType: type }),
  setTracking: (isTracking, confidence = 0) => set({ isTracking, trackingConfidence: confidence }),
  setLandmarks: (landmarks) => set({ landmarks }),
  setGestureState: (gestureState) => set({ gestureState }),
  setGrabbed: (isGrabbed) => set({ isGrabbed }),
  
  setTransform: (transform) => set((state) => ({
    position: transform.position !== undefined ? transform.position : state.position,
    rotation: transform.rotation !== undefined ? transform.rotation : state.rotation,
    scale: transform.scale !== undefined ? transform.scale : state.scale,
  })),
  
  resetTransform: () => set({
    position: new THREE.Vector3(0, 0, 0),
    rotation: new THREE.Euler(0, 0, 0),
    scale: new THREE.Vector3(1, 1, 1),
    gestureState: 'idle',
    isGrabbed: false
  })
}));
