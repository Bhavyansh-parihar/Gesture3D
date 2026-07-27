import * as THREE from 'three';

// Linear interpolation for scalars
export const lerp = (start: number, end: number, t: number) => {
  return start + (end - start) * t;
};

// Exponential Moving Average (EMA) for 3D vectors
export const emaVector3 = (current: THREE.Vector3, target: THREE.Vector3, alpha: number) => {
  current.x = lerp(current.x, target.x, alpha);
  current.y = lerp(current.y, target.y, alpha);
  current.z = lerp(current.z, target.z, alpha);
  return current;
};

// Distance between two 3D points
export const distance3D = (p1: {x: number, y: number, z: number}, p2: {x: number, y: number, z: number}) => {
  return Math.sqrt(
    Math.pow(p2.x - p1.x, 2) + 
    Math.pow(p2.y - p1.y, 2) + 
    Math.pow(p2.z - p1.z, 2)
  );
};
