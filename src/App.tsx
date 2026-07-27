import React from 'react';
import { Toaster } from 'react-hot-toast';
import { Leva } from 'leva';
import Viewer from './components/Viewer/Viewer';
import Toolbar from './components/Toolbar/Toolbar';
import WebcamTracker from './components/Webcam/WebcamTracker';
import UploadDropzone from './components/Upload/UploadDropzone';
import { useGestures } from './hooks/useGestures';

function App() {
  useGestures();
  
  return (
    <div className="w-full h-screen bg-neutral-950 text-white relative overflow-hidden flex flex-col">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Viewer />
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 pointer-events-none flex flex-col h-full justify-between p-6">
        <div className="flex justify-between items-start">
          <Toolbar />
          <div className="pointer-events-auto">
            {/* Webcam / Tracking overlay */}
            <WebcamTracker />
          </div>
        </div>
        
        {/* Upload dropzone at bottom if no model */}
        <div className="pointer-events-auto mx-auto w-full max-w-2xl">
          <UploadDropzone />
        </div>
      </div>

      {/* Debug panel */}
      <div className="absolute bottom-0 right-0 z-50 pointer-events-auto">
        <Leva collapsed={true} />
      </div>

      {/* Notifications */}
      <Toaster position="top-center" />
    </div>
  );
}

export default App;
