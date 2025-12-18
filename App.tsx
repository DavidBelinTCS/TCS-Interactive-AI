
import React, { useState, useEffect, useRef } from 'react';
import ThreeScene from './components/ThreeScene';
import OverlayUI from './components/OverlayUI';
import { ParticleTemplate, InteractionMode } from './types';
import { useHandTracking } from './hooks/useHandTracking';
import { useAudioEngine } from './hooks/useAudioEngine';
import { useVoice } from './hooks/useVoice';
import { getParticleInspiration } from './services/gemini';

const App: React.FC = () => {
  const [template, setTemplate] = useState<ParticleTemplate>(ParticleTemplate.TCS);
  const [mode, setMode] = useState<InteractionMode>(InteractionMode.CLASSIC);
  const [color, setColor] = useState('#ffffff');
  const [inspiration, setInspiration] = useState('Tata Consultancy Services');
  const { videoRef, handData, loading } = useHandTracking();
  const { sayMerryChristmasRobotic } = useVoice();
  const voiceTriggeredRef = useRef(false);
  
  useAudioEngine(handData);

  // Trigger robotic voice when Heart Gesture is detected
  useEffect(() => {
    if (handData.isActive && handData.isHeartGesture) {
      if (!voiceTriggeredRef.current) {
        sayMerryChristmasRobotic();
        voiceTriggeredRef.current = true;
      }
    } else {
      // Allow re-triggering if gesture is broken and remade
      voiceTriggeredRef.current = false;
    }
  }, [handData.isActive, handData.isHeartGesture]);

  useEffect(() => {
    const updateInspiration = async () => {
      if (handData.isActive) {
        const text = await getParticleInspiration(template, handData.distance);
        setInspiration(text || "Tata Consultancy Services");
      }
    };
    
    const interval = setInterval(updateInspiration, 15000); 
    return () => clearInterval(interval);
  }, [handData.isActive, template, handData.distance]);

  return (
    <div className="relative w-screen h-screen bg-[#050505] overflow-hidden">
      <video
        ref={videoRef}
        className="fixed bottom-4 right-4 w-40 h-30 rounded-lg border border-white/20 opacity-40 mirror z-50 pointer-events-none grayscale"
        autoPlay
        playsInline
        style={{ transform: 'scaleX(-1)' }}
      />

      <ThreeScene 
        template={template} 
        mode={mode}
        color={color} 
        handData={handData} 
      />

      {loading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4" />
            <h2 className="text-white font-outfit text-xl tracking-widest uppercase">Initialising TCS</h2>
            <p className="text-gray-500 text-sm mt-2">Loading tracking and brand assets...</p>
          </div>
        </div>
      )}

      <OverlayUI 
        template={template}
        setTemplate={setTemplate}
        mode={mode}
        setMode={setMode}
        color={color}
        setColor={setColor}
        isActive={handData.isActive}
        inspiration={inspiration}
      />
    </div>
  );
};

export default App;
