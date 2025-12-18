
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import ParticleSystem from './ParticleSystem';
import { ParticleTemplate, InteractionMode, HandData } from '../types';

interface ThreeSceneProps {
  template: ParticleTemplate;
  mode: InteractionMode;
  color: string;
  handData: HandData;
}

const ThreeScene: React.FC<ThreeSceneProps> = ({ template, mode, color, handData }) => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas
        camera={{ position: [0, 0, 30], fov: 45 }}
        gl={{ 
          antialias: true,
          preserveDrawingBuffer: true // Crucial for Snapshot feature
        }}
      >
        <color attach="background" args={['#050505']} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        
        <Suspense fallback={null}>
          <ParticleSystem template={template} mode={mode} color={color} handData={handData} />
        </Suspense>

        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={0.1} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.4}
          />
        </EffectComposer>

        <OrbitControls 
            enablePan={false} 
            enableZoom={true} 
            maxDistance={60} 
            minDistance={10} 
            autoRotate={!handData.isActive}
            autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
};

export default ThreeScene;
