import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const TestTracking: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string>('');
  const landmarkerRef = useRef<HandLandmarker | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
        );
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: 'CPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
        
        landmarkerRef.current = handLandmarker;
        setIsReady(true);
      } catch (e: any) {
        setError(`Init Error: ${e.message}`);
      }
    };
    init();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (e: any) {
      setError(`Camera Error: ${e.message}`);
    }
  };

  useEffect(() => {
    if (!isReady) return;
    
    let animationFrameId: number;
    let lastTime = -1;

    const detect = (time: number) => {
      if (videoRef.current && canvasRef.current && landmarkerRef.current) {
        const video = videoRef.current;
        if (video.readyState >= 2 && video.currentTime !== lastTime) {
          lastTime = video.currentTime;
          try {
            const results = landmarkerRef.current.detectForVideo(video, time);
            
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
              if (results.landmarks && results.landmarks.length > 0) {
                ctx.fillStyle = 'red';
                for (const lm of results.landmarks[0]) {
                  ctx.beginPath();
                  ctx.arc(lm.x * canvasRef.current.width, lm.y * canvasRef.current.height, 5, 0, 2 * Math.PI);
                  ctx.fill();
                }
              }
            }
          } catch (e: any) {
            console.error(e);
          }
        }
      }
      animationFrameId = requestAnimationFrame(detect);
    };

    animationFrameId = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isReady]);

  return (
    <div className="p-8 text-white">
      <h1 className="text-2xl font-bold mb-4">Hand Tracking Debugger</h1>
      <p className="mb-4 text-neutral-400">Status: {isReady ? 'Model Loaded' : 'Loading Model...'}</p>
      
      {error && <div className="bg-red-500/20 text-red-400 p-4 rounded mb-4">{error}</div>}
      
      <button 
        onClick={startCamera}
        disabled={!isReady}
        className="px-4 py-2 bg-blue-500 rounded disabled:opacity-50 mb-4"
      >
        Start Camera
      </button>

      <div className="relative w-[640px] h-[480px] bg-neutral-900 border border-neutral-700">
        <video 
          ref={videoRef} 
          width={640} 
          height={480} 
          className="absolute inset-0 transform -scale-x-100 opacity-50"
          muted 
          playsInline 
        />
        <canvas 
          ref={canvasRef} 
          width={640} 
          height={480} 
          className="absolute inset-0 transform -scale-x-100 pointer-events-none" 
        />
      </div>
    </div>
  );
};

export default TestTracking;
