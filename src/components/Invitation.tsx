"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BottomGarland, CornerSprig, MiniSprig } from "./Botanicals";
import { Countdown } from "./Countdown";
import { ForestBackdrop } from "./ForestBackdrop";
import { SplitText } from "./Fx";
import { FallingPetals, PetalBurst } from "./Petals";
import { MusicToggle } from "./MusicToggle";
import { Reveal } from "./Reveal";
import { ScratchReveal } from "./ScratchReveal";
import { useAutoScroll } from "@/lib/useAutoScroll";
import { createFilePlayer, createMusicBox, type Player } from "@/lib/musicBox";
import { calendarUrl, mapsDirectionsUrl, mapsEmbedUrl, music, wedding } from "@/lib/wedding";

type Stage = "closed" | "opening" | "revealing" | "open";

const d = (s: string) => ({ "--d": s }) as CSSProperties;
const initials = `${wedding.bride[0]}${wedding.groom[0]}`;

/* Opening timeline (ms): seal lifts → flap opens → envelope fades → invitation fades in */
const T_REVEAL = 1150;
const T_DONE = 2000;

// Surah Ar-Rum 30:21
const VERSE =
  "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ";

export function Invitation() {
  const [stage, setStage] = useState<Stage>("closed");
  const [playing, setPlaying] = useState(false);
  const playerRef = useRef<Player | null>(null);
  const hasFileRef = useRef(false);
  const heroRef = useRef<HTMLElement>(null);
  const shown = stage === "revealing" || stage === "open";

  // Glide down the page if the guest hasn't scrolled for 5 seconds
  useAutoScroll(stage === "open");

  // Lock scroll until the invitation is revealed
  useEffect(() => {
    document.body.style.overflow = shown ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [shown]);

  // Gentle parallax: hero botanicals drift as the page scrolls
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const hero = heroRef.current;
      if (hero) hero.style.setProperty("--p", Math.min(1, window.scrollY / hero.offsetHeight).toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Stop the music if the page goes away
  useEffect(() => () => playerRef.current?.dispose(), []);

  // Use /music.mp3 if it exists; otherwise the built-in music box plays
  useEffect(() => {
    fetch(music.src, { method: "HEAD" })
      .then((r) => {
        hasFileRef.current = r.ok && (r.headers.get("content-type") ?? "").startsWith("audio");
      })
      .catch(() => {});
  }, []);

  const startPlayer = (p: Player) => {
    playerRef.current = p;
    p.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    );
  };

  const startMusic = () => {
    if (hasFileRef.current) {
      // If the file fails to load, fall back to the music box
      startPlayer(
        createFilePlayer(
          music.src,
          () => {
            playerRef.current?.dispose();
            startPlayer(createMusicBox());
          },
          { start: music.start, end: music.end },
        ),
      );
    } else {
      startPlayer(createMusicBox());
    }
  };

  const toggleMusic = () => {
    const p = playerRef.current;
    if (!p) return;
    if (playing) {
      p.pause();
      setPlaying(false);
    } else {
      p.play().then(
        () => setPlaying(true),
        () => setPlaying(false),
      );
    }
  };

  const open = () => {
    if (stage !== "closed") return;

    // Music starts inside the tap, so browsers allow it to play
    startMusic();

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStage("revealing");
      window.setTimeout(() => setStage("open"), 600);
      return;
    }
    setStage("opening");
    window.setTimeout(() => setStage("revealing"), T_REVEAL);
    window.setTimeout(() => setStage("open"), T_DONE);
  };

  return (
    <>
      {/* ───────────── Envelope intro ───────────── */}
      {stage !== "open" && (
        <div
          className={`intro ${stage !== "closed" ? "is-opening" : ""} ${stage === "revealing" ? "is-leaving" : ""}`}
          onClick={open}
        >
          <p className="intro-kicker">You are cordially invited</p>

          <div className="envelope">
            <div className="env-back paper" />
            <div className="env-letter paper">
              <span className="env-letter-names">
                {wedding.bride} &amp; {wedding.groom}
              </span>
              <span className="label mt-2">09 · 01 · 2027</span>
            </div>
            <div className="env-pocket paper" />
            <div className="env-flap">
              <div className="env-flap-face paper" />
            </div>
            <button
              type="button"
              className="seal"
              onClick={(e) => {
                e.stopPropagation();
                open();
              }}
              aria-label={`Open the invitation from ${wedding.bride} and ${wedding.groom}`}
            >
              <span className="seal-ring" aria-hidden />
              <span className="seal-initials" aria-hidden>
                {initials[0]}
                <i>&amp;</i>
                {initials[1]}
              </span>
            </button>
            <PetalBurst />
          </div>

          <p className="intro-hint" aria-hidden>
            Tap to open
          </p>
        </div>
      )}

      {/* ───────────── Invitation ───────────── */}
      {shown && <FallingPetals />}

      <main className={`invite ${shown ? "invite-in" : ""}`}>
        <section ref={heroRef} className="card paper hero">
          <CornerSprig className="sprig-tl" />
          <CornerSprig className="sprig-tr" flip />

          <div className="hero-content">
            <p className="hero-item bismillah font-arabic" style={d("0.15s")} dir="rtl" lang="ar">
              بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>

            <p className="hero-item label mt-8" style={d("0.35s")}>
              Together with their families
            </p>

            <h1 className="names">
              <span className="name">
                <SplitText text={wedding.bride} delay={550} step={70} />
              </span>
              <span className="hero-item full-name" style={d("0.75s")}>
                {wedding.brideFull}
              </span>
              <span className="hero-item amp" style={d("0.9s")}>
                &amp;
              </span>
              <span className="name">
                <SplitText text={wedding.groom} delay={1150} step={80} />
              </span>
              <span className="hero-item full-name" style={d("1.25s")}>
                {wedding.groomFull}
              </span>
            </h1>

            <p className="hero-item lede mt-7" style={d("1.4s")}>
              request the honour of your presence at the celebration of their marriage
            </p>

            <div className="hero-item date-block mt-8" style={d("1.6s")}>
              <span className="rule" />
              <p className="label">{wedding.dayName}</p>
              <p className="date-main">
                <span>{wedding.month}</span>
                <span className="date-day">{wedding.day}</span>
                <span>{wedding.year}</span>
              </p>
              <p className="label">{wedding.time}</p>
              <span className="rule" />
            </div>

            <p className="hero-item label venue mt-7" style={d("1.8s")}>
              {wedding.venueName}
              <br />
              <span className="venue-address">{wedding.venueAddress}</span>
            </p>
          </div>

          <BottomGarland className="garland hero-item" />

          <a href="#countdown" className="scroll-cue hero-item" style={d("2.2s")} aria-label="Scroll down">
            <span />
          </a>
        </section>

        {/* Countdown */}
        <section id="countdown" className="section">
          <div className="forest">
            <ForestBackdrop />
            <div className="forest-content">
              <Heading eyebrow="Counting down to forever" title="Save the Date" />
              <Reveal delay={150} className="mt-9">
                <ScratchReveal>
                  <Countdown dateISO={wedding.dateISO} />
                </ScratchReveal>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Details */}
        <section className="section">
          <Heading eyebrow="Join us" title="The Celebration" />
          <div className="mt-9 grid gap-3.5">
            <Reveal delay={0}>
              <DetailCard icon={<CalendarIcon />} title="Date">
                {wedding.dayName}
                <br />
                {wedding.day} {wedding.month} {wedding.year}
              </DetailCard>
            </Reveal>
            <Reveal delay={120}>
              <DetailCard icon={<ClockIcon />} title="Time">
                {wedding.time}
                <br />
                <span className="detail-sub">Onwards</span>
              </DetailCard>
            </Reveal>
            <Reveal delay={240}>
              <DetailCard icon={<PinIcon />} title="Venue">
                {wedding.venueName}
                <br />
                <span className="detail-sub">{wedding.venueAddress}</span>
              </DetailCard>
            </Reveal>
          </div>
          <Reveal delay={200} className="mt-9 flex justify-center">
            <a className="btn" href={calendarUrl} target="_blank" rel="noopener noreferrer">
              <CalendarIcon small /> Add to Calendar
            </a>
          </Reveal>
        </section>

        {/* Map */}
        <section className="section">
          <Heading eyebrow="Find your way" title="Location" />
          <Reveal delay={150} className="mt-9">
            <div className="map-frame">
              <iframe
                title="Venue map"
                src={mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <p className="venue-name mt-6">{wedding.venueName}</p>
            <p className="label mt-2">{wedding.venueAddress}</p>
            <a className="btn mt-7" href={mapsDirectionsUrl} target="_blank" rel="noopener noreferrer">
              <PinIcon small /> Get Directions
            </a>
          </Reveal>
        </section>

        {/* Closing */}
        <footer className="section closing">
          <Reveal>
            <Monogram />
          </Reveal>
          <Reveal delay={150}>
            <p className="lede mx-auto mt-9 max-w-xs">
              Your presence and prayers would be the greatest gift as we begin this beautiful journey together.
            </p>
          </Reveal>
          <Reveal delay={300}>
            <p className="closing-names mt-7">
              {wedding.bride} <span className="amp-inline">&amp;</span> {wedding.groom}
            </p>
            <p className="label mt-4">09 · 01 · 2027</p>
            <ShareButton />
          </Reveal>

          <Reveal delay={100} className="verse">
            <MiniSprig />
            <p className="verse-arabic font-arabic mt-5" dir="rtl" lang="ar">
              {/* split into words, keeping the waqf mark (ۚ) with the word before it */}
              {VERSE.split(/ (?!ۚ)/).map((w, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span className="vw" style={{ "--delay": `${200 + i * 110}ms` } as CSSProperties}>
                    {w}
                  </span>
                </Fragment>
              ))}
            </p>
            <p className="lede verse-meaning mt-5">
              “And of His signs is that He created for you from yourselves mates that you may find tranquillity in
              them; and He placed between you affection and mercy. Indeed in that are signs for a people who give
              thought.”
            </p>
            <p className="label mt-4">Surah Ar-Rum · 30:21</p>
          </Reveal>

          <BottomGarland className="garland garland-footer" />
        </footer>
      </main>

      {shown && <MusicToggle playing={playing} onToggle={toggleMusic} />}
    </>
  );
}

/* ───────────── Pieces ───────────── */

function Heading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <Reveal className="heading">
      <MiniSprig />
      <p className="label mt-3">{eyebrow}</p>
      <h2 className="section-title mt-2">
        <SplitText text={title} delay={150} step={45} />
      </h2>
      <span className="rule rule-short mt-4" />
    </Reveal>
  );
}

function Monogram() {
  const ring = `${wedding.bride} • ${wedding.groom} • 09 . 01 . 2027 • `.toUpperCase();
  return (
    <div className="monogram">
      <svg viewBox="0 0 160 160" className="monogram-ring" aria-hidden>
        <defs>
          <path id="ring-path" d="M80 80 m-62 0 a62 62 0 1 1 124 0 a62 62 0 1 1 -124 0" />
        </defs>
        <circle cx="80" cy="80" r="50" className="monogram-circle" />
        <text>
          <textPath href="#ring-path" textLength="386" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <span className="monogram-core">{initials}</span>
    </div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const data = {
      title: `${wedding.bride} & ${wedding.groom} — Wedding Invitation`,
      text: `Join us on ${wedding.dayName}, ${wedding.day} ${wedding.month} ${wedding.year} at ${wedding.time}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
      } else {
        await navigator.clipboard.writeText(data.url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      /* share sheet dismissed */
    }
  };
  return (
    <button type="button" className="btn mt-9" onClick={share}>
      <ShareIcon /> {copied ? "Link copied" : "Share Invitation"}
    </button>
  );
}

function DetailCard({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="detail-card">
      <div className="detail-icon">{icon}</div>
      <div>
        <p className="label">{title}</p>
        <p className="detail-body mt-1.5">{children}</p>
      </div>
    </div>
  );
}

function CalendarIcon({ small = false }: { small?: boolean }) {
  const s = small ? 15 : 22;
  return (
    <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon({ small = false }: { small?: boolean }) {
  const s = small ? 15 : 22;
  return (
    <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth={1.3} aria-hidden>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" />
    </svg>
  );
}
