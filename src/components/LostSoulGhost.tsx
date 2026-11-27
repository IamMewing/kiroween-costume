// Wake - Lost Soul Ghost Component

import { useEffect, useRef } from 'react';

interface LostSoulGhostProps {
  taskId: string;
}

function LostSoulGhost({ taskId }: LostSoulGhostProps) {
  const ghostRef = useRef<HTMLDivElement>(null);
  
  // Randomize orbit parameters per instance (but stable per taskId)
  const orbitRadius = useRef(35 + (parseInt(taskId.slice(-4), 36) % 15)); // 35-50px
  const orbitDuration = useRef(4000 + (parseInt(taskId.slice(-4), 36) % 4000)); // 4-8s
  const bobAmplitude = useRef(5 + (parseInt(taskId.slice(-4), 36) % 5)); // 5-10px

  useEffect(() => {
    if (!ghostRef.current) return;

    let animationId: number;
    const startTime = Date.now();

    const animate = () => {
      if (!ghostRef.current) return;

      const elapsed = Date.now() - startTime;
      
      // Orbital motion (loose oval - slight ellipse)
      const orbitAngle = (elapsed / orbitDuration.current) * Math.PI * 2;
      const x = Math.cos(orbitAngle) * orbitRadius.current;
      const y = Math.sin(orbitAngle) * orbitRadius.current * 0.7; // Elliptical (0.7 ratio)
      
      // Vertical bob (sine wave, slower than orbit)
      const bobOffset = Math.sin(elapsed / 1000) * bobAmplitude.current;
      
      ghostRef.current.style.transform = `translate(${x}px, ${y + bobOffset}px)`;
      
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [taskId]);

  return (
    <div ref={ghostRef} className="lost-soul-ghost">
      <div className="ghost-body">
        <div className="ghost-eyes">
          <span className="ghost-eye"></span>
          <span className="ghost-eye"></span>
        </div>
      </div>
    </div>
  );
}

export default LostSoulGhost;
