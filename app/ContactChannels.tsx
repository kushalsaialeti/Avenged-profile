import { ArrowRight, ArrowUpRight, Check, Mail, X } from "lucide-react";
import { safeLink, type Row } from "@/lib/portfolio";
import { SiteLink } from "./SiteLink";

const channels = {
  whatsapp: "WhatsApp",
  linkedin: "LinkedIn",
  x: "X.com",
  booking: "Google Meet",
};
type Channel = keyof typeof channels;
export type Reply = Channel | "";

function ChannelIcon({ channel }: { channel: Channel }) {
  return (
    <svg
      className="channelIcon"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
    >
      {channel === "whatsapp" && (
        <>
          <path fill="#25d366" d="M2 22.3 3.4 17A10.5 10.5 0 1 1 7 21z" />
          <path
            fill="#fff"
            d="M8.6 6.4c.4 0 .6.2.8.6l1 2.4c.1.3 0 .5-.2.8l-.9 1.1a8.6 8.6 0 0 0 3.8 3.3c.4.2.6.2.8-.1l1.1-1.4c.2-.2.4-.3.8-.1l2.3 1.1c.3.2.4.3.3.8-.2 1.7-1.8 2.5-3.2 2.5-3.2 0-9-4.7-9-8.3 0-1.2.8-2.7 1.8-2.7z"
          />
        </>
      )}
      {channel === "linkedin" && (
        <>
          <rect width="21" height="21" x="1.5" y="1.5" rx="3" fill="#0a77ce" />
          <circle cx="6.8" cy="7" r="1.65" fill="#fff" />
          <path
            fill="#fff"
            d="M5.4 10h2.8v8.5H5.4zm4.6 0h2.7v1.2c1.2-2.3 6.1-2.2 6.1 2v5.3H16v-4.7c0-2.5-3.2-2.4-3.2.1v4.6H10z"
          />
        </>
      )}
      {channel === "x" && (
        <path
          fillRule="evenodd"
          d="M2 2h6.4l5.1 7 6.1-7H22l-7.4 8.5L23 22h-6.4l-5.5-7.6L4.5 22H2l8-9.2zm3.4 1.8 12.1 16.4h2.1L7.5 3.8z"
        />
      )}
      {channel === "booking" && (
        <>
          <path fill="#4285f4" d="M1 8h4v8H1z" />
          <path fill="#fbbc04" d="m1 8 4-4h9v4z" />
          <path fill="#ea4335" d="M14 4h2q2 0 2 2v2l-4 4z" />
          <path
            fill="#34a853"
            d="M5 16h9v-4l4 4v2q0 2-2 2H5zM18 8l5-4v16l-5-4z"
          />
          <path fill="#188038" d="m14 12 4-4v8z" />
          <path fill="#1967d2" d="M1 16h4v4H3q-2 0-2-2z" />
        </>
      )}
    </svg>
  );
}

export function ContactChannels({
  s,
  reply,
  onSelect,
}: {
  s: Row;
  reply: Reply;
  onSelect?: (channel: Reply) => void;
}) {
  const available = (Object.keys(channels) as Channel[]).filter(
    (key) => s["show" + key[0].toUpperCase() + key.slice(1)] !== "no",
  );
  const direct = available.filter((key) => safeLink(s[key]));
  const requests = available.filter((key) => !safeLink(s[key]));

  function channel(key: Channel) {
    const name = s[key + "Name"] || channels[key];
    const action = s[key + "Action"];
    const request = s[key + "Request"];
    const href = safeLink(s[key]);
    const selected = reply === key;
    const content = (
      <>
        <ChannelIcon channel={key} />
        <span>
          {name}
          <small>{href ? action : request}</small>
        </span>
        {href ? (
          <ArrowUpRight size={16} />
        ) : selected ? (
          <Check size={16} />
        ) : (
          <ArrowRight size={16} />
        )}
      </>
    );
    return href ? (
      <SiteLink
        className="channel"
        key={key}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {content}
      </SiteLink>
    ) : (
      onSelect && (
        <button
          type="button"
          className="channel"
          key={key}
          aria-pressed={selected}
          aria-controls="contactForm"
          onClick={() => onSelect(selected ? "" : key)}
        >
          {content}
        </button>
      )
    );
  }
  return (
    <div className="contactChannels">
      {(direct.length > 0 || s.email) && (
        <div className="channelGroup" role="group" aria-label={s.directLabel}>
          <div className="channelHeading">{s.directLabel}</div>
          {direct.map(channel)}
          {s.email && (
            <SiteLink href={"mailto:" + s.email} className="under wide">
              <Mail size={17} />
              {s.email}
            </SiteLink>
          )}
        </div>
      )}
      {onSelect && requests.length > 0 && (
        <div className="channelGroup" role="group" aria-label={s.replyLabel}>
          <div className="channelHeading">{s.replyLabel}</div>
          {requests.map(channel)}
        </div>
      )}
    </div>
  );
}

// Include requests in the existing brief so both the inbox and email receive them.
export function replyBrief(reply: Channel, value: string) {
  if (reply !== "booking")
    return `Reply via ${channels[reply]} · ${value.trim()}`;
  const date = new Date(value);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return `Google Meet request · ${value.replace("T", " ")} (${zone}) · ${date.toUTCString()}`;
}

export function ReplyField({
  s,
  reply,
  clear,
}: {
  s: Row;
  reply: Channel;
  clear: () => void;
}) {
  const meeting = reply === "booking";
  const phone = reply === "whatsapp";
  return (
    <div className="wide replyField">
      <label>
        <span>
          {meeting
            ? s.meetingLabel
            : phone
              ? s.phoneLabel
              : "Your " + s[reply + "Name"] + " profile or handle"}
        </span>
        <input
          autoFocus
          required
          name="replyTo"
          type={meeting ? "datetime-local" : phone ? "tel" : "text"}
          autoComplete={phone ? "tel" : "off"}
          placeholder={
            meeting ? undefined : phone ? "+1 555 123 4567" : "@username"
          }
          maxLength={200}
        />
      </label>
      <button
        type="button"
        onClick={clear}
        aria-label="Remove contact preference"
      >
        <X size={17} />
      </button>
      {meeting && (
        <small>
          Your time zone is{" "}
          {Intl.DateTimeFormat()
            .resolvedOptions()
            .timeZone.replaceAll("_", " ")}
          . {s.meetingHint}
        </small>
      )}
    </div>
  );
}
