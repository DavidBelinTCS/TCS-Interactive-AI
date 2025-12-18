
import { useEffect, useRef, useState } from 'react';
import { HandData } from '../types';

export const useHandTracking = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [handData, setHandData] = useState<HandData>({ 
    distance: 0, 
    centerX: 0.5, 
    centerY: 0.5, 
    isActive: false,
    isThumbsUp: false,
    isHeartGesture: false
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let hands: any;
    let camera: any;

    const setupTracking = async () => {
      const mpHands = (window as any).Hands;
      const mpCamera = (window as any).Camera;

      if (!mpHands) {
          const script = document.createElement('script');
          script.src = "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js";
          script.async = true;
          document.head.appendChild(script);

          const cameraScript = document.createElement('script');
          cameraScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js";
          cameraScript.async = true;
          document.head.appendChild(cameraScript);

          await new Promise(r => setTimeout(r, 2000));
      }

      const Hands = (window as any).Hands;
      const Camera = (window as any).Camera;

      if (!Hands || !Camera) return;

      hands = new Hands({
        locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      });

      hands.setOptions({
        maxNumHands: 2,
        modelComplexity: 1,
        minDetectionConfidence: 0.7, // Increased confidence for stability
        minTrackingConfidence: 0.7,
      });

      hands.onResults((results: any) => {
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks0 = results.multiHandLandmarks[0];
          const hasTwoHands = results.multiHandLandmarks.length === 2;
          const landmarks1 = hasTwoHands ? results.multiHandLandmarks[1] : null;

          // Single hand logic (Standard control)
          const thumb0 = landmarks0[4];
          const index0 = landmarks0[8];
          
          const dx = thumb0.x - index0.x;
          const dy = thumb0.y - index0.y;
          const dz = thumb0.z - index0.z;
          const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
          
          const normalizedDist = Math.min(Math.max(dist * 3, 0), 1);
          const centerX = (thumb0.x + index0.x) / 2;
          const centerY = (thumb0.y + index0.y) / 2;

          // Thumbs up detection
          const isThumbsUp = thumb0.y < (index0.y - 0.12);

          // Heart Gesture detection (Two hands touching)
          let isHeart = false;
          if (hasTwoHands && landmarks1) {
            const thumb1 = landmarks1[4];
            const index1 = landmarks1[8];

            // Distance between thumb tips and index tips
            const tDist = Math.sqrt(Math.pow(thumb0.x - thumb1.x, 2) + Math.pow(thumb0.y - thumb1.y, 2));
            const iDist = Math.sqrt(Math.pow(index0.x - index1.x, 2) + Math.pow(index0.y - index1.y, 2));

            // Heuristic for heart shape: 
            // 1. Tips must be very close (Threshold reduced from 0.12 to 0.06)
            // 2. Index tips must be above thumb tips (Screen Y is inverted, so index.y < thumb.y)
            if (tDist < 0.06 && iDist < 0.06) {
              if (index0.y < thumb0.y - 0.05 && index1.y < thumb1.y - 0.05) {
                isHeart = true;
              }
            }
          }

          setHandData({
            distance: normalizedDist,
            centerX,
            centerY,
            isActive: true,
            isThumbsUp,
            isHeartGesture: isHeart
          });
        } else {
          setHandData(prev => ({ ...prev, isActive: false, isThumbsUp: false, isHeartGesture: false }));
        }
      });

      if (videoRef.current) {
        camera = new Camera(videoRef.current, {
          onFrame: async () => {
            await hands.send({ image: videoRef.current! });
          },
          width: 640,
          height: 480,
        });
        camera.start();
        setLoading(false);
      }
    };

    setupTracking();

    return () => {
      if (camera) camera.stop();
      if (hands) hands.close();
    };
  }, []);

  return { videoRef, handData, loading };
};
