import { useEffect, useRef, useState } from 'react';

export default function FourierEpicycles() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const [harmonics, setHarmonics] = useState(8);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    canvas.width = 980;
    canvas.height = 560;

    const center = { x: 260, y: canvas.height / 2 };
    const wave = [];
    let t = 0;

    const draw = () => {
      ctx.fillStyle = '#04060f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      let x = center.x;
      let y = center.y;
      for (let i = 0; i < harmonics; i++) {
        const n = i * 2 + 1;
        const prevX = x;
        const prevY = y;
        const radius = 90 * (4 / (n * Math.PI));
        x += radius * Math.cos(n * t);
        y += radius * Math.sin(n * t);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.beginPath();
        ctx.arc(prevX, prevY, Math.abs(radius), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 255, 179, 0.8)';
        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      wave.unshift(y);
      if (wave.length > 620) wave.pop();

      ctx.strokeStyle = '#7c3aed';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(390, wave[0]);
      ctx.stroke();

      ctx.strokeStyle = '#c4b5fd';
      ctx.beginPath();
      wave.forEach((v, i) => {
        if (i === 0) ctx.moveTo(390, v);
        else ctx.lineTo(390 + i, v);
      });
      ctx.stroke();

      t += 0.02 * speed;
      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [harmonics, speed]);

  return (
    <div style={{ display: 'grid', gap: '0.8rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label className="lab-control">Гармоники<input type="range" min="2" max="24" step="1" value={harmonics} onChange={(e) => setHarmonics(Number(e.target.value))} /><span>{harmonics}</span></label>
        <label className="lab-control">Скорость<input type="range" min="0.3" max="2.8" step="0.1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /><span>{speed.toFixed(1)}x</span></label>
      </div>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid var(--forge-border)' }} />
    </div>
  );
}
