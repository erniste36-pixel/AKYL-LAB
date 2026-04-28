import { useEffect, useRef, useState } from 'react';

export default function BlackHoleLensLab() {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const [radius, setRadius] = useState(120);
  const [strength, setStrength] = useState(1.6);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    canvas.width = 980;
    canvas.height = 560;

    const stars = Array.from({ length: 450 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: 0.4 + Math.random() * 1.2,
    }));

    const center = { x: canvas.width / 2, y: canvas.height / 2 };
    let t = 0;

    const draw = () => {
      ctx.fillStyle = '#02030a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      stars.forEach((s) => {
        let x = s.x;
        let y = s.y;
        const dx = x - center.x;
        const dy = y - center.y;
        const dist = Math.hypot(dx, dy) + 0.001;
        if (dist < radius * 2.4) {
          const bend = (strength * radius) / (dist * 2.8);
          const angle = Math.atan2(dy, dx) + bend;
          const r = dist + bend * 9;
          x = center.x + Math.cos(angle) * r;
          y = center.y + Math.sin(angle) * r;
        }
        ctx.fillStyle = `rgba(226, 232, 240, ${0.45 + s.z * 0.35})`;
        ctx.fillRect(x, y, s.z, s.z);
      });

      const glow = ctx.createRadialGradient(center.x, center.y, radius * 0.2, center.x, center.y, radius * 2.1);
      glow.addColorStop(0, 'rgba(0,0,0,0.98)');
      glow.addColorStop(0.6, 'rgba(87, 65, 255, 0.16)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(129, 140, 248, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius + Math.sin(t * 0.03) * 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#010106';
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius * 0.62, 0, Math.PI * 2);
      ctx.fill();

      t += 1;
      frameRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [radius, strength]);

  return (
    <div style={{ display: 'grid', gap: '0.8rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label className="lab-control">Радиус горизонта<input type="range" min="70" max="190" step="1" value={radius} onChange={(e) => setRadius(Number(e.target.value))} /><span>{radius}</span></label>
        <label className="lab-control">Искажение<input type="range" min="0.6" max="2.8" step="0.05" value={strength} onChange={(e) => setStrength(Number(e.target.value))} /><span>{strength.toFixed(2)}</span></label>
      </div>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid var(--forge-border)' }} />
    </div>
  );
}
