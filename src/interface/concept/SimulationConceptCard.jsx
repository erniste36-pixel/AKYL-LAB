import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { renderSimulationFrame } from './SimulationEngine';
import { SimulationRegistry } from '../../simulations/SimulationRegistry';

const DEFAULT_IMAGE_BY_CATEGORY = {
  'Физика': 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=1400&q=80',
  'Химия': 'https://images.unsplash.com/photo-1532634993-15f421e42ec0?auto=format&fit=crop&w=1400&q=80',
  'Биология': 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?auto=format&fit=crop&w=1400&q=80',
  'Математика': 'https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?auto=format&fit=crop&w=1400&q=80',
  'Экология': 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1400&q=80',
  'Инженерия': 'https://images.unsplash.com/photo-1581092918484-8313d9e63c25?auto=format&fit=crop&w=1400&q=80',
  'Астрономия': 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1400&q=80',
  'Геология': 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=80',
  'Информатика': 'https://images.unsplash.com/photo-1518773553398-650c184e0bb3?auto=format&fit=crop&w=1400&q=80',
};

const GLOBAL_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80';

export default function SimulationConceptCard({ simulation, index, onLaunch, qualityTier }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [mousePos, setMousePos] = useState({ x: '50%', y: '50%' });
  const [imageSrc, setImageSrc] = useState(GLOBAL_FALLBACK_IMAGE);

  // Intersection observer — only animate when visible
  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setIsInView(true); return; }
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => setIsInView(e.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Canvas animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isInView) return;
    const ctx = canvas.getContext('2d');
    let time = 0;

    const render = () => {
      renderSimulationFrame({
        ctx, simulationId: simulation.id,
        color: simulation.accent, isHovered, isActive: false,
        qualityTier, time,
      });
      time++;
      rafRef.current = requestAnimationFrame(render);
    };
    render();
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [isHovered, isInView, qualityTier, simulation.accent, simulation.id]);

  // Mouse tracking for spotlight effect
  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width * 100).toFixed(0) + '%';
    const y = ((e.clientY - rect.top) / rect.height * 100).toFixed(0) + '%';
    setMousePos({ x, y });
  };

  const registryItem = SimulationRegistry.find(s => s.id === simulation.id);
  const fallbackByCategory = DEFAULT_IMAGE_BY_CATEGORY[simulation.category] || GLOBAL_FALLBACK_IMAGE;

  useEffect(() => {
    setImageSrc(registryItem?.imageUrl || fallbackByCategory);
  }, [registryItem?.imageUrl, fallbackByCategory]);

  return (
    <article
      ref={cardRef}
      className="concept-card animate-fade-in"
      style={{
        animationDelay: `${(index % 8) * 40}ms`,
        '--accent': simulation.accent,
        '--mx': mousePos.x,
        '--my': mousePos.y,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
    >
      <div className="concept-card-media">
        <img
          src={imageSrc}
          alt={simulation.title}
          loading="lazy"
          onError={() => {
            if (imageSrc !== fallbackByCategory) setImageSrc(fallbackByCategory);
            else if (imageSrc !== GLOBAL_FALLBACK_IMAGE) setImageSrc(GLOBAL_FALLBACK_IMAGE);
          }}
        />

        <canvas ref={canvasRef} width={300} height={180} />
        <div className="concept-card-energy" />
      </div>

      <div className="concept-card-content">
        <h3>{simulation.title}</h3>
        <p className="concept-card-subtext">Интерактивная сцена для экспериментов и визуализации моделей.</p>

        <div className="concept-card-footer">
          <span className="concept-tag" style={{ color: simulation.accent }}>
            {simulation.engine}
          </span>
          {simulation.launchable ? (
            <button
              className="launch-btn"
              type="button"
              onClick={() => onLaunch(simulation)}
            >
              Открыть <ArrowUpRight size={13} />
            </button>
          ) : (
            <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-mono)', color: 'var(--text-dim)' }}>
              dev mode
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
