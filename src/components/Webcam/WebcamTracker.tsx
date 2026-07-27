import React, { useEffect, useRef, useState } from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { Camera, CameraOff } from 'lucide-react';
import { useHandTracking } from '../../hooks/useHandTracking';
import GestureOverlay from '../GestureOverlay/GestureOverlay';
import toast from 'react-hot-toast';

const WebcamTracker: React.FC = () => {
  const { isTracking, setTracking } = useSceneStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  
  // Initialize hand tracking hook
  const { isReady } = useHandTracking(videoRef);

  useEffect(() => {
    // Stop stream if tracking is turned off
    if (!isTracking && stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    }
  }, [isTracking, stream]);

  const toggleTracking = async () => {
    if (isTracking) {
      setTracking(false);
    } else {
      try {
        // Request default video stream without forcing low res
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: true 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          setStream(mediaStream);
          setTracking(true, 1.0);
          
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().catch(e => console.error("Play error:", e));
          };
        }
      } catch (err) {
        console.error("Error accessing webcam:", err);
        toast.error('Could not access webcam. Please check permissions.');
        setTracking(false);
      }
    }
  };

  return (
    <div className="glass rounded-2xl overflow-hidden shadow-lg border border-white/10 flex flex-col pointer-events-auto">
      <div className="relative w-48 h-36 bg-black flex items-center justify-center">
        {!isTracking || !stream ? (
          <div className="flex flex-col items-center justify-center text-neutral-600 gap-2">
            <CameraOff size={32} />
            <span className="text-[10px] uppercase font-bold tracking-widest">{!isReady ? 'Loading AI...' : 'Camera Off'}</span>
          </div>
        ) : null}
        
        <video 
          ref={videoRef}
          width={640}
          height={480}
          className={`absolute top-0 left-0 w-full h-full object-cover transform -scale-x-100 ${(!isTracking || !stream) ? 'hidden' : 'block'}`}
          playsInline
          muted
        />
        
        {isTracking && stream && (
          <GestureOverlay width={192} height={144} />
        )}
      </div>
      <div className="p-2 bg-black/40 flex justify-between items-center">
        <span className="text-xs text-neutral-400 font-medium">Hand Tracking</span>
        <button 
          onClick={toggleTracking}
          disabled={!isReady}
          className={`px-3 py-1 rounded text-xs font-bold transition-colors ${
            !isReady ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed' :
            isTracking ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
          }`}
        >
          {isTracking ? 'STOP' : 'START'}
        </button>
      </div>
    </div>
  );
};

export default WebcamTracker;
