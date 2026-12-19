import { Analytics } from '@vercel/analytics/react';
import D from './content.js';
import { useEffect, useRef, useState } from 'react';
import { Icon, FOR_YOU_ICONS, SESSION_ICONS, INCLUDES_ICONS } from './icons.jsx';

const Check = ({ c, s = 20, cls = 'nofl' }) => <Icon name="check" s={s} c={c} cls={cls} />;
const Cta = ({ href = '#inversion', children, cls = '' }) => <a href={href} className={`btn ${cls}`}>{children}</a>;
const Head = ({ eyebrow, title, children, light }) => (
  <div className="head">
    <p className={`eyebrow ${light ? 'acc' : ''}`}>{eyebrow}</p>
    <h2>{title}</h2>
    {children}
  </div>
);

function LibraryMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      ref.current?.querySelector('button')?.focus();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className="menu" ref={ref}>
      <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu-libreria" onClick={() => setOpen(!open)}>
        <span>{D.library.label}</span>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={open ? 'chev up' : 'chev'}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul id="menu-libreria" className="menu-list">
          {D.library.items.map(([href, t]) => <li key={href}><a href={href} onClick={() => setOpen(false)}>{t}</a></li>)}
        </ul>
      )}
    </div>
  );
}

function Nav() {
  return (
    <header className="bg-dark nav-wrap">
      <nav className="wrap nav">
        <a href="#top" className="logo-link" aria-label="Cimiento Invest">
          <img src="/brand/logo/cimiento-horizontal-color-fondo-oscuro.svg" alt="Cimiento Invest" width="1003" height="271" className="ci-logo" />
        </a>
        <div className="nav-links">
          {D.nav.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}
          <LibraryMenu />
          <Cta cls="sm">{D.cta.nav}</Cta>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="bg-dark">
      <div className="wrap hero">
        <div className="hero-copy">
          <p className="badge"><span className="dot pulse" />{D.hero.badge}</p>
          <h1>{D.hero.title}</h1>
          <p className="lead">{D.hero.lead}</p>
          <div className="row">
            <Cta cls="lg">{D.cta.main}</Cta>
            <a href={D.WA} className="btn ghost lg">{D.cta.team}</a>
          </div>
          <div className="row chips">
            {D.chips.map((c) => <span key={c} className="chip">{c}</span>)}
            <span className="chip gold">{D.hero.chipGold}</span>
          </div>
        </div>
        <aside className="panel">
          <div className="between">
            <div>
              <p className="eyebrow acc">{D.heroPanel.eyebrow}</p>
              <p className="panel-title">{D.heroPanel.title}</p>
            </div>
            <span className="tag">{D.heroPanel.tag}</span>
          </div>
          <svg role="img" aria-label="Curva ascendente de patrimonio con tres hitos: primera inversión, plan de aportes y tu cifra mágica" viewBox="0 0 400 200" className="curve">
            {[50, 100, 150].map((y) => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#1F5244" strokeDasharray="3 5" />)}
            <path d="M12 172 C 80 168, 140 156, 200 124 S 320 46, 384 22 L 384 180 L 12 180 Z" fill="#82C96E" fillOpacity="0.1" />
            <path d="M12 172 C 80 168, 140 156, 200 124 S 320 46, 384 22" fill="none" stroke="#82C96E" strokeWidth="3" strokeLinecap="round" />
            {[[62, 167, '#82C96E', 11, 5], [200, 124, '#82C96E', 11, 5], [384, 22, '#82C96E', 14, 6]].map(([x, y, c, r1, r2]) => (
              <g key={x}><circle cx={x} cy={y} r={r1} fill={c} fillOpacity="0.22" /><circle cx={x} cy={y} r={r2} fill={c} /></g>
            ))}
            <g fontFamily="Inter, sans-serif" fontSize="12" fontWeight="600" fill="#F4EFE7">
              <text x="50" y="146">Primera inversión</text>
              <text x="212" y="140">Plan de aportes</text>
              <text x="366" y="27" textAnchor="end" fill="#82C96E" fontWeight="700">Tu cifra mágica</text>
            </g>
            <g fontFamily="Inter, sans-serif" fontSize="11" fill="#A3BEB1">
              <text x="12" y="197">Hoy</text>
              <text x="388" y="197" textAnchor="end">Libertad financiera</text>
            </g>
          </svg>
          <p className="mix-title">{D.heroPanel.mixTitle}</p>
          <div className="bar" aria-hidden="true">{D.mix.map(([c, w]) => <span key={c} style={{ flex: `${w} 1 0`, background: c }} />)}</div>
          <ul className="legend">
            {D.mix.map(([c, , t, d]) => (
              <li key={t}><span aria-hidden="true" className="sw" style={{ background: c }} /><strong>{t}</strong><span>{d}</span></li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}

const Stats = () => (
  <section className="bg-mid">
    <div className="wrap stats">
      {D.stats.map(([n, t]) => <div key={n} className="stat"><strong>{n}</strong><span>{t}</span></div>)}
      <p className="stat-text">{D.statsText}</p>
    </div>
  </section>
);

const ForYou = () => (
  <section id="para-quien" className="wrap sec">
    <Head eyebrow={D.forYouCopy.eyebrow} title={D.forYouCopy.title} />
    <div className="row stretch">
      <div className="card-lg white grow">
        <div className="between wrapflex">
          <h3 className="h3-lg">{D.forYouCopy.yesTitle}</h3>
          <span className="pill-green">{D.forYouCopy.pill}</span>
        </div>
        <div className="row">
          {D.forYou.map(([h, d], i) => (
            <div key={h} className="mini">
              <span aria-hidden="true" className="ico"><Icon name={FOR_YOU_ICONS[i]} s={24} /></span>
              <strong>{h}</strong><span>{d}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card-lg dark side">
        <h3 className="h3-lg">{D.forYouCopy.noTitle}</h3>
        {D.notForYou.map((t) => (
          <div key={t} className="no">
            <span aria-hidden="true" className="x"><Icon name="cerrar" s={14} /></span>
            <span>{t}</span>
          </div>
        ))}
        <div className="callout"><p>{D.forYouCopy.callout}</p></div>
      </div>
    </div>
  </section>
);

const Transform = () => (
  <section className="tf-sec">
    <div className="wrap-box dark-box">
      <div className="between wrapflex end">
        <Head light eyebrow={D.transformCopy.eyebrow} title={D.transformCopy.title} />
        <div className="timeline"><span>{D.transformCopy.from}</span><span aria-hidden="true" className="track"><span /></span><span className="acc">{D.transformCopy.to}</span></div>
      </div>
      <div className="col">
        {D.transform.map(([b, a], i) => (
          <div key={i} className="tf-row">
            <div className="tf-before"><span className="num">{String(i + 1).padStart(2, '0')}</span><span>{b}</span></div>
            <span aria-hidden="true" className="arrow"><Icon name="flecha-derecha" s={20} /></span>
            <div className="tf-after"><Check c="#3F8459" /><strong>{a}</strong></div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Program = () => (
  <section id="programa" className="bg-sand">
    <div className="wrap sec">
      <div className="between wrapflex end">
        <Head eyebrow={D.programCopy.eyebrow} title={D.programCopy.title}>
          <p className="sub">{D.programCopy.sub}</p>
        </Head>
        <p className="range">{D.programCopy.range}</p>
      </div>
      <div className="row">
        {D.sessions.map((s, i) => (
          <article key={s.title} className="session">
            <div className="between">
              <div className="row center">
                {SESSION_ICONS[i] && <Icon name={SESSION_ICONS[i]} s={22} />}
                <span className="sn">{`${D.programCopy.sessionLabel} ${String(i + 1).padStart(2, '0')}`}</span>
              </div>
              <span className="date">{s.date}</span>
            </div>
            <div><h3>{s.title}</h3><p className="it">{s.sub}</p></div>
            <ul className="bul">
              {s.items.map(([k, v]) => <li key={k}><span aria-hidden="true" className="bd" /><span><strong>{k}</strong> · {v}</span></li>)}
            </ul>
            <p className="outcome">{s.outcome}</p>
          </article>
        ))}
      </div>
      <article className="workshop">
        <div className="w-col">
          <div className="row center">
            <Icon name="taller" s={24} cls="ci-icono acc" />
            <span className="sn acc">{D.workshop.label}</span>
            <span className="date gold">{D.workshop.date}</span>
          </div>
          <h3 className="w-title">{D.workshop.title}</h3>
          <p className="soft">{D.workshop.sub}</p>
        </div>
        <div className="w-col">
          <p className="eyebrow acc">{D.workshop.stepsTitle}</p>
          {D.workshop.steps.map((t, i) => <div key={t} className="step"><strong>{i + 1}</strong><span>{t}</span></div>)}
        </div>
        <div className="w-col">
          <p className="eyebrow acc">{D.workshop.assetsTitle}</p>
          {D.workshop.assets.map((t) => <span key={t} className="asset">{t}</span>)}
        </div>
        <div className="result">
          <p className="eyebrow acc">{D.workshop.resultTitle}</p>
          <p>{D.workshop.result}</p>
        </div>
      </article>
    </div>
  </section>
);

const Includes = () => (
  <section id="incluye" className="wrap sec">
    <Head eyebrow={D.includesCopy.eyebrow} title={D.includesCopy.title} />
    <div className="row">
      {D.includes.map(([t, d], i) => (
        <div key={t} className="inc">
          <div className="between">
            <span className="sn">{String(i + 1).padStart(2, '0')}</span>
            {INCLUDES_ICONS[i] && <Icon name={INCLUDES_ICONS[i]} s={24} />}
          </div>
          <h3>{t}</h3>
          <p>{d}</p>
        </div>
      ))}
    </div>
  </section>
);

const About = () => (
  <section className="wrap sec about-sec">
    <div className="about">
      <div className="photo">
        <img src="/lfg.png" alt="Luis Felipe Giraldo hablando en un evento" />
        <span className="photo-tag">{D.about.photoTag}</span>
      </div>
      <div className="about-copy">
        <p className="eyebrow">{D.about.eyebrow}</p>
        <h2 className="name">{D.about.name}</h2>
        <p className="role">{D.about.role}</p>
        <p className="bio">{D.about.bio}</p>
        <p className="quote">{D.about.quote}</p>
        <div className="row center">
          <a href={D.about.linkedinUrl} className="btn dark-btn sm">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>{D.about.linkedinLabel}
          </a>
          <span className="muted">{D.about.credit}</span>
        </div>
      </div>
    </div>
    <div className="numbers">
      {D.authorStats.map(([n, t]) => <div key={n} className="stat"><strong>{n}</strong><span>{t}</span></div>)}
    </div>
  </section>
);

const Testimonials = () => (
  <section className="bg-sand">
    <div className="wrap sec">
      <Head eyebrow={D.testimonialsCopy.eyebrow} title={D.testimonialsCopy.title} />
      <div className="row">
        {D.testimonials.map(([ini, name, role, text]) => (
          <figure key={name} className="quote-card">
            <span aria-hidden="true" className="qm">“</span>
            <blockquote>{text}</blockquote>
            <figcaption><span aria-hidden="true" className="av">{ini}</span><span className="col2"><strong>{name}</strong><span>{role}</span></span></figcaption>
          </figure>
        ))}
      </div>
    </div>
  </section>
);

const Pricing = () => (
  <section id="inversion" className="wrap sec">
    <Head eyebrow={D.pricing.eyebrow} title={D.pricing.title} />
    <div className="row stretch">
      <div className="price card-lg dark">
        <div className="between wrapflex"><span className="eyebrow acc">{D.pricing.tag}</span><span className="date gold">{D.pricing.scarcity}</span></div>
        <div><strong className="amount">{D.pricing.amount}</strong><span className="soft block">{D.pricing.amountNote}</span></div>
        <div className="callout tight"><strong className="acc">{D.pricing.calloutTitle}</strong><span>{D.pricing.calloutText}</span></div>
        <div className="col">{D.priceList.map((p) => <div key={p} className="pl"><Check /><span>{p}</span></div>)}</div>
        <a href={D.WA} className="btn lg block">{D.cta.main}</a>
        <p className="note">{D.pricing.note}</p>
      </div>
      <div className="aside-cards">
        {D.pricing.aside.map(([h, p]) => <div key={h} className="info"><h3>{h}</h3><p>{p}</p></div>)}
      </div>
    </div>
  </section>
);

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="dudas" className="bg-sand">
      <div className="wrap narrow sec">
        <Head eyebrow={D.faqCopy.eyebrow} title={D.faqCopy.title} />
        <div className="col">
          {D.faqs.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div key={q} className="faq">
                <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                  <span>{q}</span><span aria-hidden="true" className="pm">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <p id={`faq-${i}`}>{a}</p>}
              </div>
            );
          })}
        </div>
        <p className="muted-dark">{D.faqCopy.ask} <a href={D.WA}>{D.faqCopy.link}</a></p>
      </div>
    </section>
  );
}

const Closing = () => (
  <section className="bg-dark">
    <div className="wrap closing">
      <p className="eyebrow acc">{D.closing.eyebrow}</p>
      <h2>{D.closing.title}</h2>
      <p className="lead center-t">{D.closing.lead}</p>
      <a href={D.WA} className="btn lg">{D.cta.main}</a>
      <p className="note">{D.closing.note}</p>
    </div>
  </section>
);

const Footer = () => (
  <footer className="foot">
    <div className="wrap foot-in">
      <div className="between wrapflex gap40">
        <div className="fcol">
          <a href="#top" className="logo-link" aria-label="Cimiento Invest">
            <img src="/brand/logo/cimiento-horizontal-color-fondo-oscuro.svg" alt="Cimiento Invest" width="1003" height="271" className="ci-logo" />
          </a>
          <span className="muted">{D.footer.credit}</span>
          <a href={D.footer.siteUrl} className="acc-link">{D.footer.siteLabel}</a>
        </div>
        {D.footer.contacts.map(([n, r, e]) => <div key={e} className="fcol"><strong>{n}</strong><span className="muted">{r}</span><a href={`mailto:${e}`} className="mint">{e}</a></div>)}
      </div>
      <p className="legal">{D.footer.legal}</p>
    </div>
  </footer>
);

export default function App() {
  return (
    <>
      <Nav />
      <Hero />
      <Stats />
      <ForYou />
      <Transform />
      <Program />
      <Includes />
      <About />
      <Testimonials />
      <Pricing />
      <Faq />
      <Closing />
      <Footer />
      <Analytics />
    </>
  );
}
