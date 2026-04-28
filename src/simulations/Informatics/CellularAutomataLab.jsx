import { useEffect, useMemo, useRef, useState } from 'react';

function createGrid(cols, rows, density) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (Math.random() < density ? 1 : 0))
  );
}

export default function CellularAutomataLab() {
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const [running, setRunning] = useState(true);
  const [density, setDensity] = useState(0.28);
  const [speed, setSpeed] = useState(11);
  const [generation, setGeneration] = useState(0);

  const gridSize = useMemo(() => ({ cols: 110, rows: 60, cell: 9 }), []);
  const gridRef = useRef(createGrid(gridSize.cols, gridSize.rows, density));

  const reseed = () => {
    gridRef.current = createGrid(gridSize.cols, gridSize.rows, density);
    setGeneration(0);
  };

  useEffect(() => {
    reseed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [density]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const { cols, rows, cell } = gridSize;
    canvas.width = cols * cell;
    canvas.height = rows * cell;

    let last = 0;
    const stepMs = 1000 / speed;

    const countNeighbors = (x, y) => {
      let sum = 0;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          if (ox === 0 && oy === 0) continue;
          const nx = (x + ox + cols) % cols;
          const ny = (y + oy + rows) % rows;
          sum += gridRef.current[ny][nx];
        }
      }
      return sum;
    };

    const updateGrid = () => {
      const next = gridRef.current.map((row, y) =>
        row.map((alive, x) => {
          const n = countNeighbors(x, y);
          if (alive) return n === 2 || n === 3 ? 1 : 0;
          return n === 3 ? 1 : 0;
        })
      );
      gridRef.current = next;
      setGeneration((g) => g + 1);
    };

    const draw = () => {
      ctx.fillStyle = '#040611';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += cell) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += cell) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (!gridRef.current[y][x]) continue;
          ctx.fillStyle = '#00ffb3';
          ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
        }
      }
    };

    const loop = (ts) => {
      if (running && ts - last > stepMs) {
        updateGrid();
        last = ts;
      }
      draw();
      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [gridSize, running, speed]);

  return (
    <div style={{ display: 'grid', gap: '0.8rem', height: '100%' }}>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button className="lab-action-btn" onClick={() => setRunning((s) => !s)}>
          {running ? 'Пауза' : 'Старт'}
        </button>
        <button className="lab-action-btn" onClick={reseed}>Перегенерировать</button>
        <label className="lab-control">Плотность <input type="range" min="0.1" max="0.55" step="0.01" value={density} onChange={(e) => setDensity(Number(e.target.value))} /><span>{Math.round(density * 100)}%</span></label>
        <label className="lab-control">Скорость <input type="range" min="2" max="24" step="1" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} /><span>{speed} fps</span></label>
        <div className="lab-control">Поколение <span>{generation}</span></div>
      </div>
      <canvas ref={canvasRef} style={{ width: '100%', borderRadius: 12, border: '1px solid var(--forge-border)' }} />
    </div>
  );
}
