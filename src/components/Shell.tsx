'use client';

import Lenis from 'lenis';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { brand, sounds, v } from '@/content/showroom';

type W = Window & { __lenis?: Lenis };
export const goTo = (t: string | number, duration = 1.8) => {
  const l = (window as W).__lenis;
  if (l) l.scrollTo(t, { duration });
};

export function useGsap<T extends HTMLElement>(fn: (el: T) => void | (() => void)) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let extra: void | (() => void);
    const ctx = gsap.context(() => {
      extra = fn(el);
    }, el);
    return () => {
      extra?.();
      ctx.revert();
    };
    // setup is static per component
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

export function Icon({ name, className }: { name: string; className?: string }) {
  return <span className={`ic ${className ?? ''}`} style={{ WebkitMaskImage: `url(/icons/${name}.svg)`, maskImage: `url(/icons/${name}.svg)` }} aria-hidden />;
}

/* ───────── sound ───────── */
class Audio2 {
  on = false;
  private rain: HTMLAudioElement | null = null;
  private subs = new Set<(on: boolean) => void>();
  subscribe(f: (on: boolean) => void) {
    this.subs.add(f);
    return () => void this.subs.delete(f);
  }
  play(src: string, vol = 0.8) {
    if (!this.on) return;
    const a = new Audio(src);
    a.volume = vol;
    a.play().catch(() => undefined);
  }
  set(on: boolean) {
    this.on = on;
    if (!this.rain) {
      this.rain = new Audio(sounds.rain);
      this.rain.loop = true;
      this.rain.volume = 0;
    }
    const r = this.rain;
    gsap.killTweensOf(r);
    if (on) {
      r.play().catch(() => undefined);
      gsap.to(r, { volume: 0.22, duration: 3 });
    } else gsap.to(r, { volume: 0, duration: 1, onComplete: () => r.pause() });
    this.subs.forEach((f) => f(on));
  }
}
export const sfx = typeof window !== 'undefined' ? new Audio2() : (null as unknown as Audio2);

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    const lenis = new Lenis({ autoRaf: false, lerp: reduced ? 1 : 0.085 });
    lenis.on('scroll', ScrollTrigger.update);
    lenis.stop();
    (window as W).__lenis = lenis;
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const go = () => {
      lenis.start();
      ScrollTrigger.refresh();
    };
    window.addEventListener('nm:ready', go, { once: true });
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('nm:ready', go);
      lenis.destroy();
    };
  }, []);
  return <>{children}</>;
}

/* ───────── ignition: hold the button, the needle sweeps, the engine fires ───────── */
const R = 120;
const ARC = Math.PI * 1.5;
export function Ignition({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [holding, setHolding] = useState(false);
  const rpm = useRef({ v: 0 });
  const tween = useRef<gsap.core.Tween | null>(null);
  const done = useRef(false);

  const draw = () => {
    const el = ref.current;
    if (!el) return;
    const k = rpm.current.v / 9000;
    el.querySelector<SVGPathElement>('.ig-fill')!.style.strokeDashoffset = String(1 - k);
    el.querySelector<SVGGElement>('.ig-needle')!.setAttribute('transform', `rotate(${-135 + k * 270} 150 150)`);
    el.querySelector<HTMLElement>('.ig-rpm b')!.textContent = String(Math.round(rpm.current.v / 10) * 10).padStart(4, '0');
  };
  const fire = (withSound: boolean) => {
    if (done.current) return;
    done.current = true;
    if (withSound) {
      sfx.set(true);
      sfx.play(sounds.start, 0.9);
    }
    window.dispatchEvent(new Event('nm:ignite'));
    const el = ref.current!;
    gsap.timeline({
      onComplete: () => {
        document.documentElement.classList.add('is-ready');
        window.dispatchEvent(new Event('nm:ready'));
        setGone(true);
      },
    })
      .to(rpm.current, { v: 9000, duration: 0.35, ease: 'power2.out', onUpdate: draw })
      .to(rpm.current, { v: 1100, duration: 1.1, ease: 'power2.inOut', onUpdate: draw })
      .to(el.querySelector('.ig-flash'), { opacity: 1, duration: 0.08 }, 0.3)
      .to(el.querySelector('.ig-flash'), { opacity: 0, duration: 0.9 }, 0.42)
      .to(el.querySelector('.ig-in'), { opacity: 0, scale: 1.15, filter: 'blur(10px)', duration: 0.8, ease: 'power2.in' }, 0.5)
      .to(el, { opacity: 0, duration: 0.9 }, 1.1);
  };
  const start = () => {
    if (!ready || done.current) return;
    setHolding(true);
    sfx.on = true;
    tween.current?.kill();
    tween.current = gsap.to(rpm.current, {
      v: 9000,
      duration: 1.5 * (1 - rpm.current.v / 9000),
      ease: 'power1.in',
      onUpdate: draw,
      onComplete: () => fire(true),
    });
  };
  const stop = () => {
    setHolding(false);
    if (done.current) return;
    tween.current?.kill();
    tween.current = gsap.to(rpm.current, { v: 0, duration: 0.6, ease: 'power2.out', onUpdate: draw });
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (e.type === 'keydown' && !e.repeat) start();
        if (e.type === 'keyup') stop();
      }
    };
    window.addEventListener('keydown', k);
    window.addEventListener('keyup', k);
    return () => {
      window.removeEventListener('keydown', k);
      window.removeEventListener('keyup', k);
    };
  });
  if (gone) return null;
  const ticks = Array.from({ length: 10 }, (_, i) => i);
  return (
    <div className="ig" ref={ref} role="dialog" aria-label="Start the engine">
      <span className="ig-flash" aria-hidden />
      <div className="ig-in">
        <p className="ig-brand">{brand.full}</p>
        <svg viewBox="0 0 300 300" className="ig-gauge" aria-hidden>
          <path d={`M ${150 + R * Math.cos(Math.PI * 0.75)} ${150 + R * Math.sin(Math.PI * 0.75)} A ${R} ${R} 0 1 1 ${150 + R * Math.cos(Math.PI * 0.25)} ${150 + R * Math.sin(Math.PI * 0.25)}`} className="ig-track" />
          <path d={`M ${150 + R * Math.cos(Math.PI * 0.75)} ${150 + R * Math.sin(Math.PI * 0.75)} A ${R} ${R} 0 1 1 ${150 + R * Math.cos(Math.PI * 0.25)} ${150 + R * Math.sin(Math.PI * 0.25)}`} className="ig-fill" pathLength={1} />
          {ticks.map((i) => {
            const a = Math.PI * 0.75 + (ARC * i) / 9;
            return (
              <g key={i}>
                <line x1={150 + (R - 14) * Math.cos(a)} y1={150 + (R - 14) * Math.sin(a)} x2={150 + (R - 26) * Math.cos(a)} y2={150 + (R - 26) * Math.sin(a)} className={i >= 7 ? 'ig-tick red' : 'ig-tick'} />
                <text x={150 + (R - 42) * Math.cos(a)} y={150 + (R - 42) * Math.sin(a) + 4} className="ig-num">
                  {i}
                </text>
              </g>
            );
          })}
          <g className="ig-needle" transform="rotate(-135 150 150)">
            <line x1="150" y1="150" x2="150" y2="48" />
            <circle cx="150" cy="150" r="7" />
          </g>
        </svg>
        <p className="ig-rpm">
          <b>0000</b> rpm
        </p>
        <button
          type="button"
          className={`ig-btn${holding ? ' is-hold' : ''}`}
          disabled={!ready}
          onPointerDown={start}
          onPointerUp={stop}
          onPointerLeave={stop}
          onPointerCancel={stop}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span>{ready ? 'Hold to start' : 'Warming up…'}</span>
          <small>ENGINE START · STOP</small>
        </button>
        <button type="button" className="ig-quiet" disabled={!ready} onClick={() => fire(false)}>
          Enter without sound
        </button>
      </div>
    </div>
  );
}

export function Nav() {
  const [on, setOn] = useState(false);
  useEffect(() => sfx.subscribe(setOn), []);
  return (
    <header className="nav">
      <a href="#top" className="nav-logo" onClick={(e) => (e.preventDefault(), goTo(0, 2.4))}>
        {brand.name}
        <small>MOTORWORKS</small>
      </a>
      <nav className="nav-links" aria-label="Sections">
        {[
          ['#configure', 'Configure'],
          ['#performance', 'Performance'],
          ['#atelier', 'Atelier'],
          ['#collection', 'Collection'],
        ].map(([h, t]) => (
          <a key={h} href={h} onClick={(e) => (e.preventDefault(), goTo(h))}>
            {t}
          </a>
        ))}
      </nav>
      <div className="nav-right">
        <button type="button" className={`snd${on ? ' is-on' : ''}`} onClick={() => sfx.set(!sfx.on)} aria-pressed={on} aria-label={on ? 'Sound off' : 'Sound on'}>
          <i />
          <i />
          <i />
          <i />
        </button>
        <a className="btn btn-ign" href="#book" onClick={(e) => (e.preventDefault(), goTo('#book'))}>
          Private viewing
        </a>
      </div>
    </header>
  );
}

/** muted loop that loads near the viewport and plays only while on screen */
export function Clip({ id, className }: { id: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const url = v(id, window.matchMedia('(max-width: 800px)').matches);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSrc(url);
          el.play().catch(() => undefined);
        } else el.pause();
      },
      { rootMargin: '400px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [id]);
  useEffect(() => {
    if (src) ref.current?.play().catch(() => undefined);
  }, [src]);
  return <video ref={ref} className={className} src={src ?? undefined} poster={`/v/${id}.jpg`} muted loop playsInline preload="none" />;
}
