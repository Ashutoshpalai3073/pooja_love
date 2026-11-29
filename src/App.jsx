import { useMemo, useState } from "react";
import "./App.css";

// ✏️ Customize these
const NAME = "Pooja";
const FROM = "Ashutosh";
// Your WhatsApp number with country code, digits only (e.g. "919876543210").
// When filled in, Pooja gets a button to send you her answer. Leave empty to hide it.
const WHATSAPP_NUMBER = "";
const FORM_ACCESS_KEY = "a4c937e0-3cea-4869-9978-0782fd4f0bc6";

const NO_TEXTS = [
  "No",
  "Are you sure?",
  "Really sure? 🥺",
  "Think again!",
  "Last chance!",
  `${NAME}, please? 💕`,
  "You're breaking my heart 💔",
  "I'll buy you ice cream 🍦",
  "Okay, this button is tired now 😮‍💨",
];
const NO_ATTEMPTS_BEFORE_DISAPPEARING = NO_TEXTS.length;

// The message she sees after saying Yes (each line fades in one by one)
const LOVE_LINES = [
  "I always knew you liked me 😌",
  "Now it's just you, me,",
  "and this beautiful world.",
  "Your happiness is my responsibility —",
  "that is it. 💖",
];

const ACTIVITIES = ["Coffee ☕", "Dinner 🍝", "Movie 🎬", "Long walk 🌅", "Street food 🌮", "Surprise me 🎁"];

export default function App() {
  const [noCount, setNoCount] = useState(0);
  const [noPos, setNoPos] = useState(null);
  const [stage, setStage] = useState("ask"); // ask | yes | plan | done
  const [day, setDay] = useState("");
  const [activity, setActivity] = useState(ACTIVITIES[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const hearts = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 6,
        size: 14 + Math.random() * 22,
      })),
    []
  );

  // Hearts that burst out from the centre when she says Yes
  const burst = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const dist = 140 + Math.random() * 160;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          emoji: ["💖", "💕", "✨", "🌸"][i % 4],
          delay: Math.random() * 0.2,
        };
      }),
    []
  );

  // Move the "No" button somewhere random on screen
  const dodge = () => {
    setNoCount((c) => c + 1);
    const pad = 20, w = 220, h = 60;
    setNoPos({
      left: pad + Math.random() * Math.max(window.innerWidth - w - pad * 2, 0),
      top: pad + Math.random() * Math.max(window.innerHeight - h - pad * 2, 0),
    });
  };

  const yesScale = Math.min(1 + noCount * 0.15, 2.2);
  const today = new Date().toLocaleDateString("en-CA");
  const prettyDate = day
    ? new Date(day + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })
    : "";
  const submitPlan = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: FORM_ACCESS_KEY,
          subject: `${NAME} picked a date!`,
          from_name: NAME,
          message: `Date: ${prettyDate} (${day})\nActivity: ${activity}`,
        }),
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The date could not be sent. Please try again.");
      }

      setStage("done");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "The date could not be sent. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Yes! 💖 Let's go for ${activity} on ${prettyDate}.`
  )}`;
  const lineDelay = 0.9; // seconds between each love line

  return (
    <div className={`page ${stage !== "ask" ? "page-yes" : ""}`}>
      <div className="hearts" aria-hidden="true">
        {hearts.map((h) => (
          <span
            key={h.id}
            style={{ left: `${h.left}%`, animationDelay: `${h.delay}s`, animationDuration: `${h.duration}s`, fontSize: `${h.size}px` }}
          >
            💗
          </span>
        ))}
      </div>

      {stage === "yes" && (
        <div className="burst" aria-hidden="true">
          {burst.map((b) => (
            <span key={b.id} style={{ "--x": `${b.x}px`, "--y": `${b.y}px`, animationDelay: `${b.delay}s` }}>
              {b.emoji}
            </span>
          ))}
        </div>
      )}

      <main className={`card ${stage !== "ask" ? "card-elegant" : ""}`} key={stage}>
        {stage === "ask" && (
          <>
            <div className="emoji">🌹</div>
            <h1>Hey {NAME},</h1>
            <h2>will you accept my proposal?</h2>
            <p className="sub">— {FROM}</p>
            <div className="buttons">
              <button className="btn yes" style={{ fontSize: `${1.1 * yesScale}rem` }} onClick={() => setStage("yes")}>
                Yes 💖
              </button>
              {noCount < NO_ATTEMPTS_BEFORE_DISAPPEARING && (
                <button
                  className="btn no"
                  style={noPos ? { position: "fixed", left: noPos.left, top: noPos.top } : undefined}
                  onPointerEnter={dodge}
                  onClick={(event) => {
                    if (event.detail === 0) dodge();
                  }}
                >
                  {NO_TEXTS[Math.min(noCount, NO_TEXTS.length - 1)]}
                </button>
              )}
            </div>
          </>
        )}

        {stage === "yes" && (
          <>
            <div className="ring">
              <span className="pulse-heart">💖</span>
            </div>
            <h1 className="shine">She said yes!</h1>
            <div className="divider"><span>✦</span></div>

            <div className="letter">
              <p className="letter-to" style={{ animationDelay: "0.3s" }}>Dear {NAME},</p>
              {LOVE_LINES.map((line, i) => (
                <p key={i} className="love-line" style={{ animationDelay: `${0.9 + i * lineDelay}s` }}>
                  {line}
                </p>
              ))}
              <p className="signature" style={{ animationDelay: `${0.9 + LOVE_LINES.length * lineDelay}s` }}>
                — yours, {FROM}
              </p>
            </div>

            <button
              className="btn yes fade-in"
              style={{ animationDelay: `${1.4 + LOVE_LINES.length * lineDelay}s` }}
              onClick={() => setStage("plan")}
            >
              Let's plan our first date →
            </button>
          </>
        )}

        {stage === "plan" && (
          <>
            <div className="emoji bounce">🥰</div>
            <h1>Our first date</h1>
            <p className="sub">Pick anything, {NAME}. I'll take care of the rest ✨</p>
            <form className="plan" onSubmit={submitPlan}>
              <label>
                Pick a day
                <input type="date" min={today} value={day} onChange={(e) => setDay(e.target.value)} required />
              </label>
              <label>
                What shall we do?
                <select value={activity} onChange={(e) => setActivity(e.target.value)}>
                  {ACTIVITIES.map((a) => <option key={a}>{a}</option>)}
                </select>
              </label>
              <button className="btn yes" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Sending..." : "It's a date! 💌"}
              </button>
              {submitError && <p role="alert">{submitError}</p>}
            </form>
          </>
        )}

        {stage === "done" && (
          <>
            <div className="emoji bounce">💖</div>
            <h1>It's a date!</h1>
            <div className="ticket">
              <span className="ticket-label">You & Me</span>
              <strong>{activity}</strong>
              <span>{prettyDate}</span>
            </div>
            <p className="promise">
              You, me, and this beautiful world —<br />your happiness is my responsibility.
            </p>
            {WHATSAPP_NUMBER && (
              <a className="btn yes" href={waLink} target="_blank" rel="noreferrer">Tell {FROM} on WhatsApp 📲</a>
            )}
            <button className="link" onClick={() => setStage("plan")}>Change plans</button>
          </>
        )}
      </main>
    </div>
  );
}