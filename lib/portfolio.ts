export type Row = Record<string, string>;
export type Content = { settings: Row; lists: Record<string, Row[]> };
export const lines = (s: string = "") =>
  s
    .split("\n")
    .map((v) => v.trim())
    .filter(Boolean);
export const commas = (s: string = "") =>
  s
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const sectionNames: Row = {
  hero: "Introduction",
  strip: "Highlights",
  work: "Selected work",
  services: "Services",
  process: "How I work",
  skills: "Skills",
  testimonials: "Testimonials",
  about: "About me",
  blog: "Writing",
  contact: "Contact",
  custom: "Custom content",
};
export const labels: Row = {
  sections: "Homepage sections",
  projects: "Projects",
  services: "Services & prices",
  process: "Process",
  skills: "Skills",
  timeline: "Journey",
  testimonials: "Testimonials",
  posts: "Blog",
  faq: "FAQs",
  tools: "Tools",
  navigation: "Navigation",
  zones: "Globe cities",
  logos: "Skill icons",
  footer: "Footer links",
};
export const fields: Row = {
  sections: "title,eyebrow,description,image,button,link",
  projects:
    "title,slug,type,status,featured,live,liveLabel,summary,image,alt,video,role,stack,timeline,problem,steps,result,metrics,gallery,link,repo",
  services: "title,eyebrow,summary,includes,inr,usd,timeline,matchTypes",
  process: "title,eyebrow,summary",
  skills: "title,glyph,stack,summary,link",
  timeline: "title,eyebrow,summary",
  testimonials: "title,role,summary,image,link",
  posts: "title,slug,summary,tags,body,image,published,seoTitle,description",
  faq: "title,summary",
  tools: "title,summary",
  navigation: "title,link",
  zones: "title,region,zone,latitude,longitude,available",
  logos: "title,image",
  footer: "title,link",
};
export const skillSymbols = [
  "Automatic",
  "Interface",
  "Database",
  "AI",
  "Voice",
  "Code",
  "Cloud",
  "Mobile",
  "Design",
] as const;
export const features: Row = {
  showGlobe: "3D globe",
  rotateGlobe: "Automatic rotation",
  showRoutes: "Flight paths",
  showClocks: "Globe time labels",
  showPortrait: "Portrait and project cards",
  smoothScroll: "Smooth scrolling",
  showTilt: "Card tilt and magnetic buttons",
  showIcons: "Technology icons",
  showLayers: "3D skill layers",
  showLive: "Live project buttons",
  showStack: "Project technologies",
  showCode: "Source code links",
  showWorkFilters: "Project search and filters",
  showVideo: "Project videos",
  showTags: "Blog filters",
  showPricing: "Service pricing",
  showPlanner: "Project planner",
  showForm: "Contact form",
  showFAQ: "Service FAQ",
  showCTA: "Page contact prompts",
  showSearch: "Command palette",
  showProgress: "Scroll progress",
  showFooter: "Footer",
  showAnalytics: "Visitor analytics",
  showLab: "Search lab",
  showUses: "Tools page",
  showResume: "Résumé page",
  showBlog: "Blog",
  showAbout: "About page",
  showServices: "Services page",
};
export const settingFields: Row = {
  "Identity & links":
    "brand,brandIcon,name,role,location,bio,story,portrait,education,resume,email,linkedin,github,whatsapp,booking,seoTitle,description,workTitle,blogTitle,serviceTitle,serviceHighlight,serviceLine",
  "Hero & buttons":
    "available,availability,unavailable,headline,highlight,intro,primary,primaryURL,secondary,secondaryURL,navContact,navURL,reply,highlights,contactTitle,contactText",
  "Globe settings":
    "showGlobe,rotateGlobe,showRoutes,showClocks,showPortrait,mobileFirst,zoneLabel,spinSpeed",
  "Site features": Object.keys(features).slice(5).join(","),
  "Page copy":
    "liveLabel,caseLabel,codeLabel,ctaPrimary,ctaSecondary,ctaURL,plannerURL,labTitle,labIntro,labQuery,labProject,usesTitle,faqTitle,packageLabel,quoteLabel,footerNote",
  Theme: "theme,font,accent,glow,background,surface,text,muted,motion",
  "Project brief":
    "plannerTitle,questionOne,projectTypes,questionTwo,features,questionThree,deadlines,questionFour,budgets,scopeText,helpText,submitLabel,successTitle,successText,offlineText",
};
export const seed: Content = {
  settings: {
    ...Object.fromEntries(Object.keys(features).map((k) => [k, "yes"])),
    brandIcon: "/favicon.svg",
    navURL: "/contact",
    primaryURL: "/contact",
    secondaryURL: "#work",
    zoneLabel: "Available to work across",
    mobileFirst: "Cards",
    spinSpeed: "Normal",
    liveLabel: "Live project",
    caseLabel: "Case study",
    codeLabel: "Source code",
    ctaPrimary: "Send a message",
    ctaSecondary: "Plan my project",
    ctaURL: "/contact",
    plannerURL: "/services#brief",
    labTitle: "Inside a search.",
    labIntro:
      "Try a small rule-based version of the filter step. Change the price or add “without stripes”.",
    labQuery: "A summer kurta under ₹1500, no florals",
    labProject: "/work/intentcart",
    usesTitle: "What I use.",
    faqTitle: "Common questions.",
    packageLabel: "Compare packages",
    quoteLabel: "Discuss this project",
    footerNote: "Designed and built in Bhimavaram, India.",
    workTitle: "All projects.",
    blogTitle: "Engineering notes.",
    serviceTitle: "Pick a",
    serviceHighlight: "package.",
    serviceLine: "I’ll handle the rest.",
    brand: "Kushal Aleti",
    name: "Kushal Sai Aleti",
    role: "Full-stack developer",
    location: "Bhimavaram, Andhra Pradesh, India",
    bio: "I’m a full-stack developer and a final-year computer science student at SRKR Engineering College in Bhimavaram. My favourite part of building software is the first conversation, when a frustrating everyday task finally turns into a clear idea.",
    story:
      "I like sitting down with the people who will use a product. A conversation about selling accessories can turn into a question about packing orders, tracking colours or handling a last-minute change. Those details shape what I build.\n\nOutside coding, I volunteer with the Art of Living and travel whenever I can. Both give me a reason to listen to people I might never otherwise meet.",
    education:
      "B.Tech in Computer Science and Engineering, SRKR Engineering College · 2023–2027 (expected)",
    github: "https://github.com/kushalsaialeti",
    linkedin: "https://www.linkedin.com/in/kushalsaialeti/",
    available: "yes",
    availability: "Available for work",
    unavailable: "Booking future projects",
    headline: "I build custom\nsolutions and",
    highlight: "agentic frameworks.",
    intro:
      "I’m Kushal Aleti, a full-stack developer in India. I built stock tracking for Blush & Bae and AI search across 74,128 products.",
    primary: "Let’s talk",
    navContact: "Let’s talk",
    secondary: "Explore work",
    reply: "",
    highlights:
      "Next.js\nReact\nTypeScript\nNode.js\nPostgreSQL\nPython\nTailwind CSS\nSupabase",
    portrait: "/kushal.jpeg",
    contactTitle: "Got an idea?\nLet’s build it.",
    contactText:
      "Describe the workflow you want to improve and the tools you already use. I’ll reply with a suggested first version, a timeline and a quote.",
    seoTitle: "Kushal Aleti — Custom software & agentic frameworks",
    description:
      "See how Kushal Aleti built a shop’s inventory system and designed search for 74,128 products. Available for work across India, the United States and the Middle East.",
    theme: "Midnight Forge",
    font: "Syne",
    accent: "#ff6b2c",
    glow: "#7c5cff",
    background: "#0a0a0f",
    surface: "#15151d",
    text: "#f4f1ea",
    muted: "#adacbb",
    motion: "yes",
    questionOne: "What are you building?",
    questionTwo: "What should it include?",
    questionThree: "When do you need it?",
    questionFour: "What’s your budget?",
    plannerTitle: "Plan your first release.",
    submitLabel: "Send message",
    successTitle: "Message received.",
    successText: "Thanks for reaching out. I’ll follow up by email.",
    offlineText:
      "Send me a short description of your project, your timeline and how I can reach you.",
    projectTypes: "Custom system,AI agent,Dashboard,Web app,Online store,Other",
    features:
      "API integration,Admin panel,AI search,Voice calls,Human approval,Sign-in,Payments,Other",
    deadlines: "In 3 days,In 1–2 weeks,Within a month,Flexible",
    budgets:
      "Under ₹15,000\n₹15,000–₹30,000\n₹30,000–₹60,000\nAbove ₹60,000\nLet’s discuss",
    scopeText:
      "We agree on requirements, deliverables and a quote before development starts.",
    helpText:
      "The three-day target applies only to a scoped MVP sprint. Custom systems and agent pilots have their own timelines.",
  },
  lists: {
    zones: [
      ["India", "Kolkata", "Asia/Kolkata", "22.57", "88.36"],
      ["United States", "New York", "America/New_York", "40.71", "-74.01"],
      ["Middle East", "Dubai", "Asia/Dubai", "25.20", "55.27"],
      ["United States", "Chicago", "America/Chicago", "41.88", "-87.63"],
      ["United States", "Denver", "America/Denver", "39.74", "-104.99"],
      [
        "United States",
        "Los Angeles",
        "America/Los_Angeles",
        "34.05",
        "-118.24",
      ],
      ["Middle East", "Riyadh", "Asia/Riyadh", "24.71", "46.68"],
      ["Middle East", "Doha", "Asia/Qatar", "25.29", "51.53"],
    ].map(([region, title, zone, latitude, longitude]) => ({
      region,
      title,
      zone,
      latitude,
      longitude,
      available: "yes",
    })),
    logos: [],
    footer: [
      { title: "Work", link: "/work" },
      { title: "Lab", link: "/lab" },
      { title: "Résumé", link: "/resume" },
      { title: "GitHub", link: "@github" },
      { title: "LinkedIn", link: "@linkedin" },
      { title: "Contact", link: "/contact" },
    ],
    navigation: [
      { title: "Work", link: "/work" },
      { title: "Services", link: "/services" },
      { title: "Process", link: "/#process" },
      { title: "Skills", link: "/#skills" },
      { title: "About", link: "/about" },
      { title: "Blog", link: "/blog" },
    ],
    sections: Object.keys(sectionNames)
      .filter((k) => k !== "custom")
      .map((kind) => ({
        kind,
        eyebrow: sectionNames[kind],
        title:
          (
            {
              work: "What I’ve built.",
              services: "What I can build for you.",
              process: "How we’ll work together.",
              skills: "Tools behind the work.",
              testimonials: "In their words.",
              about: "Beyond code.",
              blog: "Notes from the build.",
            } as Row
          )[kind] || sectionNames[kind],
      })),
    projects: [
      {
        title: "Blush & Bae",
        slug: "blush-and-bae",
        type: "Client",
        status: "Storefront live",
        featured: "yes",
        summary:
          "When pink sells out, blue stays on sale. The owner can track stock by colour and style from one dashboard.",
        image: "/blush.webp",
        alt: "Blush & Bae gift box with a satin bow and pearl charm",
        role: "Requirements, design, frontend and backend",
        stack: "Next.js, Node.js, Express, PostgreSQL, Cloudinary",
        timeline: "Storefront deployed · Checkout in testing",
        problem:
          "A hair clip can come in several colours, and each colour sells out independently. The owner needed a way to manage those differences without rebuilding the storefront every time a product changed.",
        steps:
          "Mapped the shopping flow from browsing accessories to choosing a variant and placing an order.\nSeparated the product catalogue from its inventory so each variant can have its own stock count.\nBuilt a custom admin interface for catalogue changes, gift bundles and orders.\nConnected the payment flow for testing and kept cash on delivery under the store owner’s control.",
        result:
          "The storefront is deployed. The owner can manage the catalogue through a dedicated interface. Online checkout is still in testing.",
        link: "https://blushandbaein.vercel.app/",
      },
      {
        title: "IntentCart",
        slug: "intentcart",
        status: "74,128 products indexed",
        featured: "yes",
        type: "Personal project",
        summary:
          "A shopper asks for “no florals.” IntentCart filters out floral prints and checks the budget before ranking matches.",
        role: "Full-stack development and retrieval design",
        stack: "Python, FastAPI, React, FAISS, SQLite",
        timeline: "V2 in development",
        problem:
          "“A simple summer wedding kurta under ₹1,500, no florals.” A keyword search can match floral prints even when a shopper explicitly asks to avoid them.",
        steps:
          "Turn the request into structured preferences, including exclusions and price limits.\nRetrieve candidates using product embeddings and a FAISS index.\nApply hard filters before ranking the remaining options and explaining each match.",
        result:
          "The second iteration works with a local index of 74,128 product vectors. I’m exploring how to combine it with verified web results.",
        metrics: "74,128 product vectors\n50 initial local candidates",
        link: "https://cartfinder.vercel.app/",
        repo: "https://github.com/kushalsaialeti/Intentcart",
      },
      {
        title: "MakeAWish",
        slug: "makeawish",
        type: "Personal project",
        featured: "yes",
        summary:
          "A digital celebration library for sending personal wishes with photos, messages and a shareable link.",
        image: "/wish.webp",
        alt: "MakeAWish greeting card in a lavender envelope",
        role: "Design, frontend, backend and deployment",
        stack: "Next.js, PostgreSQL, Node.js, Express, Resend, Cloudinary",
        timeline: "Deployed",
        problem:
          "A birthday wish can disappear into a busy group chat. I wanted people to have a place to collect favourite memories and give a friend a page they could return to.",
        steps:
          "Designed occasion templates that combine a personal message and a sequence of photos.\nBuilt a Next.js page for each recipient and a backend to organise wishes and delivery details.\nUsed Cloudinary for the media and Resend for email delivery.",
        result:
          "A sender can put a celebration together and share it through a single link. The recipient can open it on a phone without a design tool.",
        link: "https://makeawishh.vercel.app/",
      },
      {
        title: "Sushifyyyy",
        slug: "sushifyyyy",
        type: "Experiment",
        status: "Beta",
        summary:
          "A mobile recording studio designed around a singer’s first take.",
        role: "Product design and mobile development",
        stack: "React Native, Expo, Supabase",
        timeline: "Creator beta",
        problem:
          "A singer wants to try a verse before committing to a full recording session. A busy production interface gets in the way of that first take.",
        steps:
          "Designed the studio around a single record control and a clear waveform.\nMade a backing track optional, so the singer can start with just their voice.\nSeparated creator approval from recording using a small admin app and Supabase.",
        result:
          "The project is in creator beta. The focus is recording, reviewing and exporting a take.",
      },

      {
        title: "AgentChintu",
        slug: "agentchintu",
        featured: "yes",
        type: "Experiment",
        status: "In development",
        summary:
          "A voice agent prototype exploring how to connect phone calls, backend tools and follow-up tasks.",
        role: "System design and prototyping",
        stack: "FastAPI, Exotel, PostgreSQL, Redis",
        timeline: "In development",
        problem:
          "A phone call can leave a team with a second job. Someone still has to capture the request, check the details and pass it to the right person.",
        steps:
          "Map the call flow and identify which actions require a person’s approval.\nDesign a FastAPI service to connect the phone provider to the workflow.\nPlan how PostgreSQL will store call outcomes and how Redis could manage short-lived state.",
        result:
          "I’m working on the architecture and prototype. The next milestone is a test call that captures a request and hands it to a person for review.",
      },
    ],
    services: [
      {
        title: "Custom systems",
        matchTypes: "Custom system, Dashboard, Online store, Other",
        eyebrow: "For your operations",
        summary:
          "Bring orders, inventory, customer requests or reporting into one tool built around how your team works.",
        includes:
          "Requirements and workflow review\nDashboards and role-based access\nAPI and database integrations",
        timeline: "Estimated after a workflow review",
      },
      {
        title: "Agentic AI infrastructure",
        matchTypes: "AI agent, AI tool",
        eyebrow: "For a pilot workflow",
        summary:
          "Prototype an AI agent that can look up information, call your APIs and ask a person to approve sensitive actions.",
        includes:
          "One clearly defined workflow\nTool and data connections\nTest cases, review steps and handover",
        timeline: "Scoped after a feasibility check",
      },
      {
        title: "MVP sprint",
        matchTypes: "Web app",
        eyebrow: "For a first launch",
        summary:
          "Test a single workflow with a small, working app before investing in the full system.",
        includes:
          "Up to five screens\nSign-in and a database\nOne integration and deployment",
        timeline: "Three-day target for an agreed small scope",
      },
    ],
    process: [
      {
        eyebrow: "First call",
        title: "Listen",
        summary: "We talk through the problem and who needs it solved.",
      },
      {
        eyebrow: "Before coding",
        title: "Scope",
        summary:
          "You get a written plan, a price and a clear definition of done.",
      },
      {
        eyebrow: "Development",
        title: "Build",
        summary: "I design, code and connect the first agreed workflow.",
      },
      {
        eyebrow: "During the build",
        title: "Update",
        summary: "You see what works, what changed and what’s next.",
      },
      {
        eyebrow: "After launch",
        title: "Support",
        summary: "We review feedback, fix issues and plan improvements.",
      },
    ],
    skills: [
      {
        title: "Interfaces",
        glyph: "Interface",
        stack: "React, Next.js, TypeScript, Expo",
        summary:
          "I design dashboards, admin tools and mobile screens around the tasks people repeat every day.",
        link: "/work/blush-and-bae",
      },
      {
        title: "Backend systems",
        glyph: "Database",
        stack: "Node.js, Express, PostgreSQL, Supabase",
        summary:
          "I connect accounts, structured data, media uploads and email delivery.",
        link: "/work/makeawish",
      },
      {
        title: "Applied AI",
        glyph: "AI",
        stack: "Python, FastAPI, FAISS, SQLite",
        summary:
          "I combine semantic retrieval with explicit rules for price, category and exclusions.",
        link: "/work/intentcart",
      },
      {
        title: "Voice agents",
        glyph: "Voice",
        stack: "FastAPI, Exotel, Redis, PostgreSQL",
        summary:
          "I’m prototyping a phone agent that captures requests, records the outcome and hands decisions to a person for review.",
        link: "/work/agentchintu",
      },
    ],
    timeline: [
      {
        eyebrow: "2023–2027 · Expected",
        title: "SRKR Engineering College",
        summary: "B.Tech in Computer Science and Engineering, Bhimavaram.",
      },
      {
        eyebrow: "Team project",
        title: "Smart India Hackathon",
        summary: "Shortlisted at the college level.",
      },
      {
        eyebrow: "Community",
        title: "Art of Living",
        summary:
          "Volunteering and working with people outside my engineering courses.",
      },
    ],
    testimonials: [],
    posts: [
      {
        title: "What fits in a three-day MVP?",
        slug: "three-day-mvp",
        tags: "Product, Planning",
        summary:
          "A small store is a useful way to draw the line between a first release and a full product.",
        body: "Imagine a shop owner wants to take online orders. The first conversation is about the order, from choosing a product to seeing it appear in the owner’s queue. That gives us something concrete to test by the third day.\n\n## Pick one journey\nI sketch five screens. A catalogue, a product detail page, a basket, an order form and a simple order list for the owner. I ask which single integration matters most. If it’s email, a payment gateway waits for the next phase.\n\n## Make the handover specific\nI write down who supplies the product photos, which account holds the data and how we’ll test a successful order. The clock starts once we agree on those details.\n\n## Keep the second list\nDiscount rules, analytics and returns still matter. I keep them in a second list so the owner can decide what earns a place in the next release after trying the first one.",
      },
      {
        title: "Why “no florals” changed my search pipeline",
        slug: "no-florals",
        tags: "AI, Search",
        summary:
          "How one small phrase in a fashion query changes the order of retrieval and filtering.",
        body: "When someone types “a summer kurta, no florals,” the word florals is still part of the query. A similarity search may return beautiful floral kurtas. All of them miss the point.\n\n## Separate taste from requirements\nIn IntentCart I treat summer style as a preference and the print exclusion as a rule. A price ceiling belongs in the second group too.\n\n## Filter before explaining\nI use vector retrieval to find candidates, then check the structured fields. A convincing explanation cannot rescue an item that breaks a hard constraint. When metadata is missing, the honest thing to do is to flag uncertainty or leave the item out.",
      },
    ],
    faq: [
      {
        title: "When does the three-day MVP sprint start?",
        summary:
          "Once we agree on a written scope and I have the content, access and integration credentials I need. External approvals can take longer.",
      },
      {
        title: "What if I need more than five screens?",
        summary:
          "We can split the product into phases or scope a custom build. You’ll have a timeline and price before work starts.",
      },
      {
        title: "Can you work with an existing app?",
        summary:
          "Yes. Send a short description of the current stack and the change you need. I’ll start with an integration review.",
      },
      {
        title: "What happens after launch?",
        summary:
          "I walk you through the handover. We agree on fixes and any ongoing maintenance separately.",
      },
    ],
    tools: [
      {
        title: "VS Code & GitHub",
        summary: "Writing, reviewing and tracking changes.",
      },
      {
        title: "Windows & Ubuntu on WSL",
        summary: "A local environment for web projects and Python experiments.",
      },
      {
        title: "Vercel, Render & Supabase",
        summary: "Deploying frontends, running APIs and managing data.",
      },
    ],
  },
};
for (const [key, items] of Object.entries(seed.lists))
  items.forEach((item, i) => {
    item.id = key + "-" + i;
    item.visible = "yes";
  });
export function withDefaults(data: Content): Content {
  const settings = { ...seed.settings, ...data.settings };
  if (data.settings.showGlobe === undefined) {
    if (
      data.settings.headline === "I build web apps" &&
      data.settings.highlight === "and AI search."
    ) {
      settings.headline = seed.settings.headline;
      settings.highlight = seed.settings.highlight;
    }
    if (
      data.settings.intro ===
      "I’m Kushal Aleti, a full-stack developer in India. I built a stock tracker for Blush & Bae and a search engine that understands “under ₹1,500, no florals” across 74,128 products."
    )
      settings.intro = seed.settings.intro;
    if (data.settings.secondary === "View Blush & Bae")
      settings.secondary = seed.settings.secondary;
    if (
      data.settings.seoTitle ===
      "Kushal Aleti — Full-stack developer · Web apps & AI search"
    )
      settings.seoTitle = seed.settings.seoTitle;
  }
  return { settings, lists: { ...seed.lists, ...data.lists } };
}
export function validZone(r: Row) {
  if (
    !r.region?.trim() ||
    !r.zone?.trim() ||
    !r.latitude?.trim() ||
    !r.longitude?.trim() ||
    !(
      Math.abs(Number(r.latitude)) <= 90 && Math.abs(Number(r.longitude)) <= 180
    )
  )
    return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: r.zone });
    return true;
  } catch {
    return false;
  }
}
export function liveURL(r: Row, s: Row) {
  if (
    s.showLive === "no" ||
    r.live === "no" ||
    !/^https?:\/\//i.test(r.link?.trim())
  )
    return "";
  try {
    const url = new URL(r.link);
    return url.username || url.password ? "" : url.href;
  } catch {
    return "";
  }
}
export function enabled(s: Row, link = "") {
  const key = link.split(/[?#]/)[0].split("/")[1] || "";
  return (
    !["lab", "blog", "about", "services", "resume", "uses"].includes(key) ||
    s["show" + key[0].toUpperCase() + key.slice(1)] !== "no"
  );
}
export function publicContent(data: Content): Content {
  const lists: Content["lists"] = {};
  for (const [key, items] of Object.entries(data.lists))
    lists[key] = items.filter(
      (r) =>
        r.visible !== "no" &&
        !r.deleted &&
        (!r.published || Date.parse(r.published) <= Date.now()),
    );
  const s = data.settings;
  lists.footer = lists.footer
    .map((r) => ({
      ...r,
      link: ["@github", "@linkedin"].includes(r.link)
        ? s[r.link.slice(1)] || ""
        : r.link,
    }))
    .filter((r) => safeLink(r.link) && enabled(s, r.link));
  lists.navigation = lists.navigation.filter((r) => enabled(s, r.link));
  if (s.showBlog === "no") lists.posts = [];
  if (s.showServices === "no") lists.services = [];
  if (s.showIcons === "no") lists.logos = [];
  if (s.showStack === "no")
    lists.projects = lists.projects.map((r) => ({ ...r, stack: "" }));
  if (s.showPricing === "no")
    lists.services = lists.services.map((r) => ({ ...r, inr: "", usd: "" }));

  lists.projects = lists.projects.map((r) => ({
    ...r,
    video: s.showVideo === "no" ? "" : r.video,
    repo: s.showCode === "no" ? "" : r.repo,
    link: liveURL(r, s),
  }));
  return { settings: s, lists };
}
export function safeLink(url: string = "") {
  return /^(https?:\/\/|\/(?![\/\\])|#)/i.test(url.trim()) ? url.trim() : "";
}

// Shared by backup import and the authenticated save route. Reject malformed
// records before the rendering code can use them as strings or URL paths.
export function validContent(value: unknown): value is Content {
  const isRecord = (obj: unknown): obj is Record<string, unknown> =>
    !!obj && typeof obj === "object" && !Array.isArray(obj);
  const row = (obj: unknown): obj is Row =>
    isRecord(obj) &&
    Object.values(obj).every((v) => typeof v === "string" && v.length <= 60000);
  if (!isRecord(value) || !row(value.settings) || !isRecord(value.lists))
    return false;
  const { settings, lists } = value;
  if (
    !["name", "brand", "headline", "primary", "secondary"].every((k) =>
      settings[k]?.trim(),
    )
  )
    return false;
  if (Object.keys(lists).some((k) => !Object.hasOwn(seed.lists, k)))
    return false;
  return Object.keys(seed.lists).every((k) => {
    const records = lists[k];
    if (records === undefined && ["zones", "logos", "footer"].includes(k))
      return true;
    if (!Array.isArray(records) || records.length > 600) return false;
    const ids = new Set<string>(),
      slugs = new Set<string>();
    return records.every((r) => {
      if (!row(r) || !r.id || ids.has(r.id)) return false;
      ids.add(r.id);
      if (r.deleted) return true;
      if (k === "sections") return Object.hasOwn(sectionNames, r.kind);
      if (!r.title?.trim()) return false;
      if (k === "navigation") return !!safeLink(r.link);
      if (k === "zones") return validZone(r);
      if (k === "footer")
        return ["@github", "@linkedin"].includes(r.link) || !!safeLink(r.link);
      if (k === "logos") return !!safeLink(r.image);
      if (k === "projects" || k === "posts") {
        if (!r.slug || r.slug !== slugify(r.slug) || slugs.has(r.slug))
          return false;
        slugs.add(r.slug);
      }
      return true;
    });
  });
}
