import React, { useEffect, useRef } from 'react';

interface CelebrationCanvasProps {
  intensity?: 'ambient' | 'fireworks';
  className?: string;
}

export const CelebrationCanvas: React.FC<CelebrationCanvasProps> = ({
  intensity = 'ambient',
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particle colors for 2027: Gold, Purple, Electric Blue, Pink, White
    const colors = ['#FFD700', '#7138FF', '#00CFFF', '#FF42B7', '#FFFFFF', '#FFA500'];

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      alpha: number;
      decay: number;
      spin: number;
    }

    interface Firework {
      x: number;
      y: number;
      targetY: number;
      vy: number;
      color: string;
      exploded: boolean;
    }

    const particles: Particle[] = [];
    const fireworks: Firework[] = [];

    const createExplosion = (x: number, y: number, color: string) => {
      const count = intensity === 'fireworks' ? 45 : 20;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 1.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 3 + 1,
          color,
          alpha: 1,
          decay: Math.random() * 0.02 + 0.012,
          spin: Math.random() * 0.2
        });
      }
    };

    // Ambient floating golden and purple stardust
    interface Stardust {
      x: number;
      y: number;
      vy: number;
      vx: number;
      size: number;
      color: string;
      alpha: number;
      fadeSpeed: number;
    }

    const stardusts: Stardust[] = [];
    const maxStardust = intensity === 'fireworks' ? 30 : 45;
    for (let i = 0; i < maxStardust; i++) {
      stardusts.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -Math.random() * 0.5 - 0.2,
        size: Math.random() * 2.5 + 0.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.7 + 0.2,
        fadeSpeed: (Math.random() * 0.01 + 0.005) * (Math.random() > 0.5 ? 1 : -1)
      });
    }

    let lastFireworkTime = 0;

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Render ambient stardust
      for (let i = 0; i < stardusts.length; i++) {
        const s = stardusts[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha += s.fadeSpeed;
        if (s.alpha <= 0.1 || s.alpha >= 0.85) s.fadeSpeed = -s.fadeSpeed;

        if (s.y < 0) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, s.alpha));
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Launch fireworks occasionally if intensity === 'fireworks'
      if (intensity === 'fireworks') {
        if (time - lastFireworkTime > 900) {
          lastFireworkTime = time;
          fireworks.push({
            x: Math.random() * (width * 0.7) + width * 0.15,
            y: height,
            targetY: Math.random() * (height * 0.45) + height * 0.1,
            vy: -Math.random() * 3 - 6,
            color: colors[Math.floor(Math.random() * colors.length)],
            exploded: false
          });
        }

        for (let i = fireworks.length - 1; i >= 0; i--) {
          const fw = fireworks[i];
          fw.y += fw.vy;

          ctx.save();
          ctx.strokeStyle = fw.color;
          ctx.lineWidth = 2;
          ctx.shadowBlur = 6;
          ctx.shadowColor = fw.color;
          ctx.beginPath();
          ctx.moveTo(fw.x, fw.y - fw.vy * 2);
          ctx.lineTo(fw.x, fw.y);
          ctx.stroke();
          ctx.restore();

          if (fw.y <= fw.targetY) {
            createExplosion(fw.x, fw.y, fw.color);
            fireworks.splice(i, 1);
          }
        }
      }

      // Render explosion particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05; // gentle gravity
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-10 ${className}`}
    />
  );
};
