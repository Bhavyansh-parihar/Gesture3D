import React from 'react';
import { useSceneStore } from '../../store/sceneStore';
import { RotateCcw, UploadCloud, Hand } from 'lucide-react';

const Toolbar: React.FC = () => {
  const { isTracking, resetTransform, modelUrl, setModel } = useSceneStore();

  const handleReset = () => {
    resetTransform();
  };

  const handleClearModel = () => {
    setModel(null, null);
  };

  return (
    <div className="glass rounded-2xl p-4 flex flex-col gap-4 pointer-events-auto min-w-48 shadow-lg">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h1 className="font-bold text-lg tracking-wide bg-gradient-to-br from-white to-neutral-400 bg-clip-text text-transparent">Gesture3D</h1>
      </div>
      
      <div className="flex flex-col gap-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-neutral-400 flex items-center gap-2">
            <Hand size={16} /> Tracking
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isTracking ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
            {isTracking ? 'Active' : 'Offline'}
          </span>
        </div>

        {modelUrl && (
          <>
            <button 
              onClick={handleReset}
              className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 transition-colors py-2 rounded-lg mt-2"
            >
              <RotateCcw size={16} /> Reset Pose
            </button>
            <button 
              onClick={handleClearModel}
              className="flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors py-2 rounded-lg"
            >
              <UploadCloud size={16} /> Load New Model
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Toolbar;
