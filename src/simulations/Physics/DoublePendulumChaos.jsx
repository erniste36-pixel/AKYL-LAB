import { useEffect, useRef, useState } from 'react';

export default function DoublePendulumChaos() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const [gravity, setGravity] = useState(0.8);
  const [trail, setTrail] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    canvas.width = 980;
    canvas.height = 560;

    const origin = { x: canvas.width / 2, y: 140 };
    const l1 = 150;
    const l2 = 140;
    const m1 = 20;
    const m2 = 14;
    let a1 = Math.PI / 2;
    let a2 = Math.PI / 2 + 0.6;
    let v1 = 0;
    let v2 = 0;

    const trace = [];

    const step = () => {
      const num1 = -gravity * (2 * m1 + m2) * Math.sin(a1);
      const num2 = -m2 * gravity * Math.sin(a1 - 2 * a2);
      const num3 = -2 * Math.sin(a1 - a2) * m2;
      const num4 = v2 * v2 * l2 + v1 * v1 * l1 * Math.cos(a1 - a2);
      const den = l1 * (2 * m1 + m2 - m2 * Math.cos(2 * a1 - 2 * a2));
      const acc1 = (num1 + num2 + num3 * num4) / den;

      const n1 = 2 * Math.sin(a1 - a2);
      const n2 = v1 * v1 * l1 * (m1 + m2);
      const n3 = gravity * (m1 + m2) * Math.cos(a1);
      const n4 = v2 * v2 * l2 * m2 * Math.cos(a1 - a2);
      const d2 = l2 * (2 * m1 + m2 - m2 * Math.cos(2 * a1 - 2 * a2));
      const acc2 = (n1 * (n2 + n3 + n4)) / d2;

      v1 += acc1;
      v2 += acc2;
      v1 *= 0.999;
      v2 *= 0.999;
      a1 += v1;
      a2 += v2;
    };

    const draw = () => {
      if (trail) {
        ctx.fillStyle = 'rgba(3, 5, 14, 0.14)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = '#03050e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      const x1 = origin.x + l1 * Math.sin(a1);
      const y1 = origin.y + l1 * Math.cos(a1);
      const x2 = x1 + l2 * Math.sin(a2);
      const y2 = y1 + l2 * Math.cos(a2);

      trace.push({ x: x2, y: y2 });
      if (trace.length > 900) trace.shift();

      ctx.strokeStyle = 'rgba(0, 255, 179, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      trace.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(origin.x, origin.y);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.fillStyle = '#00ffb3';
      ctx.beginPath();
      ctx.arc(x1, y1, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c3aed';
      ctx.beginPath();
      ctx.arc(x2, y2, 10, 0, Math.PI * 2);
      ctx.fill();
    };

    const loop = () => {
      step();
      draw();
      rafRef.current = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gravity, trail]);

  return (
    <div style={{ display: 'grid', gap: '0.8rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label className="lab-control">Гравитация<input type="range" min="0.2" max="1.8" step="0.05" value={gravity} onChange={(e) => setGravity(Number(e.target.value))} /><span>{gravity.toFixed(2)}</span></label>
        <button className="lab-action-btn" onClick={() => setTrail((s) => !s)}>
          Хвост: {trail ? 'ON' : 'OFF'}
        </button>
      </div>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid var(--forge-border)' }} />
    </div>
  );
}
