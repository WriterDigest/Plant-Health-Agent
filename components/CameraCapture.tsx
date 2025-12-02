import React, { useRef, useState, useEffect } from 'react';
import { Camera, Upload, X, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { Button } from './Button';

interface CameraCaptureProps {
  onCapture: (imageData: string) => void;
  onCancel: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onCancel }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setIsCameraActive(true);
      setError(null);
    } catch (err) {
      console.error("Camera error:", err);
      setError("Unable to access camera. Please verify permissions or use file upload.");
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        stopCamera();
        onCapture(dataUrl);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        onCapture(result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Header */}
      <div className="absolute top-0 w-full p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/50 to-transparent">
        <button onClick={onCancel} className="text-white p-2 rounded-full bg-black/20 backdrop-blur-sm">
          <X className="w-6 h-6" />
        </button>
        <div className="text-white font-medium">Scan Plant</div>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* Main Viewport */}
      <div className="flex-1 relative bg-gray-900 flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-white text-center p-6 max-w-md">
            <Camera className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="mb-6">{error}</p>
            <Button onClick={() => fileInputRef.current?.click()} variant="secondary" icon={<Upload className="w-4 h-4"/>}>
              Upload Image Instead
            </Button>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <canvas ref={canvasRef} className="hidden" />
        
        {/* Helper Guide Overlay */}
        {!error && (
          <div className="absolute inset-0 border-[3rem] border-black/30 pointer-events-none">
            <div className="w-full h-full border-2 border-white/50 relative">
               <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-white"></div>
               <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-white"></div>
               <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-white"></div>
               <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-white"></div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-900 p-6 pb-8 flex justify-around items-center">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-3 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition"
        >
          <ImageIcon className="w-6 h-6" />
        </button>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          accept="image/*" 
          className="hidden" 
          onChange={handleFileUpload}
        />

        <button 
          onClick={takePhoto}
          disabled={!!error}
          className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-transparent hover:bg-white/10 transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="w-16 h-16 rounded-full bg-white"></div>
        </button>

        <button 
          onClick={() => {
            stopCamera();
            startCamera();
          }}
          className="p-3 rounded-full bg-gray-800 text-white hover:bg-gray-700 transition"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
