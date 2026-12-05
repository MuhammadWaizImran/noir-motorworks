'use client';

import { useState } from 'react';
import { gsap } from '@/lib/gsap';
import { atelier, brand, collection, details, p, performance, services, sounds } from '@/content/showroom';
import { Clip, goTo, Icon, sfx, useGsap } from './Shell';

/* ───────── PERFORMANCE: the speedo follows your scroll ───────── */
export function Performance() {
  const ref = useGsap<HTMLElement>((el) => {
    const needle = el.querySelector<SVGGElement>('.pf-needle')!;
    const spd = el.querySelector<HTMLElement>('.pf-speed b')!;
    const nums = el.querySelectorAll<HTMLElement>('.pf-num b');
    let flew = false;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: el.querySelector('.pf-stage'),
        start: 'top top',
        end: '+=260%',
        scrub: 0.6,
        pin: true,
        onUpdate: (s) => {
          const kmh = Math.round(440 * Math.min(1, s.progress / 0.7));
          spd.textContent = String(kmh);
          needle.setAttribute('transform', `rotate(${-130 + (kmh / 440) * 260} 200 200)`);
          if (!flew && kmh > 300) {
            flew = true;
            sfx.play(sounds.flyby, 0.7);
          }
          if (kmh < 100) flew = false;
        },
      },
    });
    tl.fromTo('.pf-v1', { scale: 1.3 }, { scale: 1, duration: 1 }, 0)
      .fromTo('.pf-v2', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.55)
      .fromTo('.pf-num', { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.3 }, 0.75)
      .to({}, { duration: 0.5 }, 1.2);
    nums.forEach((n, i) => {
      const it = performance[i];
      const o = { x: 0 };
      tl.to(o, { x: it.v, duration: 0.3, onUpdate: () => (n.textContent = o.x.toFixed(it.dec ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')) }, 0.8 + i * 0.05);
    });
  });
  return (
    <section id="performance" className="pf" ref={ref} aria-labelledby="pf-title">
      <div className="pf-stage">
        <Clip id="driving-tunnel-night" className="full pf-v1" />
        <Clip id="driving-supercar-mountain-road" className="full pf-v2" />
        <span className="shade" />
        <div className="pf-head">
          <p className="kick">Performance</p>
          <h2 id="pf-title">
            Zero to <em>everything.</em>
          </h2>
        </div>
        <div className="pf-gauge" aria-hidden>
          <svg viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="170" className="pf-ring" />
            {Array.from({ length: 23 }, (_, i) => {
              const a = ((-130 + (i * 260) / 22 - 90) * Math.PI) / 180;
              const big = i % 2 === 0;
              return <line key={i} x1={200 + 170 * Math.cos(a)} y1={200 + 170 * Math.sin(a)} x2={200 + (big ? 145 : 155) * Math.cos(a)} y2={200 + (big ? 145 : 155) * Math.sin(a)} className={i > 17 ? 'pf-tick hot' : 'pf-tick'} />;
            })}
            <g className="pf-needle" transform="rotate(-130 200 200)">
              <line x1="200" y1="200" x2="200" y2="52" />
              <circle cx="200" cy="200" r="10" />
            </g>
          </svg>
          <p className="pf-speed">
            <b>0</b>
            <small>km/h</small>
          </p>
        </div>
        <div className="pf-nums">
          {performance.map((it) => (
            <p className="pf-num" key={it.label}>
              <b>0</b>
              <span>{it.suffix}</span>
              <small>{it.label}</small>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── DETAILS: a horizontal film reel ───────── */
export function Details() {
  const ref = useGsap<HTMLElement>((el) => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const track = el.querySelector<HTMLElement>('.dt-track')!;
      const dist = () => track.scrollWidth - innerWidth;
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: el.querySelector('.dt-stage'), start: 'top top', end: () => `+=${dist()}`, scrub: 0.8, pin: true, invalidateOnRefresh: true } });
    });
    return () => mm.revert();
  });
  return (
    <section className="dt" ref={ref} aria-labelledby="dt-title">
      <div className="dt-stage">
        <div className="dt-track">
          <header className="dt-head">
            <p className="kick">The details</p>
            <h2 id="dt-title">
              Obsessed,
              <br />
              <em>by design.</em>
            </h2>
            <p>Every surface you touch has been argued over for months. Here are a few of the arguments.</p>
          </header>
          {details.map((d, i) => (
            <figure className={`dt-card dt-${i % 3}`} key={d.v}>
              <Clip id={d.v} className="full" />
              <figcaption>
                <span>0{i + 1}</span>
                <b>{d.t}</b>
                <small>{d.d}</small>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── ATELIER: the workshop ───────── */
export function Atelier() {
  const ref = useGsap<HTMLElement>(() => {
    gsap.from('.at-tile', { y: 80, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.at-grid', start: 'top 80%', once: true } });
  });
  return (
    <section id="atelier" className="at" ref={ref} aria-labelledby="at-title">
      <header className="at-head">
        <p className="kick">The atelier · Karachi</p>
        <h2 id="at-title">
          Built, tuned and cared for <em>under one roof.</em>
        </h2>
        <p>Twelve technicians, a dyno cell, a paint booth and a lot of coffee. Your car never leaves our hands.</p>
      </header>
      <div className="at-grid">
        {atelier.map((a, i) => (
          <figure className={`at-tile at-${i}`} key={a.v}>
            <Clip id={a.v} className="full" />
            <figcaption>{a.t}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Services() {
  const [on, setOn] = useState(0);
  return (
    <section className="sv" aria-labelledby="sv-title">
      <div className="sv-media">
        {services.map((s, i) => (
          <div key={s.t} className={`sv-vid${i === on ? ' is-on' : ''}`}>
            <Clip id={s.v} className="full" />
          </div>
        ))}
        <span className="shade" />
      </div>
      <div className="sv-list">
        <p className="kick">Ownership</p>
        <h2 id="sv-title">
          After the keys, <em>we stay.</em>
        </h2>
        <ul>
          {services.map((s, i) => (
            <li key={s.t}>
              <button type="button" className={i === on ? 'is-on' : ''} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
                <Icon name={s.icon} />
                <span>
                  <b>{s.t}</b>
                  <small>{s.d}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Collection() {
  const ref = useGsap<HTMLElement>(() => {
    gsap.from('.cl-card', { y: 70, opacity: 0, stagger: 0.07, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.cl-grid', start: 'top 85%', once: true } });
  });
  return (
    <section id="collection" className="cl" ref={ref} aria-labelledby="cl-title">
      <header className="cl-head">
        <p className="kick">The collection</p>
        <h2 id="cl-title">
          Currently <em>in the garage.</em>
        </h2>
      </header>
      <div className="cl-grid">
        {collection.map((c, i) => (
          <article className="cl-card" key={c.img}>
            <div className="cl-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p(c.img, true)} alt={c.name} loading="lazy" />
              {c.tag && <span className="cl-tag">{c.tag}</span>}
            </div>
            <div className="cl-info">
              <span>No. 00{i + 2}</span>
              <h3>{c.name}</h3>
              <p>
                {c.year} · {c.km} · Price on request
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Book() {
  const [sent, setSent] = useState(false);
  return (
    <section id="book" className="bk" aria-labelledby="bk-title">
      <Clip id="city-tunnel-rain" className="full" />
      <span className="shade bk-shade" />
      <div className="bk-in">
        <div className="bk-copy">
          <p className="kick">By appointment only</p>
          <h2 id="bk-title">
            Book a <em>private viewing.</em>
          </h2>
          <p>After hours, doors closed, lamps on. Bring a friend, or bring nobody. We will have the engine warm.</p>
          <ul className="bk-facts">
            <li>
              <Icon name="map-pin" /> {brand.address}
            </li>
            <li>
              <Icon name="phone" /> {brand.phone}
            </li>
          </ul>
        </div>
        {sent ? (
          <p className="bk-ok" role="status">
            The garage is booked. We will call you within the hour.
          </p>
        ) : (
          <form
            className="bk-form"
            onSubmit={(e) => {
              e.preventDefault();
              sfx.play(sounds.door, 0.8);
              setSent(true);
            }}
          >
            <label>
              Name
              <input required name="name" autoComplete="name" />
            </label>
            <label>
              Phone
              <input required name="phone" type="tel" autoComplete="tel" />
            </label>
            <label>
              Date
              <input required name="date" type="date" />
            </label>
            <label>
              Interested in
              <select name="model" defaultValue="001">
                <option value="001">No. 001 · the one in the garage</option>
                {collection.map((c, i) => (
                  <option key={c.img} value={`00${i + 2}`}>
                    No. 00{i + 2} · {c.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn btn-ign">
              Request viewing
            </button>
            <a className="bk-wa" href={brand.whatsapp} target="_blank" rel="noopener">
              <Icon name="brand-whatsapp" /> or WhatsApp us
            </a>
          </form>
        )}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ft">
      <p className="ft-big" aria-hidden>
        NOIR
      </p>
      <div className="ft-row">
        <p>
          © 2026 {brand.full}, {brand.city} — a concept website. Designed &amp; built by{' '}
          <a href={brand.makerUrl} target="_blank" rel="noopener">
            {brand.maker}
          </a>
          .
        </p>
        <button type="button" className="ft-top" onClick={() => goTo(0, 3)}>
          Back to the car ↑
        </button>
      </div>
      <p className="ft-credits">Film &amp; photos: Pexels creators · Sound: Mixkit · Icons: Tabler (MIT) · 3D model: client-supplied</p>
    </footer>
  );
}
