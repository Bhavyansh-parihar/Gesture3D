import React, { useEffect, useRef } from 'react';
import { useSceneStore } from '../../store/sceneStore';

// MediaPipe Hand landmark connections
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8], // Index
  [5, 9], [9, 10], [10, 11], [11, 12], // Middle
  [9, 13], [13, 14], [14, 15], [15, 16], // Ring
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20] // Pinky
];

const GestureOverlay: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { landmarks } = useSceneStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    if (landmarks && landmarks.length > 0) {
      // Draw connections (skeleton)
      ctx.strokeStyle = '#00aaff';
      ctx.lineWidth = 2;
      
      HAND_CONNECTIONS.forEach(([startIdx, endIdx]) => {
        const start = landmarks[startIdx];
        const end = landmarks[endIdx];
        
        ctx.beginPath();
        // Landmarks are normalized [0, 1], so scale to canvas dimensions
        ctx.moveTo(start.x * width, start.y * height);
        ctx.lineTo(end.x * width, end.y * height);
        ctx.stroke();
      });

      // Draw landmarks (joints)
      ctx.fillStyle = '#ffffff';
      landmarks.forEach((landmark) => {
        ctx.beginPath();
        ctx.arc(landmark.x * width, landmark.y * height, 3, 0, 2 * Math.PI);
        ctx.fill();
      });
    }
  }, [landmarks, width, height]);

  return (
    <canvas 
      ref={canvasRef}
      width={width}
      height={height}
      className="absolute top-0 left-0 w-full h-full pointer-events-none transform -scale-x-100" 
      // MediaPipe often gives coordinates that match a mirrored video feed, 
      // scaling -x mirrors the canvas to match the mirrored video.
    />
  );
};

export default GestureOverlay;
