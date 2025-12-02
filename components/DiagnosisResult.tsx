import React from 'react';
import { DiagnosisRecord, HealthStatus } from '../types';
import { AlertCircle, CheckCircle, HelpCircle, Droplet, Sprout, ShieldAlert, FlaskConical, Leaf } from 'lucide-react';

interface DiagnosisResultProps {
  diagnosis: DiagnosisRecord;
  onBack: () => void;
}

export const DiagnosisResult: React.FC<DiagnosisResultProps> = ({ diagnosis, onBack }) => {
  const getStatusColor = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.HEALTHY: return 'bg-green-100 text-green-800 border-green-200';
      case HealthStatus.DISEASED: return 'bg-red-100 text-red-800 border-red-200';
      case HealthStatus.UNKNOWN: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: HealthStatus) => {
    switch (status) {
      case HealthStatus.HEALTHY: return <CheckCircle className="w-6 h-6 text-green-600" />;
      case HealthStatus.DISEASED: return <AlertCircle className="w-6 h-6 text-red-600" />;
      default: return <HelpCircle className="w-6 h-6 text-yellow-600" />;
    }
  };

  return (
    <div className="pb-24 animate-fade-in">
      {/* Hero Image */}
      <div className="relative h-64 w-full bg-gray-100">
        <img 
          src={diagnosis.imageUrl} 
          alt="Analyzed Plant" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
          <div className="p-6 text-white w-full">
            <div className="flex justify-between items-end">
                <div>
                   <h2 className="text-2xl font-bold">{diagnosis.diseaseName}</h2>
                   <p className="opacity-90 text-sm mt-1">{new Date(diagnosis.timestamp).toLocaleDateString()}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-white/20 backdrop-blur-md border border-white/30`}>
                    {(diagnosis.confidence * 100).toFixed(0)}% Confidence
                </div>
            </div>
          </div>
        </div>
        <button 
            onClick={onBack}
            className="absolute top-4 left-4 p-2 bg-black/30 hover:bg-black/50 backdrop-blur-md rounded-full text-white transition"
        >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 -mt-6 relative z-10">
        
        {/* Status Card */}
        <div className="bg-white rounded-xl shadow-lg p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(diagnosis.healthStatus)} flex items-center gap-2`}>
                    {getStatusIcon(diagnosis.healthStatus)}
                    {diagnosis.healthStatus}
                </span>
            </div>
            <p className="text-gray-700 leading-relaxed">
                {diagnosis.description}
            </p>
        </div>

        {!diagnosis.isPlant ? (
             <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
                <HelpCircle className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">Not a Plant?</h3>
                <p className="text-yellow-700">The AI could not confidently identify a plant in this image. Please try capturing a clearer photo of the leaf or affected area.</p>
             </div>
        ) : (
            <>
                {/* Treatments */}
                {diagnosis.healthStatus !== HealthStatus.HEALTHY && (
                    <div className="grid md:grid-cols-2 gap-6 mb-6">
                        {/* Chemical */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-red-50 p-4 border-b border-red-100 flex items-center gap-2">
                                <FlaskConical className="w-5 h-5 text-red-600" />
                                <h3 className="font-semibold text-red-900">Chemical Treatments</h3>
                            </div>
                            <div className="p-4">
                                {diagnosis.chemicalTreatments.length > 0 ? (
                                    <ul className="space-y-2">
                                        {diagnosis.chemicalTreatments.map((t, i) => (
                                            <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0" />
                                                <span>{t}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-400 italic text-sm">No specific chemical treatments recommended.</p>
                                )}
                            </div>
                        </div>

                        {/* Organic */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="bg-green-50 p-4 border-b border-green-100 flex items-center gap-2">
                                <Leaf className="w-5 h-5 text-green-600" />
                                <h3 className="font-semibold text-green-900">Organic Remedies</h3>
                            </div>
                            <div className="p-4">
                                {diagnosis.organicTreatments.length > 0 ? (
                                    <ul className="space-y-2">
                                        {diagnosis.organicTreatments.map((t, i) => (
                                            <li key={i} className="flex items-start gap-2 text-gray-700 text-sm">
                                                <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-2 shrink-0" />
                                                <span>{t}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-400 italic text-sm">No specific organic remedies recommended.</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Prevention & Care */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex items-center gap-2 mb-4">
                        <ShieldAlert className="w-5 h-5 text-leaf-600" />
                        <h3 className="font-bold text-gray-900 text-lg">Prevention & Care</h3>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-medium text-gray-900 mb-2 text-sm uppercase tracking-wide text-gray-500">Prevention</h4>
                            <ul className="grid gap-2">
                                {diagnosis.preventionMeasures.map((pm, i) => (
                                    <li key={i} className="flex gap-3 text-gray-700 bg-gray-50 p-3 rounded-lg">
                                        <CheckCircle className="w-5 h-5 text-leaf-500 shrink-0" />
                                        <span className="text-sm">{pm}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
                            <div className="flex gap-3 items-start">
                                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                                    <Droplet className="w-5 h-5" />
                                </div>
                                <div>
                                    <h5 className="font-semibold text-gray-900 text-sm">Irrigation</h5>
                                    <p className="text-sm text-gray-600 mt-1">{diagnosis.irrigationAdvice}</p>
                                </div>
                            </div>
                            <div className="flex gap-3 items-start">
                                <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                                    <Sprout className="w-5 h-5" />
                                </div>
                                <div>
                                    <h5 className="font-semibold text-gray-900 text-sm">Fertilizer</h5>
                                    <p className="text-sm text-gray-600 mt-1">{diagnosis.fertilizerRecommendation}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )}
      </div>
    </div>
  );
};
