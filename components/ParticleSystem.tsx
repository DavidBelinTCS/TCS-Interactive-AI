
import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleTemplate, InteractionMode, HandData } from '../types';

interface ParticleSystemProps {
  template: ParticleTemplate;
  mode: InteractionMode;
  color: string;
  handData: HandData;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ template, mode, color, handData }) => {
  const meshRef = useRef<THREE.Points>(null!);
  const count = 50000; 
  
  const currentScale = useRef(1);
  const currentExpansion = useRef(1.0);
  const vortexAngle = useRef(0);
  const prevDistance = useRef(0);
  const burstFactor = useRef(0);
  const spinRotation = useRef(0);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const baseColor = new THREE.Color(color);
    
    const setPoints = () => {
      for (let i = 0; i < count; i++) {
        let x = 0, y = 0, z = 0;
        let r = baseColor.r, g = baseColor.g, b = baseColor.b;
        const i3 = i * 3;

        if (template === ParticleTemplate.TCS) {
          const section = Math.random();
          const zDepth = (Math.random() - 0.5) * 1.5;
          if (section < 0.7) { 
            const centerX = 0;
            const centerY = 10; 
            const radiusX = 14, radiusY = 10;
            const px = (Math.random() - 0.5) * radiusX * 2.2;
            const py = (Math.random() - 0.5) * radiusY * 2.2;
            const isInsideOval = (px*px)/(radiusX*radiusX) + (py*py)/(radiusY*radiusY) < 1;
            
            // Curved horizontal voids - Keeping ONLY the top one as requested
            const curveOffset = Math.pow(px / radiusX, 2) * 2.5;
            
            // Top gap (Restored and kept)
            const armYCenter1 = 3.8;
            const armThickness1 = 2.1;
            const isArmVoid1 = py > (armYCenter1 - curveOffset) && py < (armYCenter1 + armThickness1 - curveOffset);
            
            // Middle/Bottom horizontal gap (Removed as requested)
            // const isArmVoid2 = py > (-2.5 - curveOffset) && py < (-2.5 + 1.8 - curveOffset);
            
            // Vertical flare gap
            const flaringVerticalWidth = 2.4 + Math.max(0, (4.5 - py)) * 0.08;
            const isVerticalVoid = Math.abs(px) < flaringVerticalWidth && py < 4.5;
            
            const isStringLine = Math.abs(px) < 0.7 && py < 7.0 && py > -11.0;
            
            if (isInsideOval && (!isVerticalVoid && !isArmVoid1 || isStringLine)) {
              x = centerX + px; y = centerY + py;
            } else { i--; continue; }
          } else {
            const startX = -19, startY = -12, charWidth = 8, spacing = 10; 
            const charIdx = Math.floor(Math.random() * 4);
            const cx = startX + charIdx * spacing;
            const rx = Math.random(), ry = Math.random();
            const thickness = 2.6, charHeight = 7.5;
            if (charIdx === 0 || charIdx === 2) { 
              if (rx < 0.6) { x = cx + charWidth/2 + (Math.random() - 0.5) * thickness; y = startY + (ry * charHeight); }
              else { x = cx + (ry * charWidth); y = startY + charHeight - (Math.random() * thickness * 0.9); }
            } else { 
              const progress = ry;
              if (rx < 0.5) { x = cx + (progress * charWidth * 0.5) + (Math.random() - 0.5) * thickness; y = startY + progress * charHeight; }
              else { x = cx + charWidth - (progress * charWidth * 0.5) + (Math.random() - 0.5) * thickness; y = startY + progress * charHeight; }
            }
          }
          pos[i3] = x; pos[i3+1] = y; pos[i3+2] = zDepth;
        } 
        else if (template === ParticleTemplate.SANTA) {
          const rx = (Math.random() - 0.5) * 26;
          const ry = (Math.random() - 0.5) * 44;
          const rz = (Math.random() - 0.5) * 12;
          const absX = Math.abs(rx);
          const isHatBody = ry > 8 && ry < 18 && absX < (18 - ry) * 0.9 && Math.abs(rz) < 4;
          const pomCenterY = 19.5; 
          const pomDist3D = Math.sqrt(rx*rx + (ry-pomCenterY)*(ry-pomCenterY) + rz*rz);
          const furAngle = Math.atan2(ry - pomCenterY, rx) * 16;
          const isPomPom = pomDist3D < (4.5 + Math.sin(furAngle) * 0.5);
          const isWhiteTrim = Math.abs(ry - 7) < 1.8 && absX < 12 && Math.abs(rz) < 4.5;
          if (isHatBody) { r = 1; g = 0.05; b = 0.05; } 
          else if (isPomPom || isWhiteTrim) { r = 1; g = 1; b = 1; } 
          else { i--; continue; }
          x = rx; y = ry - 14; z = rz; 
          pos[i3] = x; pos[i3+1] = y; pos[i3+2] = z;
        }
        else if (template === ParticleTemplate.SATURN) {
          if (i < count * 0.4) { 
            const phi = Math.acos(-1 + (2 * i) / (count * 0.4)); 
            const theta = Math.sqrt(count * 0.4 * Math.PI) * phi; 
            x = 6 * Math.cos(theta) * Math.sin(phi); 
            y = 6 * Math.sin(theta) * Math.sin(phi); 
            z = 6 * Math.cos(phi); 
          }
          else { 
            const rVal = 8 + Math.random() * 6.5; 
            const theta = Math.random() * Math.PI * 2; 
            x = rVal * Math.cos(theta); 
            y = rVal * Math.sin(theta) * 0.2; 
            z = (Math.random() - 0.5) * 0.6; 
          }
          pos[i3] = x; pos[i3+1] = y; pos[i3+2] = z;
        }
        else if (template === ParticleTemplate.VIKING) {
          const rx = (Math.random() - 0.5) * 26; const ry = (Math.random() - 0.5) * 65;
          const absX = Math.abs(rx);
          const isBowl = (rx * rx) / 81 + (ry * ry) / 64 < 1 && ry > -2;
          const hornCurve = 9 + Math.pow(Math.max(0, ry - 1), 1.35) * 0.55;
          const isHorn = ry > 1 && ry < 32 && absX > 6 && Math.abs(absX - hornCurve) < 2.2;
          const isHornBand = isHorn && (Math.abs(ry - 5) < 0.6 || Math.abs(ry - 14) < 0.6 || Math.abs(ry - 24) < 0.6);
          const isRim = Math.abs(ry + 1.5) < 1.5 && absX < 10;
          const beardStartY = -12;
          const beardEndY = -35;
          const beardHeight = beardStartY - beardEndY;
          const progress = (ry - beardEndY) / beardHeight; 
          const beardWave = Math.sin(ry * 0.6) * 1.5;
          const beardWidth = Math.pow(progress, 0.8) * 11; 
          const isBeard = ry < beardStartY && ry > beardEndY && absX < (beardWidth + beardWave);
          if (isBowl || isHorn || isRim || isHornBand || isBeard) { 
            x = rx; y = ry + 8; z = (Math.random() - 0.5) * 6; 
            if (isBeard) { r *= 0.85; g *= 0.65; b *= 0.45; } 
          } else { i--; continue; }
          pos[i3] = x; pos[i3+1] = y; pos[i3+2] = z;
        }
        else if (template === ParticleTemplate.ASHISH) {
          const chars = "ASHISH";
          const offsets = [-24, -12, 0, 9, 13, 25]; 
          const charIdx = Math.floor(Math.random() * 6);
          const char = chars[charIdx];
          const cx = offsets[charIdx];
          const r1 = Math.random(), r2 = Math.random();
          const t = 2.5; 
          if (char === 'A') {
             if (r1 < 0.45) { x = cx + r2 * 4; y = r2 * 10; } 
             else if (r1 < 0.9) { x = cx + 8 - r2 * 4; y = r2 * 10; }
             else { x = cx + 2 + r2 * 4; y = 5; }
          } else if (char === 'S') {
             const angle = r2 * Math.PI * 1.5;
             if (r1 < 0.5) { x = cx + 4 + Math.cos(angle) * 4; y = 7.5 + Math.sin(angle) * 2.5; }
             else { x = cx + 4 - Math.cos(angle) * 4; y = 2.5 - Math.sin(angle) * 2.5; }
          } else if (char === 'H') {
             if (r1 < 0.4) { x = cx; y = r2 * 10; }
             else if (r1 < 0.8) { x = cx + 6; y = r2 * 10; }
             else { x = cx + r2 * 6; y = 5; }
          } else if (char === 'I') {
             x = cx + 0.5; y = r2 * 10; 
          }
          x += (Math.random() - 0.5) * t; y += (Math.random() - 0.5) * t;
          pos[i3] = x; pos[i3+1] = y; pos[i3+2] = (Math.random() - 0.5) * 2;
        }
        cols[i3] = r; cols[i3+1] = g; cols[i3+2] = b;
      }
    };
    setPoints();
    return { positions: pos, colors: cols };
  }, [template, color]);

  const originalPositions = useMemo(() => new Float32Array(positions), [positions]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const posAttr = meshRef.current.geometry.attributes.position;
    
    const posLerp = 0.024; 
    const scaleLerp = 0.012; 
    const structureLerp = 0.035;

    if (handData.isActive) {
      const targetX = (handData.centerX - 0.5) * 65;
      const targetY = -(handData.centerY - 0.5) * 65;
      
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, posLerp);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, posLerp);

      if (handData.isThumbsUp) {
        currentScale.current = THREE.MathUtils.lerp(currentScale.current, 0.45, scaleLerp);
        spinRotation.current += 0.009; 
      } else {
        const targetScale = 0.5 + (handData.distance * 2.5);
        currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, scaleLerp);
        spinRotation.current = THREE.MathUtils.lerp(spinRotation.current, 0, 0.015);
      }
      
      meshRef.current.scale.setScalar(currentScale.current);
      meshRef.current.rotation.z = spinRotation.current;

      const deltaDist = handData.distance - prevDistance.current;
      if (deltaDist > 0.15) {
        burstFactor.current = 1.0;
      }
      prevDistance.current = handData.distance;

      const targetExp = 0.85 + (handData.distance * 1.8);
      currentExpansion.current = THREE.MathUtils.lerp(currentExpansion.current, targetExp, structureLerp);

      if (mode === InteractionMode.VORTEX) {
        vortexAngle.current += (handData.distance * 0.035) + 0.005;
      }
    } else {
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, 0, 0.01);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, 0, 0.01);
      currentScale.current = THREE.MathUtils.lerp(currentScale.current, 1.0, 0.01);
      meshRef.current.scale.setScalar(currentScale.current);
      currentExpansion.current = THREE.MathUtils.lerp(currentExpansion.current, 1.0, 0.015);
      spinRotation.current = THREE.MathUtils.lerp(spinRotation.current, 0, 0.01);
      meshRef.current.rotation.z = spinRotation.current;
    }

    burstFactor.current *= 0.94;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let ox = originalPositions[i3];
      let oy = originalPositions[i3 + 1];
      let oz = originalPositions[i3 + 2];

      if (burstFactor.current > 0.01) {
        const mag = Math.sqrt(ox*ox + oy*oy + oz*oz) + 0.1;
        ox += (ox / mag) * burstFactor.current * 6;
        oy += (oy / mag) * burstFactor.current * 6;
      }

      if (mode === InteractionMode.VORTEX && handData.isActive) {
        const distToOrigin = Math.sqrt(ox*ox + oy*oy);
        const swirl = vortexAngle.current * (12 / (distToOrigin + 6));
        const c = Math.cos(swirl);
        const s = Math.sin(swirl);
        const rx = ox * c - oy * s;
        const ry = ox * s + oy * c;
        ox = rx; oy = ry;
      }

      const noise = Math.sin(time * 0.3 + i * 0.01) * 0.02 * currentExpansion.current;
      posAttr.array[i3] = ox * currentExpansion.current + Math.sin(time * 0.2 + oy * 0.03) * 0.02;
      posAttr.array[i3 + 1] = oy * currentExpansion.current + Math.cos(time * 0.2 + ox * 0.03) * 0.02;
      posAttr.array[i3 + 2] = oz * currentExpansion.current + noise;
    }
    posAttr.needsUpdate = true;
    
    meshRef.current.rotation.y += 0.0001;
  });

  return (
    <points key={`${template}-${color}`} ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        vertexColors
        transparent
        opacity={0.88}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleSystem;
