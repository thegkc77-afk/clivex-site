import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
} from 'framer-motion'
import HeroScene from './HeroScene.jsx'
import { clips, services, steps, campaigns, marquee, IG, DM } from './data.js'

const EASE = [0.22, 1, 0.36, 1]

function Reveal({ children, delay = 0, y = 26, className = '', as = 'div' }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.75, delay, ease: EASE }}
    >
      {children}
    </Tag>
  )
}

/* ---------------------------------------------------------------- nav ---- */

function Nav() {
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setSolid(v > 24))

  return (
    <motion.nav
      className={`nav${solid ? ' is-solid' : ''}`}
      initial={{ y: -70 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <div className="nav-in">
        <a className="logo" href="#top" aria-label="CLIVEX home">
          CLIVEX<span>.</span>
        </a>
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#services">Services</a>
          <a href="#campaigns">Campaigns</a>
          <a href="#contact">Contact</a>
        </div>
        <motion.a
          className="btn"
          href={DM}
          target="_blank"
          rel="noopener"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 24 }}
        >
          DM @clivex.media
        </motion.a>
      </div>
    </motion.nav>
  )
}

/* --------------------------------------------------------------- hero ---- */

function Hero() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -70])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 40])
  const fade = useTransform(scrollYProgress, [0, 0.9], [1, 0.15])

  const line = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
  }
  const word = {
    hidden: { y: '110%' },
    show: { y: '0%', transition: { duration: 0.9, ease: EASE } },
  }

  return (
    <header className="hero wrap" id="top" ref={ref}>
      <HeroScene reduced={!!reduce} />
      <div className="hero-glow" aria-hidden="true" />

      <div className="hero-grid">
        <motion.div style={reduce ? undefined : { y: textY, opacity: fade }}>
          <motion.div
            className="eyebrow"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: EASE }}
          >
            Short-form clipping studio · India
          </motion.div>

          <motion.h1 variants={line} initial={reduce ? false : 'hidden'} animate="show">
            <span className="line">
              <motion.span variants={word}>Turning content</motion.span>
            </span>
            <span className="line">
              <motion.span variants={word}>
                into <em>influence</em>
              </motion.span>
            </span>
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
          >
            Long podcasts, live streams and campaign footage, cut into vertical clips that stop the
            scroll. Captions burned in, hooks first, ready to post on Reels, Shorts and TikTok.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
          >
            <motion.a
              className="btn"
              href="#work"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            >
              See the work
            </motion.a>
            <motion.a
              className="btn ghost"
              href={IG}
              target="_blank"
              rel="noopener"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            >
              Instagram ↗
            </motion.a>
          </motion.div>

          <motion.div
            className="tags"
            initial={reduce ? false : 'hidden'}
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.55 } } }}
          >
            {['9:16 native', 'Captions burned in', 'Reels · Shorts · TikTok', 'Brief-led campaigns'].map((t) => (
              <motion.span
                key={t}
                className="tag"
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
                }}
              >
                {t}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>

        <motion.a
          className="hero-card"
          href={clips[1].href}
          target="_blank"
          rel="noopener"
          style={reduce ? undefined : { y: cardY }}
          initial={reduce ? false : { opacity: 0, scale: 0.94, rotate: 1.5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, delay: 0.25, ease: EASE }}
          whileHover={{ scale: 1.015 }}
        >
          <img
            src="02.jpg"
            width="361"
            height="640"
            alt='CLIVEX vertical clip: burned-in caption reading "when you finally meet the right person but at a wrong time" over a film scene'
            loading="eager"
            fetchpriority="high"
            decoding="async"
          />
          <span className="badge">Latest clip</span>
        </motion.a>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------ marquee ---- */

function Marquee() {
  const row = [...marquee, ...marquee]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {row.map((item, i) => (
          <span key={`${item}-${i}`}>{item}</span>
        ))}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- work ---- */

function Work() {
  const reduce = useReducedMotion()
  return (
    <section className="wrap" id="work">
      <div className="sec-head">
        <Reveal as="h2">Selected edits</Reveal>
        <Reveal as="p" delay={0.08}>
          Every clip below is one of ours. Tap any frame to watch it on Instagram.
        </Reveal>
      </div>

      <motion.div
        className="work-grid"
        initial={reduce ? false : 'hidden'}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      >
        {clips.map((clip, i) => (
          <motion.a
            key={clip.img}
            className="card"
            href={clip.href}
            target="_blank"
            rel="noopener"
            aria-label={clip.title}
            variants={{
              hidden: { opacity: 0, y: 30 },
              show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
            }}
            whileHover={{ y: -6 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <img src={clip.img} alt={clip.alt} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
            <span className="play">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </motion.a>
        ))}
      </motion.div>
    </section>
  )
}

/* ----------------------------------------------------------- services ---- */

function Services() {
  return (
    <section className="wrap" id="services">
      <div className="sec-head">
        <Reveal as="h2">What we cut</Reveal>
        <Reveal as="p" delay={0.08}>
          Three ways brands and creators work with CLIVEX.
        </Reveal>
      </div>
      <div className="svc">
        {services.map((s, i) => (
          <Reveal key={s.n} className="svc-row" delay={i * 0.06}>
            <div className="svc-num">{s.n}</div>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ process ---- */

function Process() {
  return (
    <section className="wrap" id="process">
      <div className="sec-head">
        <Reveal as="h2">How it runs</Reveal>
      </div>
      <div className="steps">
        {steps.map((s, i) => (
          <Reveal key={s.n} className="step" delay={i * 0.08}>
            <div className="n">{s.n}</div>
            <h3>{s.name}</h3>
            <p>{s.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- campaigns ---- */

function Campaigns() {
  return (
    <section className="wrap" id="campaigns">
      <div className="sec-head">
        <Reveal as="h2">Campaigns</Reveal>
        <Reveal as="p" delay={0.08}>
          Clip campaigns CLIVEX has cut as a clipping partner.
        </Reveal>
      </div>
      <div className="camps">
        {campaigns.map((c, i) => (
          <motion.div
            key={c.name}
            className="camp"
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-70px' }}
            transition={{ duration: 0.7, delay: i * 0.07, ease: EASE }}
            whileHover={{ y: -5 }}
          >
            <div className="role">{c.role}</div>
            <div className="name">{c.name}</div>
            <div className="detail">{c.detail}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ contact ---- */

function Contact() {
  const reduce = useReducedMotion()
  return (
    <section className="wrap" id="contact">
      <motion.div
        className="cta"
        initial={reduce ? false : { opacity: 0, scale: 0.97, y: 30 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <h2>
          <span className="line">
            <span>Let's cut</span>
          </span>
          <span className="line">
            <span>something that</span>
          </span>
          <span className="line">
            <span>travels</span>
          </span>
        </h2>
        <div className="cta-right">
          <p>
            Brands and creators, DMs are open. Send the video and what you need from it, and you'll
            get a plan and a rate back.
          </p>
          <motion.a
            className="btn"
            href={DM}
            target="_blank"
            rel="noopener"
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
          >
            DM @clivex.media
          </motion.a>
        </div>
      </motion.div>
    </section>
  )
}

/* ------------------------------------------------------------- footer ---- */

function Footer() {
  return (
    <footer>
      <div className="wrap">
        <p className="foot-note">
          CLIVEX is a short-form video clipping studio based in India, working with brands and
          creators worldwide. Podcast clipping, brand campaign clips and creator edits for Instagram
          Reels, YouTube Shorts and TikTok.
        </p>
        <div className="foot-in">
          <div>© 2026 CLIVEX · Short-form clipping studio</div>
          <div className="foot-links">
            <a href={IG} target="_blank" rel="me noopener">
              Instagram
            </a>
            <a href="#work">Work</a>
            <a href="#services">Services</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ---------------------------------------------------------------- app ---- */

export default function App() {
  const { scrollYProgress } = useScroll()
  const bar = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })

  useEffect(() => {
    // keep anchor jumps clear of the sticky nav
    document.documentElement.style.scrollPaddingTop = '86px'
  }, [])

  return (
    <>
      <motion.div className="progress" style={{ scaleX: bar }} aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <Services />
        <Process />
        <Campaigns />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
