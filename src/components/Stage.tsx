'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import type { Garage } from '@/lib/garage';
import { paints, sounds, tour } from '@/content/showroom';
import { Ignition, Icon, sfx } from './Shell';

/**
 * The 3D garage lives in one fixed canvas. It drives a five-shot scroll tour (#top), then turns
 * into a drag-to-rotate configurator (#configure), and hides once you scroll past both.
 */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const garage = useRef<Garage | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [prog, setProg] = useState(0);
  const [stop, setStop] = useState(0);
  const [paint, setPaint] = useState(paints[0].id);
  const [glError, setGlError] = useState(false);

  useEffect(() => {
    let g: Garage | null = null;
    let dead = false;
    import('@/lib/garage')
      .then(({ Garage: G }) => {
        if (dead || !canvas.current) return;
        try {
          g = new G(canvas.current);
        } catch {
          setGlError(true);
          setReady(true);
          setLoaded(true);
          return;
        }
        garage.current = g;
        setReady(true);
        g.onLoad = () => setLoaded(true);
        g.onProgress = (x) => setProg(x);
      })
      .catch(() => setReady(true));
    const ignite = () => garage.current?.flashLights();
    window.addEventListener('nm:ignite', ignite);
    return () => {
      dead = true;
      window.removeEventListener('nm:ignite', ignite);
      g?.dispose();
    };
  }, []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let last = 0;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#top',
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          if (garage.current) garage.current.tour = s.progress;
          const i = Math.min(tour.length - 1, Math.floor(s.progress * tour.length * 0.9999 + 0.0001));
          if (i !== last) {
            last = i;
            setStop(i);
            sfx.play(sounds.whoosh, 0.35);
          }
        },
      });
      ScrollTrigger.create({
        trigger: '#configure',
        start: 'top 60%',
        end: 'bottom 40%',
        onToggle: (s) => garage.current?.setMode(s.isActive ? 'config' : 'tour'),
      });
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        onToggle: (s) => {
          garage.current?.setActive(s.isActive);
          document.documentElement.classList.toggle('stage-off', !s.isActive);
        },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const pick = (id: string, hex: string) => {
    setPaint(id);
    garage.current?.setPaint(hex);
    sfx.play(sounds.ignition, 0.25);
  };
  const t = tour[stop];
  const current = paints.find((x) => x.id === paint)!;

  return (
    <div className="stage-wrap" ref={wrap}>
      <Ignition ready={ready} />
      <canvas ref={canvas} className="stage-canvas" aria-label="3D model of the hypercar in a dark workshop" role="img" />
      {!loaded && !glError && (
        <p className="stage-loading" role="status">
          <span style={{ transform: `scaleX(${Math.max(0.04, prog * 0.85)})` }} />
          Rolling it out of the garage · {Math.round(prog * 100)}%
        </p>
      )}
      {glError && <p className="stage-fallback">Your browser could not start 3D — scroll on for the films.</p>}

      <section id="top" className="tour" aria-label="The car">
        <div className="tour-pin">
          <h1 className="tour-mega" aria-label="Noir Motorworks">
            NOIR
          </h1>
          <div className="tour-copy" key={t.id}>
            <p className="kick">
              <span>0{stop + 1}</span> / 0{tour.length} · {t.kicker}
            </p>
            <h2>
              {t.title}
              {'unit' in t && t.unit && <small>{t.unit}</small>}
            </h2>
            <p className="tour-line">{t.line}</p>
            {t.stat && <p className="tour-stat">{t.stat}</p>}
          </div>
          <ol className="tour-dots" aria-hidden>
            {tour.map((x, i) => (
              <li key={x.id} className={i === stop ? 'is-on' : i < stop ? 'is-past' : ''} />
            ))}
          </ol>
          <p className="tour-cue">
            <span />
            Scroll to walk around the car
          </p>
        </div>
      </section>

      <section id="configure" className="config" aria-labelledby="cfg-title">
        <div className="cfg-panel">
          <p className="kick">Configure · drag the car to turn it</p>
          <h2 id="cfg-title">
            Make it <em>yours.</em>
          </h2>
          <div className="cfg-swatches" role="radiogroup" aria-label="Paint">
            {paints.map((c) => (
              <button
                type="button"
                key={c.id}
                role="radio"
                aria-checked={paint === c.id}
                aria-label={c.name}
                className={paint === c.id ? 'is-on' : ''}
                style={{ '--sw': c.hex } as React.CSSProperties}
                onClick={() => pick(c.id, c.hex)}
              />
            ))}
          </div>
          <p className="cfg-name">{current.name}</p>
          <dl className="cfg-spec">
            <div>
              <dt>Body</dt>
              <dd>Carbon fibre, hand-laid</dd>
            </div>
            <div>
              <dt>Wheels</dt>
              <dd>Forged · centre-lock</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>Karachi · 14–18 weeks</dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>On request</dd>
            </div>
          </dl>
          <a className="btn btn-ign" href="#book">
            <Icon name="key" /> Reserve this build
          </a>
        </div>
        <p className="cfg-hint">
          <Icon name="rotate-360" /> Drag to rotate
        </p>
      </section>
    </div>
  );
}
