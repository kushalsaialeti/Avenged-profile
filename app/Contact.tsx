"use client";
import { SiteLink } from "./SiteLink";
import { useState } from "react";
import { Check, Mail, CalendarDays, MessageCircle } from "lucide-react";
import {
  commas,
  lines,
  safeLink,
  type Content,
  type Row,
} from "@/lib/portfolio";
import { request, track } from "@/lib/request";

export function Direct({ s }: { s: Row }) {
  return (
    <div className="buttons direct">
      {safeLink(s.booking) && (
        <SiteLink
          className="btn outline"
          href={s.booking}
          target="_blank"
          rel="noopener noreferrer"
        >
          <CalendarDays size={17} />
          Book a call
        </SiteLink>
      )}
      {safeLink(s.whatsapp) && (
        <SiteLink className="btn outline" href={s.whatsapp}>
          <MessageCircle size={17} />
          WhatsApp
        </SiteLink>
      )}
      {s.email && (
        <SiteLink href={"mailto:" + s.email} className="under">
          <Mail size={17} />
          {s.email}
        </SiteLink>
      )}
    </div>
  );
}
export default function Contact({
  data,
  connected,
  standalone = false,
  initial = "",
}: {
  data: Content;
  connected: boolean;
  standalone?: boolean;
  initial?: string;
}) {
  const { settings: s, lists: l } = data;
  const [step, setStep] = useState(standalone ? 4 : 0);
  const [person, remember] = useState({ name: "", email: "", message: "" });
  const [answers, set] = useState<string[][]>([[], [], [], []]);
  const [topic, choose] = useState(initial || "Project enquiry");
  const [budget, price] = useState("");
  const [status, report] = useState("");
  const [busy, loading] = useState(false);
  const [done, finish] = useState(false);
  const questions = [
    s.questionOne,
    s.questionTwo,
    s.questionThree,
    s.questionFour,
  ];
  const opts = [
    commas(s.projectTypes),
    commas(s.features),
    commas(s.deadlines),
    lines(s.budgets),
  ];
  const brief = answers
    .map((answer, i) =>
      answer.length ? questions[i] + " " + answer.join(", ") : "",
    )
    .filter(Boolean)
    .join("\n");
  const options = Array.from(
    new Set(
      [
        "Project enquiry",
        ...l.services.map((r) => r.title),
        "Hiring",
        "Collaboration",
        "Other",
        initial,
      ].filter(Boolean),
    ),
  );
  function next() {
    if (step === 3) {
      const type = answers[0][0],
        extra = answers[1].length > 2;
      const custom = l.services.find((r) =>
        commas(r.matchTypes).some(
          (t) => t.toLowerCase() === type?.toLowerCase(),
        ),
      );
      const rec =
        custom ||
        l.services.find(
          (r) =>
            r.title ===
            (type === "AI agent" || type === "AI tool"
              ? "Agentic AI infrastructure"
              : extra || type !== "Web app"
                ? "Custom systems"
                : "MVP sprint"),
        );
      choose(rec?.title || "Project enquiry");
      price(answers[3][0] || "");
      track("quiz");
    }
    setStep(step + 1);
  }
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    loading(true);
    report("");
    try {
      await request("contact", { ...fields, budget, topic, brief });
      track("brief");
      finish(true);
    } catch (err) {
      report((err as Error).message);
    } finally {
      loading(false);
    }
  }
  const chosen = l.services.find((r) => r.title === topic);
  return (
    <div id="brief" className={"brief " + (standalone ? "standalone" : "")}>
      <aside>
        <span className="eyebrow">
          {standalone
            ? "Contact"
            : !connected
              ? "Get in touch"
              : step < 4
                ? "Project planner · 4 questions"
                : "Project brief"}
        </span>
        {standalone ? (
          <h1 className="arrive">{s.contactTitle}</h1>
        ) : (
          <h2>
            {!connected
              ? "Talk through your project."
              : step < 4
                ? s.plannerTitle
                : "Your project brief."}
          </h2>
        )}
        <p>{s.contactText}</p>
        {s.reply && <div className="smalltime">{s.reply}</div>}
        <Direct s={s} />
      </aside>
      {!connected ? (
        <div className="success">
          <h2>Let’s connect.</h2>
          <p>{s.offlineText}</p>
          {safeLink(s.linkedin) && (
            <SiteLink className="btn" href={s.linkedin}>
              Message me on LinkedIn
            </SiteLink>
          )}
        </div>
      ) : done ? (
        <div className="success" role="status">
          <Check size={36} />
          <h2>{s.successTitle}</h2>
          <p>{s.successText}</p>
          <SiteLink className="under" href="/work">
            Explore my work
          </SiteLink>
        </div>
      ) : step < 4 ? (
        <div className="quiz" key={step}>
          <div className="eyebrow">{step + 1} / 4</div>
          <h3>{questions[step]}</h3>
          {step === 1 && <p>Select all that apply.</p>}
          <div className="options">
            {opts[step].map((o) => (
              <button
                key={o}
                aria-pressed={answers[step].includes(o)}
                onClick={() =>
                  set(
                    answers.map((a, i) =>
                      i !== step
                        ? a
                        : i === 1
                          ? a.includes(o)
                            ? a.filter((v) => v !== o)
                            : [...a, o]
                          : [o],
                    ),
                  )
                }
              >
                {o}
              </button>
            ))}
          </div>
          <div className="buttons">
            {step > 0 && (
              <button className="under" onClick={() => setStep(step - 1)}>
                Back
              </button>
            )}
            <button
              className="btn"
              disabled={!!opts[step].length && !answers[step].length}
              onClick={next}
            >
              {step === 3 ? "Review brief" : "Next question"}
            </button>
            <button className="under" onClick={() => setStep(4)}>
              Skip to message
            </button>
          </div>
        </div>
      ) : (
        <form
          method="post"
          action="/api/contact"
          onSubmit={send}
          className="leadForm"
        >
          {brief && (
            <div className="recap">
              <strong>Suggested starting point · {topic}</strong>
              <p>
                {chosen?.summary}{" "}
                {chosen?.inr ? "From ₹" + chosen.inr + "." : ""}
              </p>
              <p>{brief}</p>
              <button
                type="button"
                className="under"
                onClick={() => setStep(0)}
              >
                Edit answers
              </button>
            </div>
          )}
          <label>
            Your name
            <input
              required
              name="name"
              value={person.name}
              onChange={(e) => remember({ ...person, name: e.target.value })}
              autoComplete="name"
              maxLength={120}
              placeholder="Your full name"
            />
          </label>
          <label>
            Email address
            <input
              required
              type="email"
              name="email"
              value={person.email}
              onChange={(e) => remember({ ...person, email: e.target.value })}
              autoComplete="email"
              maxLength={254}
              placeholder="you@company.com"
            />
          </label>
          <label>
            What’s this about?
            <select value={topic} onChange={(e) => choose(e.target.value)}>
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            Budget (optional)
            <input
              value={budget}
              onChange={(e) => price(e.target.value)}
              maxLength={160}
              placeholder="Amount and currency"
            />
          </label>
          <label className="wide">
            Message
            <textarea
              required
              name="message"
              value={person.message}
              onChange={(e) => remember({ ...person, message: e.target.value })}
              minLength={5}
              maxLength={4000}
              rows={5}
              placeholder="What should the system do, and who will use it?"
            />
          </label>
          <input hidden name="website" autoComplete="off" tabIndex={-1} />
          {status && (
            <p className="wide" role="alert">
              {status}
            </p>
          )}
          <div className="wide buttons">
            <button className="btn" disabled={busy}>
              {busy ? "Sending…" : s.submitLabel}
            </button>
            {standalone &&
              s.showPlanner !== "no" &&
              s.showServices !== "no" && (
                <SiteLink className="under" href="/services#brief">
                  Help me scope it
                </SiteLink>
              )}
          </div>
        </form>
      )}
    </div>
  );
}
