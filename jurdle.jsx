/* global React, ReactDOM */
const { useState, useEffect, useRef } = React;

const LANG = window.__JURDLE_LANG || "de";

const STRINGS = {
  de: {
    title: "Jurdle",
    dateLabel: "Mittwoch · 13. Mai 2026",
    tagline: (<>Ein juristischer Sachverhalt. <strong>Errate Gesetz und §.</strong> Jeden Tag um Mitternacht ein neues Jurdle.</>),
    scenarioEyebrow: "Heutiger Sachverhalt",
    scenario: (<>Anna kauft ein gebrauchtes Auto. Zwei Wochen später <em>springt der Motor nicht mehr an</em>. Sie möchte ihr Geld zurück.</>),
    phase1Title: "Welches Gesetzbuch?",
    phase1Hint: "Falsche Tipps zählen mit",
    phase2Title: "Welcher §?",
    phase2HintActive: (rem) => `${rem} ${rem === 1 ? "Versuch" : "Versuche"} übrig`,
    phase2HintLocked: "Erst Gesetz wählen",
    feedbackWrong: "Daneben — versuch's nochmal",
    feedbackOk: (law) => `Richtig! Das Gesetz ist ${law}`,
    legendTitle: "Tipp",
    legendHot: <>höher (wärmer)</>,
    legendCold: <>tiefer (kälter)</>,
    legendWin: "richtig",
    inputPrefix: "§",
    inputPlaceholder: "z.B. 433",
    submit: "Raten",
    triesHint: (used) => `BGB · §1 bis §2385 · ${used}/7 Slots`,
    triesLocked: "Phase 2 entsperrt nach Phase 1",
    higher: "höher",
    lower: "tiefer",
    correct: "richtig!",
    asBgb: "BGB",
    winTitle: (attempts) => `§ 437 BGB — in ${attempts} ${attempts === 1 ? "Versuch" : "Versuchen"} ✅`,
    winSub: "Mängelrechte des Käufers · Schuldrecht BT",
    winExplainer: (<>§ 437 BGB regelt die <strong>Rechte des Käufers bei Mängeln</strong> — Nacherfüllung, Rücktritt, Minderung und Schadensersatz. Bei einem Motorschaden zwei Wochen nach Kauf liegt typischerweise ein Sachmangel im Sinne des § 434 BGB vor, der die Rechte aus § 437 BGB auslöst.</>),
    statSuffix: "haben es heute geschafft",
    copy: "Kopieren",
    copied: "✓ kopiert",
    ctaTitle: "Sieh diesen Fall in Aktion",
    ctaSub: "Öffne ihn in Jurafuchs — mit Foxxy, Hintergrund und Lösungsschritten.",
    ctaButton: "In Jurafuchs öffnen →",
    lostTitle: "Heute nicht — § war 437 BGB",
    lostSub: (n) => `${n} Versuche · morgen wieder probieren`,
    lostCtaTitle: "Diesen Fall ganz durcharbeiten?",
    lostCtaSub: "In Jurafuchs siehst du Schritt für Schritt, wie sich der Anspruch aufbaut.",
    lostCtaButton: "In Jurafuchs öffnen →",
    footerLink: "jurafuchs.de/jurdle",
    sharePost: "Versuche",
    laws: [
      { id: "BGB",  label: "BGB",  sub: "Zivilrecht" },
      { id: "StGB", label: "StGB", sub: "Strafrecht" },
      { id: "GG",   label: "GG",   sub: "Verfassung" },
    ],
  },
  en: {
    title: "Jurdle",
    dateLabel: "Wednesday · May 13, 2026",
    tagline: (<>A legal scenario. <strong>Guess the code and the §.</strong> A new Jurdle every day at midnight.</>),
    scenarioEyebrow: "Today's scenario",
    scenario: (<>Anna buys a used car. Two weeks later <em>the engine won't start</em>. She wants her money back.</>),
    phase1Title: "Which code?",
    phase1Hint: "Wrong picks count too",
    phase2Title: "Which §?",
    phase2HintActive: (rem) => `${rem} ${rem === 1 ? "try" : "tries"} left`,
    phase2HintLocked: "Pick the code first",
    feedbackWrong: "Not it — try again",
    feedbackOk: (law) => `Right! The code is ${law}`,
    legendTitle: "Hint",
    legendHot: <>higher (warmer)</>,
    legendCold: <>lower (colder)</>,
    legendWin: "exact",
    inputPrefix: "§",
    inputPlaceholder: "e.g. 433",
    submit: "Guess",
    triesHint: (used) => `BGB · §1 to §2385 · ${used}/7 slots`,
    triesLocked: "Phase 2 unlocks after Phase 1",
    higher: "higher",
    lower: "lower",
    correct: "spot on!",
    asBgb: "BGB",
    winTitle: (attempts) => `§ 437 BGB — in ${attempts} ${attempts === 1 ? "try" : "tries"} ✅`,
    winSub: "Buyer's remedies for defects · Civil Code",
    winExplainer: (<>§ 437 BGB sets out the <strong>buyer's remedies for defects</strong> — supplementary performance, rescission, reduction of price, and damages. An engine failure two weeks after purchase typically constitutes a defect under § 434 BGB, which triggers the rights under § 437 BGB.</>),
    statSuffix: "solved it today",
    copy: "Copy",
    copied: "✓ copied",
    ctaTitle: "See this case in action",
    ctaSub: "Open it in Jurafuchs — with Foxxy, background, and step-by-step reasoning.",
    ctaButton: "Open in Jurafuchs →",
    lostTitle: "Not today — § was 437 BGB",
    lostSub: (n) => `${n} tries · come back tomorrow`,
    lostCtaTitle: "Walk through this case?",
    lostCtaSub: "In Jurafuchs you'll see step-by-step how the claim is built up.",
    lostCtaButton: "Open in Jurafuchs →",
    footerLink: "jurafuchs.de/jurdle",
    sharePost: "tries",
    laws: [
      { id: "BGB",  label: "BGB",  sub: "Civil Code" },
      { id: "StGB", label: "StGB", sub: "Criminal Code" },
      { id: "GG",   label: "GG",   sub: "Constitution" },
    ],
  },
};

const T = STRINGS[LANG];

const PUZZLE = {
  edition: 31,
  answer: { law: "BGB", paragraph: 437 },
  pctToday: 61,
  maxAttempts: 7,
};

function arrowFor(guess, answer) {
  if (guess === answer) return "win";
  return guess < answer ? "up" : "down";
}

function shareText({ edition, lawAttempts, numberGuesses, won, totalUsed, max }) {
  const head = `${T.title} #${edition} ⚖️`;
  const lawSquares = lawAttempts.map(id => id === PUZZLE.answer.law ? "📗" : "🟥").join("");
  const numSquares = numberGuesses.map(g => g.outcome === "win" ? "✅" : g.outcome === "up" ? "🔥" : "🧊").join("");
  const empties = "⬜".repeat(Math.max(0, max - totalUsed));
  const tagLine = `${lawSquares}${numSquares ? " " : ""}${numSquares}${empties ? " " + empties : ""}`;
  const result = won ? `${totalUsed}/${max} ${T.sharePost}` : `X/${max} ${T.sharePost}`;
  return `${head}\n${tagLine}\n${result}\njurafuchs.de/jurdle`;
}

function Jurdle() {
  const [lawAttempts, setLawAttempts] = useState([]);
  const [numberGuesses, setNumberGuesses] = useState([]);
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);

  const lawCorrect = lawAttempts.includes(PUZZLE.answer.law);
  const phase2Active = lawCorrect;
  const totalUsed = lawAttempts.length + numberGuesses.length;
  const won = numberGuesses.some(g => g.outcome === "win");
  const lost = !won && totalUsed >= PUZZLE.maxAttempts;
  const gameOver = won || lost;
  const remaining = PUZZLE.maxAttempts - totalUsed;

  const inputRef = useRef(null);
  const outcomeRef = useRef(null);

  useEffect(() => {
    if (phase2Active && !gameOver) {
      const t = setTimeout(() => inputRef.current?.focus(), 220);
      return () => clearTimeout(t);
    }
  }, [phase2Active, gameOver, numberGuesses.length]);

  useEffect(() => {
    if (!gameOver || !outcomeRef.current) return;
    const t = setTimeout(() => {
      const el = outcomeRef.current;
      if (!el) return;
      let p = el.parentElement;
      while (p && p !== document.documentElement) {
        const cs = getComputedStyle(p);
        if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && p.scrollHeight > p.clientHeight) {
          const offset = el.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop - 16;
          p.scrollTo({ top: offset, behavior: "smooth" });
          return;
        }
        p = p.parentElement;
      }
      const y = el.getBoundingClientRect().top + window.scrollY - 24;
      window.scrollTo({ top: y, behavior: "smooth" });
    }, 140);
    return () => clearTimeout(t);
  }, [gameOver]);

  const pickLaw = (id) => {
    if (gameOver || lawCorrect) return;
    if (lawAttempts.includes(id)) return;
    if (totalUsed >= PUZZLE.maxAttempts) return;
    const correct = id === PUZZLE.answer.law;
    setLawAttempts(prev => [...prev, id]);
    setLastEvent({ type: correct ? "law-correct" : "law-wrong", id });
  };

  const submitGuess = (e) => {
    e?.preventDefault();
    if (!phase2Active || gameOver) return;
    const num = parseInt(input, 10);
    if (!Number.isFinite(num) || num < 1 || num > 2385) {
      setShake(true); setTimeout(() => setShake(false), 350); return;
    }
    if (numberGuesses.some(g => g.value === num)) {
      setShake(true); setTimeout(() => setShake(false), 350); return;
    }
    if (totalUsed >= PUZZLE.maxAttempts) return;
    const outcome = arrowFor(num, PUZZLE.answer.paragraph);
    setNumberGuesses(prev => [...prev, { value: num, outcome }]);
    setLastEvent({ type: "num", outcome });
    setInput("");
  };

  const share = shareText({
    edition: PUZZLE.edition,
    lawAttempts, numberGuesses,
    won, totalUsed, max: PUZZLE.maxAttempts,
  });

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopied(true); setTimeout(() => setCopied(false), 1600);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = share; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {}
      document.body.removeChild(ta);
    }
  };

  return (
    <div className="page">
      <TopNav />

      <div className="layout">
        <aside className="intro-col">
          <div className="hero">
            <h1 className="edition">{T.title} <span className="num">#{PUZZLE.edition}</span></h1>
            <div className="date">{T.dateLabel}</div>
            <p className="tagline">{T.tagline}</p>
          </div>

          <div className="card sach">
            <div className="sach-eyebrow">
              <span className="dot"></span>
              <span className="card-eyebrow">{T.scenarioEyebrow}</span>
            </div>
            <p>{T.scenario}</p>
          </div>
        </aside>

        <main className="game-col">
          <Phase1
            lawAttempts={lawAttempts}
            lawCorrect={lawCorrect}
            gameOver={gameOver}
            lastEvent={lastEvent}
            onPick={pickLaw}
          />

          <Phase2
            active={phase2Active}
            gameOver={gameOver}
            won={won}
            guesses={numberGuesses}
            input={input}
            setInput={setInput}
            submitGuess={submitGuess}
            inputRef={inputRef}
            shake={shake}
            lawAttempts={lawAttempts}
            totalUsed={totalUsed}
            remaining={remaining}
          />

          {won && (
            <div ref={outcomeRef}>
              <WinPanel
                attempts={totalUsed}
                share={share}
                onCopy={onCopy}
                copied={copied}
              />
            </div>
          )}
          {lost && (
            <div ref={outcomeRef}>
              <LostPanel attempts={totalUsed} />
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

function TopNav() {
  return (
    <div className="topnav">
      <div className="brand-mark">
        <img src="assets/logo-brand.png" alt="Jurafuchs" />
        <span className="brand-divider"></span>
        <span className="brand-game">JURDLE</span>
      </div>
      <div className="topnav-end">
        <a href="https://jurafuchs.de" target="_blank" rel="noopener" className="topnav-cta">
          {LANG === "de" ? "Jurafuchs öffnen" : "Open Jurafuchs"}
        </a>
      </div>
    </div>
  );
}

function Phase1({ lawAttempts, lawCorrect, gameOver, lastEvent, onPick }) {
  const correctId = PUZZLE.answer.law;
  const stepClass = lawCorrect ? "done" : "";
  const mistakes = lawAttempts.filter(id => id !== correctId).length;
  return (
    <div className="phase">
      <div className="phase-head">
        <span className={`phase-step ${stepClass}`}>{lawCorrect ? "✓" : "1"}</span>
        <span className="phase-title">{T.phase1Title}</span>
        <span className="phase-hint">
          {lawCorrect
            ? (LANG === "de"
                ? `Erledigt · ${mistakes} ${mistakes === 1 ? "Fehlversuch" : "Fehlversuche"}`
                : `Done · ${mistakes} miss${mistakes === 1 ? "" : "es"}`)
            : T.phase1Hint}
        </span>
      </div>

      <div className="laws">
        {T.laws.map(l => {
          const wasPicked = lawAttempts.includes(l.id);
          const isCorrectGuess = l.id === correctId;
          const isLast = lastEvent && lastEvent.id === l.id && lastEvent.type !== "num";
          let cls = "law";
          if (wasPicked && isCorrectGuess) cls += isLast ? " picked correct" : " reveal-correct";
          else if (wasPicked && !isCorrectGuess) cls += isLast ? " picked wrong" : " was-wrong";
          if (lawCorrect && !wasPicked) cls += " faded locked";
          if (gameOver) cls += " locked";

          return (
            <button
              key={l.id}
              className={cls}
              onClick={() => onPick(l.id)}
              disabled={wasPicked || lawCorrect || gameOver}
              aria-label={`${l.label} – ${l.sub}`}
            >
              <span className="mistake-x">✗</span>
              {l.label}
              <span className="law-sub">{l.sub}</span>
            </button>
          );
        })}
      </div>

      {lastEvent && lastEvent.type === "law-wrong" && !lawCorrect && !gameOver && (
        <div className="feedback bad">✗ {T.feedbackWrong}</div>
      )}
      {lawCorrect && lastEvent && lastEvent.type === "law-correct" && (
        <div className="feedback ok">✓ {T.feedbackOk(correctId)}</div>
      )}
    </div>
  );
}

function Phase2({ active, gameOver, won, guesses, input, setInput, submitGuess, inputRef, shake, lawAttempts, totalUsed, remaining }) {
  const stepClass = !active ? "locked" : (won ? "done" : "");
  return (
    <div className="phase">
      <div className="phase-head">
        <span className={`phase-step ${stepClass}`}>{won ? "✓" : "2"}</span>
        <span className="phase-title">{T.phase2Title}</span>
        <span className="phase-hint">
          {active && !gameOver
            ? T.phase2HintActive(remaining)
            : !active
              ? T.phase2HintLocked
              : ""}
        </span>
      </div>

      <form
        onSubmit={submitGuess}
        className="guess-area"
        style={{
          opacity: active && !gameOver ? 1 : (gameOver ? 0.65 : 0.45),
          pointerEvents: active && !gameOver ? "auto" : "none",
          transition: "opacity .25s",
        }}
      >
        <div className="guess-input-row" style={{ animation: shake ? "shake .35s" : "none" }}>
          <span className="guess-prefix">{T.inputPrefix}</span>
          <input
            ref={inputRef}
            className={"guess-input" + (active && !gameOver ? "" : " locked")}
            type="number"
            inputMode="numeric"
            min="1" max="2385"
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))}
            placeholder={T.inputPlaceholder}
            aria-label="Paragraph"
          />
          <button className="submit-btn" type="submit" disabled={!active || gameOver || !input}>
            {T.submit}
          </button>
        </div>

        <div className="counter-row">
          <div className="tries-dots">
            {Array.from({ length: PUZZLE.maxAttempts }).map((_, i) => {
              let cls = "dot";
              if (i < lawAttempts.length) {
                const lawId = lawAttempts[i];
                cls += lawId === PUZZLE.answer.law ? " law-ok" : " law-wrong";
              } else {
                const ng = guesses[i - lawAttempts.length];
                if (ng) cls += ng.outcome === "win" ? " win" : " num-wrong";
              }
              return <span key={i} className={cls} />;
            })}
          </div>
          <span className="counter-text">
            {active ? T.triesHint(totalUsed) : T.triesLocked}
          </span>
        </div>
      </form>

      <div className="legend">
        <span className="legend-title">{T.legendTitle}</span>
        <span className="legend-item">
          <span className="legend-glyph hot">🔥</span>
          <span><strong>{T.legendHot}</strong></span>
        </span>
        <span className="legend-item">
          <span className="legend-glyph cold">🧊</span>
          <span><strong>{T.legendCold}</strong></span>
        </span>
        <span className="legend-item">
          <span className="legend-glyph win">✅</span>
          <span><strong>{T.legendWin}</strong></span>
        </span>
      </div>

      {guesses.length > 0 && (
        <div className="guesses">
          {guesses.map((g, i) => (
            <GuessRow key={i} idx={i + 1} g={g} />
          ))}
        </div>
      )}
    </div>
  );
}

function GuessRow({ idx, g }) {
  const glyph = g.outcome === "up" ? "🔥" : g.outcome === "down" ? "🧊" : "✅";
  const label = g.outcome === "win" ? T.correct : g.outcome === "up" ? T.higher : T.lower;
  return (
    <div className={`grow ${g.outcome}`}>
      <span className="idx">{idx}</span>
      <div>
        <div className="num">§ {g.value}</div>
        <div className="delta">{label}</div>
      </div>
      <span style={{ font: "500 12px/1 var(--font-sans)", color: "var(--fg-4)" }}>{T.asBgb}</span>
      <span className="arrow">{glyph}</span>
    </div>
  );
}

function WinPanel({ attempts, share, onCopy, copied }) {
  return (
    <div className="win-panel">
      <div className="win-head">
        <div className="badge">§</div>
        <div>
          <h2>{T.winTitle(attempts)}</h2>
          <div className="sub">{T.winSub}</div>
        </div>
      </div>
      <div className="win-body">
        <p className="explainer">{T.winExplainer}</p>

        <div className="stat-row">
          <span className="pct">{PUZZLE.pctToday}%</span>
          <div className="pct-bar"><div style={{ width: `${PUZZLE.pctToday}%` }} /></div>
          <span className="pct-label">{T.statSuffix}</span>
        </div>

        <div className="share-card">
          <pre>{share}</pre>
          <button className={"copy-btn" + (copied ? " copied" : "")} onClick={onCopy}>
            {copied ? T.copied : T.copy}
          </button>
        </div>

        <div className="cta">
          <div>
            <div className="cta-title">{T.ctaTitle}</div>
            <div className="cta-sub">{T.ctaSub}</div>
          </div>
          <a href="https://jurafuchs.de" target="_blank" rel="noopener" className="cta-btn">
            {T.ctaButton}
          </a>
        </div>
      </div>
    </div>
  );
}

function LostPanel({ attempts }) {
  return (
    <div className="win-panel">
      <div className="win-head" style={{ background: "var(--jf-grey-900)" }}>
        <div className="badge" style={{ background: "rgba(255,255,255,0.14)" }}>§</div>
        <div>
          <h2 style={{ color: "#fff" }}>{T.lostTitle}</h2>
          <div className="sub">{T.lostSub(attempts)}</div>
        </div>
      </div>
      <div className="win-body">
        <p className="explainer">{T.winExplainer}</p>
        <div className="cta">
          <div>
            <div className="cta-title">{T.lostCtaTitle}</div>
            <div className="cta-sub">{T.lostCtaSub}</div>
          </div>
          <a href="https://jurafuchs.de" target="_blank" rel="noopener" className="cta-btn">
            {T.lostCtaButton}
          </a>
        </div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <div className="foot">
      <span>Jurafuchs · <a href="https://jurafuchs.de/jurdle">{T.footerLink}</a></span>
      <span className="foot-meta">© 2026 Jurafuchs</span>
    </div>
  );
}

const styleEl = document.createElement("style");
styleEl.textContent = `@keyframes shake { 0%,100%{transform:translateX(0);} 20%{transform:translateX(-6px);} 40%{transform:translateX(6px);} 60%{transform:translateX(-4px);} 80%{transform:translateX(4px);} }`;
document.head.appendChild(styleEl);

ReactDOM.createRoot(document.getElementById("root")).render(<Jurdle />);
