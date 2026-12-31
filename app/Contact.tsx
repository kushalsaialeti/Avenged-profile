"use client";
import { SiteLink } from "./SiteLink";
import { useState } from "react";
import {
  Check,
  Mail,
  CalendarDays,
  MessageCircle,
  ArrowUpRight,
} from "lucide-react";
import {
  ContactChannels,
  ReplyField,
  replyBrief,
  type Reply,
} from "./ContactChannels";
import {
  commas,
  jobMode,
  lines,
  safeLink,
  type Content,
  type Row,
} from "@/lib/portfolio";
import { request, track } from "@/lib/request";

export function Direct({ s }: { s: Row }) {
  return (
    <div className="buttons direct">
      {s.showBooking !== "no" && safeLink(s.booking) && (
        <SiteLink
          className="btn outline"
          href={s.booking}
          target="_blank"
          rel="noopener noreferrer"
        >
          <CalendarDays size={17} />
          {s.bookingLink}
        </SiteLink>
      )}
      {s.showWhatsapp !== "no" && safeLink(s.whatsapp) && (
        <SiteLink className="btn outline" href={s.whatsapp}>
          <MessageCircle size={17} />
          {s.whatsappName}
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
  const showForm = s.showForm !== "no" && (connected || standalone);
  const [step, setStep] = useState(standalone ? 4 : 0);
  const [reply, setReply] = useState<Reply>("");
  const [person, remember] = useState({ name: "", email: "", message: "" });
  const [answers, set] = useState<string[][]>([[], [], [], []]);
  const job = jobMode(s);
  const preset =
    !job ||
    [s.defaultTopic, s.requestResume, ...commas(s.extraTopics)].includes(
      initial,
    )
      ? initial
      : "";
  const [topic, choose] = useState(preset || s.defaultTopic);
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
        s.defaultTopic,
        ...l.services.map((r) => r.title),
        ...commas(s.extraTopics),
        preset,
      ].filter(Boolean),
    ),
  );
  const chosen = l.services.find((r) => r.title === topic);
  const hiring = job && topic === s.defaultTopic;
  const project = !job && (topic === s.defaultTopic || !!chosen);
  const name = topic.trim().toLowerCase();
  const prompt = hiring
    ? "hiring"
    : topic === s.requestResume
      ? "resumeRequest"
      : name === "hiring" || name === "collaboration"
        ? name
        : "other";
  const showBudget = project && (!standalone || s.showBudget !== "no");
  const topicTitle =
    project || hiring
      ? s.contactTitle
      : prompt === "resumeRequest"
        ? s.requestResume
        : s[prompt + "Title"];
  const topicText = project || hiring ? s.contactText : s[prompt + "Text"];
  const messageHint = project ? s.messageHint : s[prompt + "Hint"];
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
      choose(rec?.title || s.defaultTopic);
      price(answers[3][0] || "");
      track("quiz");
    }
    setStep(step + 1);
  }
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const { replyTo, ...fields } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    const value = String(replyTo ?? "").trim();
    if (reply && !value) return report("Add your preferred contact details.");
    if (reply === "booking" && !(Date.parse(value) > Date.now()))
      return report("Choose a future time for your Google Meet.");
    const details = reply ? replyBrief(reply, value) : project ? brief : "";
    const enquiryBudget = showBudget ? budget : "";
    if (!connected) {
      const message = [
        person.name,
        person.email,
        topic,
        enquiryBudget,
        details,
        person.message,
      ]
        .filter(Boolean)
        .join("\n");
      try {
        await navigator.clipboard.writeText(message);
        report(
          "Message copied. Paste it into your preferred contact app to send it.",
        );
      } catch {
        report(
          "Clipboard unavailable. Please select and copy your message manually.",
        );
      }
      return;
    }
    loading(true);
    report("");
    try {
      await request("contact", {
        ...fields,
        budget: enquiryBudget,
        topic,
        brief: details,
      });
      track("brief");
      finish(true);
    } catch (err) {
      report((err as Error).message);
    } finally {
      loading(false);
    }
  }
  return (
    <div id="brief" className={"brief " + (standalone ? "standalone" : "")}>
      <aside>
        <span className="eyebrow">
          {standalone
            ? s.contactLabel
            : !connected
              ? s.offlineLabel
              : step < 4
                ? s.plannerLabel
                : s.briefLabel}
        </span>
        {standalone ? (
          <h1 className="arrive">
            {lines(topicTitle).map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </h1>
        ) : (
          <h2>
            {!connected
              ? s.offlineHeading
              : step < 4
                ? s.plannerTitle
                : s.briefTitle}
          </h2>
        )}
        <p>{standalone || step === 4 ? topicText : s.contactText}</p>
        {s.reply && <div className="smalltime">{s.reply}</div>}
        {standalone ? (
          <ContactChannels
            s={s}
            reply={reply}
            onSelect={
              showForm && !done
                ? (channel) => {
                    if (busy) return;
                    report("");
                    setReply(channel);
                  }
                : undefined
            }
          />
        ) : (
          <Direct s={s} />
        )}
      </aside>
      {!showForm ? (
        <div className="success">
          <h2>{s.offlineTitle}</h2>
          <p>{s.offlineText}</p>
          {!standalone && s.showLinkedin !== "no" && safeLink(s.linkedin) && (
            <SiteLink className="btn" href={s.linkedin}>
              {s.linkedinLink}
            </SiteLink>
          )}
        </div>
      ) : done ? (
        <div className="success" role="status">
          <Check size={36} />
          <h2>{s.successTitle}</h2>
          <p>
            {reply === "booking"
              ? s.meetingSuccess
              : reply
                ? s.replySuccess
                : s.successText}
          </p>
          <SiteLink className="under" href="/work">
            {s.exploreLink}
          </SiteLink>
        </div>
      ) : step < 4 ? (
        <div className="quiz" key={step}>
          <div className="eyebrow">{step + 1} / 4</div>
          <h3>{questions[step]}</h3>
          {step === 1 && <p>{s.selectHint}</p>}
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
                {s.backLabel}
              </button>
            )}
            <button
              className="btn"
              disabled={!!opts[step].length && !answers[step].length}
              onClick={next}
            >
              {step === 3 ? s.reviewLabel : s.nextQuestion}
            </button>
            <button className="under" onClick={() => setStep(4)}>
              {s.skipLabel}
            </button>
          </div>
        </div>
      ) : (
        <form
          id="contactForm"
          method="post"
          action="/api/contact"
          onSubmit={send}
          className="leadForm"
        >
          {standalone && (
            <div className="wide formHeading">
              <h2>{connected ? s.formTitle : s.draftTitle}</h2>
              {!connected && (
                <p>
                  Direct sending is offline. Copy your message and send it
                  {s.showLinkedin !== "no" && safeLink(s.linkedin)
                    ? " on LinkedIn."
                    : " using a contact link."}
                </p>
              )}
            </div>
          )}
          {reply && (
            <ReplyField
              s={s}
              key={reply}
              reply={reply}
              clear={() => {
                report("");
                setReply("");
              }}
            />
          )}
          {project && brief && (
            <div className="recap">
              <strong>
                {s.recapLabel} · {topic}
              </strong>
              <p>
                {chosen?.summary}{" "}
                {chosen?.inr ? s.pricePrefix + " ₹" + chosen.inr + "." : ""}
              </p>
              <p>{brief}</p>
              <button
                type="button"
                className="under"
                onClick={() => setStep(0)}
              >
                {s.editLabel}
              </button>
            </div>
          )}
          <label>
            {s.nameLabel}
            <input
              required
              name="name"
              value={person.name}
              onChange={(e) => remember({ ...person, name: e.target.value })}
              autoComplete="name"
              maxLength={120}
              placeholder={s.nameHint}
            />
          </label>
          <label>
            {s.emailLabel}
            <input
              required
              type="email"
              name="email"
              value={person.email}
              onChange={(e) => remember({ ...person, email: e.target.value })}
              autoComplete="email"
              maxLength={254}
              placeholder={s.emailHint}
            />
          </label>
          {(!standalone || s.showTopic !== "no") && (
            <label className={!showBudget ? "wide" : undefined}>
              {s.topicLabel}
              <select value={topic} onChange={(e) => choose(e.target.value)}>
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          )}
          {showBudget && (
            <label
              className={
                standalone && s.showTopic === "no" ? "wide" : undefined
              }
            >
              {s.budgetLabel}
              <input
                value={budget}
                onChange={(e) => price(e.target.value)}
                maxLength={160}
                placeholder={s.budgetHint}
              />
            </label>
          )}
          <label className="wide">
            {s.messageLabel}
            <textarea
              required
              name="message"
              value={person.message}
              onChange={(e) => remember({ ...person, message: e.target.value })}
              minLength={5}
              maxLength={4000}
              rows={5}
              placeholder={messageHint}
            />
          </label>
          <input hidden name="website" autoComplete="off" tabIndex={-1} />
          {status && (
            <p className="wide" role={connected ? "alert" : "status"}>
              {status}
            </p>
          )}
          <div className="wide buttons">
            <button className="btn" disabled={busy}>
              {!connected
                ? s.copyLabel
                : busy
                  ? "Sending…"
                  : reply === "booking"
                    ? s.meetingSubmit
                    : s.submitLabel}
              {standalone && connected && <ArrowUpRight size={17} />}
            </button>
            {standalone &&
              project &&
              connected &&
              s.showPlanner !== "no" &&
              s.showServices !== "no" && (
                <SiteLink className="under" href="/services#brief">
                  {s.plannerLink}
                </SiteLink>
              )}
            {!connected && s.showLinkedin !== "no" && safeLink(s.linkedin) && (
              <SiteLink
                href={s.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="under"
              >
                {s.linkedinLink}
              </SiteLink>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
