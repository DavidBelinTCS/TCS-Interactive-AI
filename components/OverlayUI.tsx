
import React, { useState } from 'react';
import { ParticleTemplate, InteractionMode } from '../types';
import { 
  Gift, 
  Building2, 
  Orbit, 
  Shield, 
  User, 
  Palette, 
  Hand,
  CameraOff,
  HelpCircle,
  X,
  Camera,
  RotateCcw,
  Wind
} from 'lucide-react';

interface OverlayUIProps {
  template: ParticleTemplate;
  setTemplate: (t: ParticleTemplate) => void;
  mode: InteractionMode;
  setMode: (m: InteractionMode) => void;
  color: string;
  setColor: (c: string) => void;
  isActive: boolean;
  inspiration: string;
}

const templates = [
  { id: ParticleTemplate.SANTA, icon: Gift, label: 'Santa', defaultColor: '#ff2222' },
  { id: ParticleTemplate.TCS, icon: Building2, label: 'TCS', defaultColor: '#ffffff' },
  { id: ParticleTemplate.SATURN, icon: Orbit, label: 'Saturn', defaultColor: '#ffcc33' },
  { id: ParticleTemplate.VIKING, icon: Shield, label: 'Viking', defaultColor: '#ffaa44' },
  { id: ParticleTemplate.ASHISH, icon: User, label: 'Ashish', defaultColor: '#00ffaa' },
];

const OverlayUI: React.FC<OverlayUIProps> = ({ 
  template, 
  setTemplate, 
  mode,
  setMode,
  color, 
  setColor, 
  isActive,
  inspiration 
}) => {
  const [showTutorial, setShowTutorial] = useState(false);

  const handleTemplateSelect = (t: any) => {
    setTemplate(t.id);
    setColor(t.defaultColor);
  };

  const takeSnapshot = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `tcs-art-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-6 md:p-10 text-white z-10">
      <div className="flex justify-between items-start">
        <div className="pointer-events-auto">
          <h1 className="text-4xl md:text-5xl font-outfit font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
            TCS
          </h1>
          <p className="text-gray-400 font-light mt-1 tracking-widest text-xs uppercase">Interactive Particle Experience</p>
        </div>
        
        <div className="flex items-center space-x-3 pointer-events-auto">
          <button 
            onClick={takeSnapshot}
            className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 transition-all group"
            title="Take Snapshot"
          >
            <Camera className="w-4 h-4 text-gray-300 group-hover:text-white" />
            <span className="text-[10px] uppercase tracking-widest font-semibold hidden md:inline">Snapshot</span>
          </button>

          <button 
            onClick={() => setShowTutorial(true)}
            className="flex items-center justify-center bg-white/5 hover:bg-white/10 backdrop-blur-md w-10 h-10 rounded-full border border-white/10 transition-all"
          >
            <HelpCircle className="w-4 h-4 text-gray-300" />
          </button>

          <div className="flex items-center space-x-3 bg-white/5 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <Palette className="w-4 h-4 text-gray-400" />
            <div className="relative flex items-center">
              <input 
                type="color" 
                value={color} 
                onChange={(e) => setColor(e.target.value)}
                className="w-6 h-6 rounded-full bg-transparent border-none cursor-pointer overflow-hidden opacity-0 absolute inset-0 z-10"
              />
              <div 
                className="w-6 h-6 rounded-full border border-white/20 shadow-inner" 
                style={{ backgroundColor: color }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-center items-center h-full">
         <div className="max-w-md text-center">
            {inspiration && (
              <p className="text-sm md:text-base italic text-gray-300 font-light animate-pulse transition-all duration-1000">
                "{inspiration}"
              </p>
            )}
         </div>
      </div>

      <div className="flex flex-col md:flex-row items-end justify-between gap-6 pointer-events-auto">
        <div className="flex flex-col gap-4">
          <div className="flex bg-black/40 backdrop-blur-xl p-1 rounded-xl border border-white/5 self-start">
            <button 
              onClick={() => setMode(InteractionMode.CLASSIC)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest transition-all ${mode === InteractionMode.CLASSIC ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
              <RotateCcw className="w-3 h-3" />
              <span>Classic</span>
            </button>
            <button 
              onClick={() => setMode(InteractionMode.VORTEX)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest transition-all ${mode === InteractionMode.VORTEX ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
            >
              <Wind className="w-3 h-3" />
              <span>Vortex</span>
            </button>
          </div>

          <div className="flex space-x-2 md:space-x-4 bg-black/40 backdrop-blur-xl p-2 rounded-2xl border border-white/5 overflow-x-auto max-w-full">
            {templates.map((t) => {
              const Icon = t.icon;
              const isSelected = template === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => handleTemplateSelect(t)}
                  className={`p-3 md:p-4 rounded-xl transition-all duration-300 flex flex-col items-center gap-1 group min-w-[80px] ${
                    isSelected 
                    ? 'bg-white/10 text-white border border-white/20' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 md:w-6 md:h-6 ${isSelected ? 'scale-110' : ''}`} />
                  <span className="text-[10px] uppercase tracking-tighter font-semibold text-center leading-none mt-1">
                      {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-3 px-6 py-4 rounded-2xl backdrop-blur-xl border transition-all duration-500 ${
            isActive ? 'bg-green-500/10 border-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 border-red-500/30'
          }`}>
            {isActive ? (
              <>
                <Hand className="w-5 h-5 text-green-400 animate-pulse" />
                <div className="text-left">
                  <p className="text-xs font-bold text-green-400 uppercase">Interactive Mode</p>
                  <p className="text-[10px] text-green-400/70">{mode === InteractionMode.VORTEX ? 'Stir to swirl particles' : 'Spread fingers to scale'}</p>
                </div>
              </>
            ) : (
              <>
                <CameraOff className="w-5 h-5 text-red-400" />
                <div className="text-left">
                  <p className="text-xs font-bold text-red-400 uppercase">Camera Only</p>
                  <p className="text-[10px] text-red-400/70">Show hand to enable gesture control</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {showTutorial && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm pointer-events-auto">
          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl max-w-lg w-full relative shadow-2xl">
            <button 
              onClick={() => setShowTutorial(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            
            <h2 className="text-3xl font-outfit font-bold mb-6 text-white tracking-tight">Interaction Guide</h2>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-400 font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-200 uppercase text-xs tracking-widest">Tracking</h3>
                  <p className="text-sm text-gray-400 mt-1">Position your hand so the camera can see your palm. MediaPipe now tracks up to two hands!</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-400 font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-200 uppercase text-xs tracking-widest">Gestures</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    <strong>Pinch/Fist:</strong> Zoom out.<br/>
                    <strong>Spread Fingers:</strong> Zoom in.<br/>
                    <strong>Thumbs Up:</strong> Slow Z-axis spin.<br/>
                    <strong>Heart Outline:</strong> Form a heart with both hand tips for a robotic "Merry Christmas".
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-400 font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-200 uppercase text-xs tracking-widest">Movement</h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Move your primary hand <strong>Up or Down</strong> to steer the formation. It follows your hand continuously.
                  </p>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setShowTutorial(false)}
              className="w-full mt-10 bg-white text-black font-bold py-4 rounded-xl hover:bg-gray-200 transition-colors uppercase tracking-widest text-xs"
            >
              Begin Experience
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OverlayUI;
