
import { useEffect, useRef } from 'react';
import { HandData } from '../types';

export const useAudioEngine = (handData: HandData) => {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicGainRef = useRef<GainNode | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const droneOscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    const startAudio = () => {
      // Only initialize once
      if (audioCtxRef.current) {
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
        if (musicRef.current && musicRef.current.paused) {
          musicRef.current.play().catch(() => {});
        }
        return;
      }

      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      // 1. Music Layer (External Asset)
      const audio = new Audio('https://ia800905.us.archive.org/19/items/FREE_background_music_zen_meditation/FREE_background_music_zen_meditation.mp3');
      audio.crossOrigin = "anonymous";
      audio.loop = true;
      musicRef.current = audio;

      const musicSource = ctx.createMediaElementSource(audio);
      const musicGain = ctx.createGain();
      musicGain.gain.setValueAtTime(0.2, ctx.currentTime);
      
      musicSource.connect(musicGain);
      musicGain.connect(ctx.destination);
      musicGainRef.current = musicGain;

      audio.play().catch(e => console.warn("Music play delayed:", e));

      // 2. Generative Drone Layer (Fallback & Interactive Depth)
      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0, ctx.currentTime);
      droneGain.connect(ctx.destination);
      droneGainRef.current = droneGain;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(55, ctx.currentTime); // Low A drone
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, ctx.currentTime);
      filter.Q.setValueAtTime(5, ctx.currentTime);

      osc.connect(filter);
      filter.connect(droneGain);
      osc.start();
      droneOscRef.current = osc;
    };

    // Listen for any user gesture to unlock audio
    const events = ['mousedown', 'touchstart', 'keydown', 'click'];
    events.forEach(evt => window.addEventListener(evt, startAudio, { once: false }));

    return () => {
      events.forEach(evt => window.removeEventListener(evt, startAudio));
      if (musicRef.current) musicRef.current.pause();
      if (droneOscRef.current) droneOscRef.current.stop();
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  // Handle real-time volume and intensity changes
  useEffect(() => {
    if (!audioCtxRef.current || !musicGainRef.current || !droneGainRef.current) return;
    
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    if (handData.isActive) {
      // Scale music volume: baseline 0.3 up to 0.9 based on hand expansion
      const targetMusicVol = 0.3 + (handData.distance * 0.6);
      musicGainRef.current.gain.setTargetAtTime(targetMusicVol, now, 0.1);

      // Scale drone volume: purely interactive layer
      const targetDroneVol = 0.05 + (handData.distance * 0.15);
      droneGainRef.current.gain.setTargetAtTime(targetDroneVol, now, 0.1);
      
      // Subtle pitch shifting of the drone based on vertical hand position
      if (droneOscRef.current) {
        const targetFreq = 55 + (1.0 - handData.centerY) * 20;
        droneOscRef.current.frequency.setTargetAtTime(targetFreq, now, 0.2);
      }
    } else {
      // Return to quiet ambient state
      musicGainRef.current.gain.setTargetAtTime(0.2, now, 1.5);
      droneGainRef.current.gain.setTargetAtTime(0, now, 1.5);
    }
  }, [handData.isActive, handData.distance, handData.centerY]);
};
