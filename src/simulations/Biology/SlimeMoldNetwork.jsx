import { useEffect, useRef, useState } from 'react';

export default function SlimeMoldNetwork() {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const [agentsCount, setAgentsCount] = useState(140);
  const [turnRate, setTurnRate] = useState(0.25);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    canvas.width = 980;
    canvas.height = 560;

    const field = new Float32Array(canvas.width * canvas.height);
    const agents = Array.from({ length: agentsCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      a: Math.random() * Math.PI * 2,
    }));

    const smell = (x, y, angleOffset) => {
      const d = 11;
      const a = angleOffset;
      const sx = Math.floor((x + Math.cos(a) * d + canvas.width) % canvas.width);
      const sy = Math.floor((y + Math.sin(a) * d + canvas.height) % canvas.height);
      return field[sy * canvas.width + sx];
    };

    const step = () => {
      agents.forEach((p) => {
        const forward = smell(p.x, p.y, p.a);
        const left = smell(p.x, p.y, p.a - 0.45);
        const right = smell(p.x, p.y, p.a + 0.45);
        if (left > forward && left > right) p.a -= turnRate;
        else if (right > forward && right > left) p.a += turnRate;

        p.x = (p.x + Math.cos(p.a) * 1.8 + canvas.width) % canvas.width;
        p.y = (p.y + Math.sin(p.a) * 1.8 + canvas.height) % canvas.height;
        const idx = (p.y | 0) * canvas.width + (p.x | 0);
        field[idx] = 1;
      });

      for (let i = 0; i < field.length; i++) field[i] *= 0.955;
    };

    const draw = () => {
      const img = ctx.createImageData(canvas.width, canvas.height);
      for (let i = 0; i < field.length; i++) {
        const v = Math.min(255, field[i] * 255);
        img.data[i * 4 + 0] = v * 0.2;
        img.data[i * 4 + 1] = v;
        img.data[i * 4 + 2] = v * 0.6;
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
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
  }, [agentsCount, turnRate]);

  return (
    <div style={{ display: 'grid', gap: '0.8rem' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <label className="lab-control">Агенты<input type="range" min="40" max="300" step="10" value={agentsCount} onChange={(e) => setAgentsCount(Number(e.target.value))} /><span>{agentsCount}</span></label>
        <label className="lab-control">Поворот<input type="range" min="0.05" max="0.8" step="0.01" value={turnRate} onChange={(e) => setTurnRate(Number(e.target.value))} /><span>{turnRate.toFixed(2)}</span></label>
      </div>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid var(--forge-border)' }} />
    </div>
  );
}
