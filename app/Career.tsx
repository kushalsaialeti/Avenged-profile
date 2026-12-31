"use client";

import {
  ArrowDown,
  ArrowUpRight,
  GraduationCap,
  FileText,
  MapPin,
} from "lucide-react";
import {
  commas,
  enabled,
  safeLink,
  type Content,
  type Row,
} from "@/lib/portfolio";
import { SiteLink } from "./SiteLink";
import { PortraitImage } from "./Portrait";
import WorkHours from "./WorkHours";
import { glyph } from "./SkillStack";
import { Technologies } from "./Tech";
import "./career.css";

function Profiles({ s }: { s: Row }) {
  return (
    <>
      {safeLink(s.github) && (
        <SiteLink
          className="careerProfile"
          href={s.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub <ArrowUpRight size={15} />
        </SiteLink>
      )}
      {s.showLinkedin !== "no" && safeLink(s.linkedin) && (
        <SiteLink
          className="careerProfile"
          href={s.linkedin}
          target="_blank"
          rel="noopener noreferrer"
        >
          {s.linkedinName} <ArrowUpRight size={15} />
        </SiteLink>
      )}
    </>
  );
}

export function CareerHero({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  const deck = s.jobDeck === "yes" && s.showPortrait !== "no";
  const globe = s.showGlobe === "yes" && l.zones.length > 0;
  const featured = l.projects.filter((p) => p.featured === "yes");
  return (
    <section className="wrap careerHero" id="hero" data-intro={s.jobEntrance}>
      <div className="careerIntro">
        {s.showBadge !== "no" && (
          <div className="careerAvailability" data-open={s.available === "yes"}>
            <i />
            {s.available === "yes" ? s.availability : s.unavailable}
          </div>
        )}
        <h1>
          {s.name}
          <span aria-hidden="true">.</span>
        </h1>
        <p className="careerRole">{s.role}</p>
        <p className="careerLead">{s.jobIntro}</p>
        <div className="careerEducation">
          <GraduationCap size={19} aria-hidden="true" />
          <span>{s.jobDegree}</span>
          {s.jobClass && <span>{s.jobClass}</span>}
        </div>
        <div className="careerActions">
          {enabled(s, "/resume") && (
            <SiteLink className="btn" href="/resume">
              <FileText size={17} />
              {s.viewResume}
            </SiteLink>
          )}
          {l.projects.length > 0 && (
            <SiteLink
              className={enabled(s, "/resume") ? "btn outline" : "btn"}
              href="#work"
            >
              {s.jobProjectsButton} <ArrowDown size={17} />
            </SiteLink>
          )}
          <div className="careerProfiles">
            <Profiles s={s} />
          </div>
        </div>
      </div>
      {!deck && s.showPortrait !== "no" && (
        <div className="careerPhoto">
          <div className="portraitOrbit" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="portraitDisc">
            <PortraitImage s={s} />
          </div>
          {s.location && (
            <div className="careerPlace">
              <MapPin size={15} />
              {s.location}
            </div>
          )}
        </div>
      )}
      {(deck || globe) && (
        <WorkHours
          s={deck ? s : { ...s, showPortrait: "no" }}
          projects={
            s.showCardProjects === "no"
              ? []
              : featured.length
                ? featured
                : l.projects.slice(0, 2)
          }
          zones={l.zones}
        />
      )}
    </section>
  );
}

// Resolve evidence against the visible projects so a hidden project never
// leaves a broken case-study link in the job layout.
function Evidence({ row, data }: { row: Row; data: Content }) {
  const link = safeLink(row.link);
  if (!link || !enabled(data.settings, link)) return null;
  const project = data.lists.projects.find((r) => "/work/" + r.slug === link);
  if (!project && link.startsWith("/work/")) return null;
  return (
    <SiteLink href={link} className="careerEvidence">
      {project?.title || data.settings.skillLink} <ArrowUpRight size={14} />
    </SiteLink>
  );
}

export function AdditionalTools({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  const known = new Set(
    l.skills.flatMap((r) => commas(r.stack)).map((t) => t.toLowerCase()),
  );
  const extra = [
    ...l.projects.flatMap((r) => commas(r.stack)),
    ...commas(s.jobExtraStack),
  ].filter((t) => {
    const key = t.toLowerCase();
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
  return extra.length ? (
    <div className="otherTools">
      <h3>{s.jobOtherTools}</h3>
      <Technologies stack={extra.join(",")} />
    </div>
  ) : null;
}

export function Capabilities({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  return (
    <section
      className="careerSection wrap"
      id="skills"
      aria-labelledby="skills-heading"
    >
      <h2 id="skills-heading">{s.jobSkillsTitle}</h2>
      <div className="capabilities">
        {l.skills.map((skill, i) => {
          const Icon = glyph(skill, i);
          return (
            <article key={skill.id} className="capability">
              <div className="capabilityTitle">
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                <h3>{skill.title}</h3>
                <Evidence row={skill} data={data} />
              </div>
              {skill.summary && <p>{skill.summary}</p>}
              <Technologies stack={skill.stack} />
            </article>
          );
        })}
      </div>
      <AdditionalTools data={data} />
    </section>
  );
}

export function Journey({ data }: { data: Content }) {
  const { settings: s, lists: l } = data;
  return (
    <section
      className="careerSection wrap"
      id="journey"
      aria-labelledby="journey-heading"
    >
      <h2 id="journey-heading">{s.jobJourneyTitle}</h2>
      <div className="journeyLayout">
        {l.learning.length > 0 && (
          <ol className="learningPath">
            {l.learning.map((item) => (
              <li key={item.id}>
                <span className="careerStage">{item.eyebrow}</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                <Evidence row={item} data={data} />
              </li>
            ))}
          </ol>
        )}
        {l.timeline.length > 0 && (
          <aside className="careerCampus">
            <h3>
              <GraduationCap size={23} />
              {s.jobEducation}
            </h3>
            {l.timeline.map((t) => (
              <div key={t.id}>
                <span className="careerStage">{t.eyebrow}</span>
                <h4>{t.title}</h4>
                <p>{t.summary}</p>
              </div>
            ))}
            {enabled(s, "/about") && (
              <SiteLink className="careerEvidence" href="/about">
                {s.moreAbout}
                <ArrowUpRight size={15} />
              </SiteLink>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}

export function RecruiterContact({ s }: { s: Row }) {
  return (
    <section className="careerContact wrap" id="contact">
      <div>
        <h2>{s.contactTitle}</h2>
        <p>{s.contactText}</p>
      </div>
      <div className="careerActions">
        <SiteLink className="btn" href="/contact">
          {s.jobContact} <ArrowUpRight size={18} />
        </SiteLink>
        {enabled(s, "/resume") && (
          <SiteLink className="btn outline" href="/resume">
            <FileText size={17} />
            {s.viewResume}
          </SiteLink>
        )}
      </div>
    </section>
  );
}
