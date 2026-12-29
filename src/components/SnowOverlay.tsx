
import { useEffect, useRef } from "react";

export default function SnowOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    canvas.width = width;
    canvas.height = height;

    // Mouse position
    const mouse = {
      x: -1000,
      y: -1000,
    };

    const flakes = Array.from({ length: 110 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3 + 2,
      speed: Math.random() * 1.5 + 0.8,
      drift: Math.random() * 0.8 - 0.4,
      opacity: Math.random() * 0.4 + 0.6,
      hue: Math.random() * 360,
      vx: 0,
      vy: 0,
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width;
      canvas.height = height;
    };

    // Track mouse movement
    const handleMouseMove = (event: MouseEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    let animationId: number;
    let colorShift = 0;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      colorShift += 0.4;

      for (const f of flakes) {
        // Calculate distance from mouse
        const dx = f.x - mouse.x;
        const dy = f.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const repelRadius = 110;

        // Repel snowflakes from mouse
        if (distance < repelRadius && distance > 0) {
          const force = (repelRadius - distance) / repelRadius;
          const angle = Math.atan2(dy, dx);

          f.vx += Math.cos(angle) * force * 1.8;
          f.vy += Math.sin(angle) * force * 1.8;
        }

        // Apply movement and gradually reduce repulsion
        f.vx *= 0.92;
        f.vy *= 0.92;

        f.x += f.drift + f.vx;
        f.y += f.speed + f.vy;

        // Rainbow outline animation
        const hue = (f.hue + colorShift) % 360;
        const snowColor = `hsl(${hue}, 100%, 65%)`;

        ctx.save();

        ctx.globalAlpha = f.opacity;
        ctx.shadowBlur = 15;
        ctx.shadowColor = snowColor;

        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = snowColor;
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.restore();

        // Reset snowflakes at bottom
        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
          f.vx = 0;
          f.vy = 0;
        }

        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
