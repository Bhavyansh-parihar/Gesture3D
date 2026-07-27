import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useSceneStore } from '../../store/sceneStore';
import { Upload } from 'lucide-react';
import toast from 'react-hot-toast';

const UploadDropzone: React.FC = () => {
  const { modelUrl, setModel } = useSceneStore();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension === 'glb' || extension === 'gltf' || extension === 'obj') {
      const url = URL.createObjectURL(file);
      setModel(url, extension as 'glb' | 'gltf' | 'obj');
      toast.success(`Loaded ${file.name}`);
    } else {
      toast.error('Unsupported file format. Please use GLB, GLTF, or OBJ.');
    }
  }, [setModel]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'model/gltf-binary': ['.glb'],
      'model/gltf+json': ['.gltf'],
      'text/plain': ['.obj']
    },
    maxFiles: 1
  });

  if (modelUrl) return null;

  return (
    <div 
      {...getRootProps()} 
      className={`glass rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all ${
        isDragActive ? 'border-blue-500 bg-blue-500/10' : 'border-white/20 hover:border-white/40 hover:bg-white/5'
      }`}
    >
      <input {...getInputProps()} />
      <Upload size={48} className="mx-auto mb-4 text-neutral-400" />
      <h3 className="text-xl font-bold mb-2">Upload 3D Model</h3>
      <p className="text-neutral-400 text-sm">Drag and drop a GLB, GLTF, or OBJ file here, or click to select</p>
    </div>
  );
};

export default UploadDropzone;
