import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { useSceneStore } from '../store/sceneStore';

export const useHandTracking = (videoRef: React.RefObject<HTMLVideoElement | null>) => {
  const { setTracking, setLandmarks } = useSceneStore();
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const [isReady, setIsReady] = useState(false);
  const lastVideoTimeRef = useRef<number>(-1);

  // Initialize MediaPipe HandLandmarker
  useEffect(() => {
    const initMediaPipe = async () => {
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
          numHands: 1, // Single hand support for now
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
        
        landmarkerRef.current = handLandmarker;
        setIsReady(true);
      } catch (error) {
        console.error('Failed to initialize MediaPipe:', error);
      }
    };

    initMediaPipe();

    return () => {
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, []);

  // Frame processing loop
  useEffect(() => {
    let lastTime = 0;
    
    const detectHands = (time: number) => {
      if (videoRef.current && landmarkerRef.current && isReady) {
        const video = videoRef.current;
        // Ensure video is playing and has valid dimensions
        if (video.readyState >= 2 && video.videoWidth > 0) {
          // Only run detection if the video frame has advanced
          if (video.currentTime !== lastVideoTimeRef.current) {
            lastVideoTimeRef.current = video.currentTime;
            
            // time from requestAnimationFrame is monotonically increasing
            try {
              const results = landmarkerRef.current.detectForVideo(video, time);

              if (results.landmarks && results.landmarks.length > 0) {
                const landmarks = results.landmarks[0];
                setLandmarks(landmarks);
                setTracking(true, 1.0);
              } else {
                setLandmarks(null);
                setTracking(true, 0);
              }
            } catch (e) {
              console.error("Detection error:", e);
            }
          }
        }
      }
      
      requestRef.current = requestAnimationFrame(detectHands);
    };

    if (isReady) {
      requestRef.current = requestAnimationFrame(detectHands);
    }

    return () => {
      cancelAnimationFrame(requestRef.current);
    };
  }, [isReady, setLandmarks, setTracking, videoRef]);

  return { isReady };
};
