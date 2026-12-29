import { useEffect, useRef, useState } from 'react';
import { JAR_H, JAR_INTERIOR_SVG_PATH, JAR_W } from '../simulation/constants';
import { TerrariumEngine } from '../simulation/engine';

interface TerrariumJarProps {
  engine: TerrariumEngine;
}

export function TerrariumJar({ engine }: TerrariumJarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [corkLift, setCorkLift] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = JAR_W * dpr;
      canvas.height = JAR_H * dpr;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let lastWobble = 0;
    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      engine.update(dt);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      engine.render(ctx);

      const wobble = engine.getCorkWobble();
      if (Math.abs(wobble - lastWobble) > 0.01) {
        lastWobble = wobble;
        setCorkLift(wobble);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [engine]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * JAR_W;
    const y = ((e.clientY - rect.top) / rect.height) * JAR_H;
    engine.handleTap(x, y);
  };

  const corkTranslateY = -Math.sin(corkLift * Math.PI) * 9;
  const corkRotate = Math.sin(corkLift * Math.PI * 3) * 3.5 * corkLift;

  return (
    <div
      className="relative mx-auto w-full max-w-[420px] sm:max-w-[465px] aspect-[520/540] select-none cursor-pointer touch-manipulation"
      onPointerDown={handlePointerDown}
      role="img"
      aria-label="Interactive Pocket Terrarium glass jar with animated moss, flowers, rain cloud, bees, and tiny critters"
    >
      {/* Grounded warm tabletop shadow under the jar */}
      <svg
        viewBox={`0 0 ${JAR_W} ${JAR_H}`}
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {/* Cozy wooden coaster / shelf disc */}
        <ellipse cx="260" cy="502" rx="164" ry="22" fill="#E6D5C1" />
        <ellipse cx="260" cy="496" rx="164" ry="19" fill="#F0E4D4" stroke="#D8C3AA" strokeWidth="2" />
        {/* Soft jar cast shadow */}
        <ellipse cx="260" cy="492" rx="126" ry="14" fill="rgba(96, 72, 54, 0.16)" />

        {/* Subtle jar outer back halo */}
        <path
          d={JAR_INTERIOR_SVG_PATH}
          fill="#FFFDF9"
          opacity="0.72"
        />
      </svg>

      {/* Live 60fps ecosystem simulation canvas clipped to jar interior */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
      />

      {/* Crisp procedural SVG glass apothecary frame, reflections, and cork stopper */}
      <svg
        viewBox={`0 0 ${JAR_W} ${JAR_H}`}
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="corkGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#B87A4D" />
            <stop offset="32%" stopColor="#D79C6D" />
            <stop offset="72%" stopColor="#C48556" />
            <stop offset="100%" stopColor="#A66A40" />
          </linearGradient>
          <linearGradient id="rimGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
            <stop offset="35%" stopColor="rgba(232,244,248,0.68)" />
            <stop offset="70%" stopColor="rgba(255,255,255,0.85)" />
            <stop offset="100%" stopColor="rgba(206,226,232,0.72)" />
          </linearGradient>
        </defs>

        {/* Cork Stopper (animated wobble on tap or reset) */}
        <g
          transform={`translate(260, 62) rotate(${corkRotate}) translate(-260, ${-62 + corkTranslateY})`}
        >
          {/* Plug body tapering into neck */}
          <path
            d="M193 40 C193 30 327 30 327 40 L318 89 C318 96 202 96 202 89 Z"
            fill="url(#corkGrad)"
            stroke="#593F31"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Cork top oval cap */}
          <ellipse
            cx="260"
            cy="39"
            rx="67"
            ry="11"
            fill="#DFA779"
            stroke="#593F31"
            strokeWidth="3"
          />
          {/* Cute organic cork grain speckles */}
          <circle cx="222" cy="59" r="3" fill="#9E623A" opacity="0.45" />
          <circle cx="248" cy="70" r="2.2" fill="#9E623A" opacity="0.42" />
          <circle cx="288" cy="61" r="3.4" fill="#9E623A" opacity="0.4" />
          <circle cx="272" cy="75" r="2.2" fill="#9E623A" opacity="0.45" />
          <circle cx="236" cy="50" r="2" fill="#F2C8A2" opacity="0.55" />
          <circle cx="298" cy="73" r="2.1" fill="#F2C8A2" opacity="0.4" />
        </g>

        {/* Thick glass bottom cushion shine */}
        <path
          d="M138 446 C172 478 348 478 382 446 C348 492 172 492 138 446 Z"
          fill="rgba(255, 255, 255, 0.32)"
        />

        {/* Curved left & right glass specular highlights */}
        <path
          d="M108 265 C112 224 134 190 172 164"
          fill="none"
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M101 305 C101 297 102 290 103 284"
          fill="none"
          stroke="rgba(255, 255, 255, 0.72)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M416 276 C420 318 416 356 402 388"
          fill="none"
          stroke="rgba(255, 255, 255, 0.42)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Outer crisp storybook jar glass outline */}
        <path
          d={JAR_INTERIOR_SVG_PATH}
          fill="none"
          stroke="#4A3A31"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />

        {/* Subtle inner glass wall rim */}
        <path
          d="M195 100 C195 128 189 140 168 154 C109 192 84 242 84 316 C84 412 121 480 260 480 C399 480 436 412 436 316 C436 242 411 192 352 154 C331 140 325 128 325 100"
          fill="none"
          stroke="rgba(255, 255, 255, 0.55)"
          strokeWidth="3.5"
        />

        {/* Flared glass bottle lip / collar */}
        <rect
          x="170"
          y="74"
          width="180"
          height="20"
          rx="10"
          fill="url(#rimGrad)"
          stroke="#4A3A31"
          strokeWidth="3.8"
        />
        <line
          x1="186"
          y1="80"
          x2="256"
          y2="80"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Cute tiny twine bow tied around jar neck */}
        <path
          d="M188 104 Q260 116 332 104"
          fill="none"
          stroke="#C88A5B"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M256 109 C244 100 232 106 238 116 C243 121 252 115 256 109 Z"
          fill="#E5AE7E"
          stroke="#4A3A31"
          strokeWidth="2.2"
        />
        <path
          d="M262 109 C274 100 286 106 280 116 C275 121 266 115 262 109 Z"
          fill="#E5AE7E"
          stroke="#4A3A31"
          strokeWidth="2.2"
        />
        <path d="M256 112 Q248 128 242 135" fill="none" stroke="#C88A5B" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M262 112 Q270 126 276 132" fill="none" stroke="#C88A5B" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="259" cy="110" r="4.5" fill="#DFA26E" stroke="#4A3A31" strokeWidth="2.2" />
      </svg>
    </div>
  );
}
