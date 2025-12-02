import React, { useState, useEffect } from 'react';
import { Camera, History as HistoryIcon, Leaf, Plus } from 'lucide-react';
import { CameraCapture } from './components/CameraCapture';
import { DiagnosisResult } from './components/DiagnosisResult';
import { History } from './components/History';
import { Button } from './components/Button';
import { analyzePlantImage } from './services/geminiService';
import { DiagnosisRecord, ViewState } from './types';
import { v4 as uuidv4 } from 'uuid';

// Helper for simple unique IDs without external lib overhead if needed, 
// but uuid is standard. Since we can't install, use a simple random string.
const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [currentDiagnosis, setCurrentDiagnosis] = useState<DiagnosisRecord | null>(null);
  const [history, setHistory] = useState<DiagnosisRecord[]>([]);

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('adk_plant_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history when it changes
  useEffect(() => {
    localStorage.setItem('adk_plant_history', JSON.stringify(history));
  }, [history]);

  const handleCapture = async (imageData: string) => {
    setView('ANALYZING');
    
    // Call Gemini Service
    const result = await analyzePlantImage(imageData);
    
    const record: DiagnosisRecord = {
      ...result,
      id: generateId(),
      timestamp: Date.now(),
      imageUrl: imageData
    };

    // Only save if it's a valid plant analysis (optional logic, keeping all for now)
    setHistory(prev => [record, ...prev]);
    setCurrentDiagnosis(record);
    setView('RESULT');
  };

  const renderContent = () => {
    switch (view) {
      case 'CAMERA':
        return (
          <CameraCapture 
            onCapture={handleCapture} 
            onCancel={() => setView('HOME')} 
          />
        );
      
      case 'ANALYZING':
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-leaf-50 p-6 text-center animate-fade-in">
            <div className="relative w-24 h-24 mb-8">
              <div className="absolute inset-0 border-4 border-leaf-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-leaf-600 rounded-full border-t-transparent animate-spin"></div>
              <Leaf className="absolute inset-0 m-auto text-leaf-600 w-8 h-8 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Analyzing Plant Health</h2>
            <p className="text-gray-600 max-w-xs">
              Our AI is examining the image for diseases, pests, and nutrient deficiencies...
            </p>
          </div>
        );

      case 'RESULT':
        return currentDiagnosis ? (
          <DiagnosisResult 
            diagnosis={currentDiagnosis} 
            onBack={() => setView('HOME')} 
          />
        ) : null;

      case 'HISTORY':
        return (
          <History 
            records={history} 
            onSelect={(record) => {
              setCurrentDiagnosis(record);
              setView('RESULT');
            }}
            onBack={() => setView('HOME')}
          />
        );

      case 'HOME':
      default:
        return (
          <div className="flex flex-col min-h-screen bg-leaf-50">
            {/* Header */}
            <div className="bg-white p-6 pb-12 rounded-b-[2.5rem] shadow-sm relative z-10">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="bg-leaf-100 p-2 rounded-lg">
                     <Leaf className="text-leaf-600 w-6 h-6" />
                  </div>
                  <h1 className="text-xl font-bold text-gray-900 tracking-tight">ADK Agent</h1>
                </div>
                <button 
                  onClick={() => setView('HISTORY')}
                  className="p-2 text-gray-400 hover:text-leaf-600 transition"
                >
                  <HistoryIcon className="w-6 h-6" />
                </button>
              </div>
              
              <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
                Heal your <br />
                <span className="text-leaf-600">crops today.</span>
              </h2>
              <p className="text-gray-500 mb-6">
                Take a photo of your plant to instantly identify diseases and get treatment plans.
              </p>

              <div className="flex gap-4">
                 <div className="flex-1 bg-leaf-600/10 p-4 rounded-xl border border-leaf-100">
                    <div className="text-2xl font-bold text-leaf-700">{history.length}</div>
                    <div className="text-xs text-leaf-800 font-medium uppercase tracking-wide">Scans</div>
                 </div>
                 <div className="flex-1 bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <div className="text-2xl font-bold text-blue-700">
                        {history.filter(h => h.healthStatus === 'Healthy').length}
                    </div>
                    <div className="text-xs text-blue-800 font-medium uppercase tracking-wide">Healthy</div>
                 </div>
              </div>
            </div>

            {/* Main Action */}
            <div className="flex-1 flex flex-col items-center justify-center p-6 -mt-8">
              <div className="relative group cursor-pointer" onClick={() => setView('CAMERA')}>
                <div className="absolute inset-0 bg-leaf-400 rounded-full blur-xl opacity-40 group-hover:opacity-60 transition duration-500 animate-pulse"></div>
                <button className="relative w-24 h-24 bg-gradient-to-tr from-leaf-600 to-leaf-400 rounded-full shadow-xl flex items-center justify-center text-white transform group-hover:scale-105 transition duration-300">
                  <Camera className="w-10 h-10" />
                </button>
              </div>
              <p className="mt-6 font-semibold text-gray-600">Tap to Scan</p>
            </div>
            
            {/* Recent Items Preview */}
            {history.length > 0 && (
                <div className="bg-white p-6 rounded-t-[2rem] shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-gray-800">Recent Scans</h3>
                        <button onClick={() => setView('HISTORY')} className="text-xs font-bold text-leaf-600 uppercase">View All</button>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                        {history.slice(0, 5).map(h => (
                            <div key={h.id} onClick={() => { setCurrentDiagnosis(h); setView('RESULT'); }} className="shrink-0 w-32 cursor-pointer">
                                <img src={h.imageUrl} className="w-32 h-32 rounded-xl object-cover mb-2 shadow-sm" alt={h.diseaseName} />
                                <p className="font-medium text-sm text-gray-800 truncate">{h.diseaseName}</p>
                                <p className="text-xs text-gray-500">{new Date(h.timestamp).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="bg-white min-h-screen font-sans text-gray-900 selection:bg-leaf-200">
      {renderContent()}
    </div>
  );
};

export default App;
