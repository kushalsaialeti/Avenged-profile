import { introCopy, introLimits } from "./assembly.ts";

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
  learning: "Learning milestones",
  testimonials: "Testimonials",
  posts: "Blog",
  faq: "FAQs",
  tools: "Tools",
  navigation: "Navigation",
  zones: "Globe time zones",
  logos: "Skill icons",
  footer: "Footer links",
};
export const fields: Row = {
  sections: "title,eyebrow,description,image,button,link",
  projects:
    "title,slug,type,status,featured,live,liveLabel,tagline,projectColor,summary,image,alt,video,role,stack,timeline,highlights,problem,steps,result,metrics,gallery,link,embed,repo,seoTitle,description",
  services: "title,eyebrow,summary,includes,inr,usd,timeline,matchTypes",
  process: "title,eyebrow,summary",
  skills: "title,glyph,stack,summary,link",
  timeline: "title,eyebrow,summary",
  learning: "title,eyebrow,summary,link",
  testimonials: "title,role,summary,image,link",
  posts: "title,slug,summary,tags,body,image,published,seoTitle,description",
  faq: "title,summary",
  tools: "title,summary",
  navigation: "title,link",
  zones:
    "region,title,zone,zoneShort,latitude,longitude,available,activeText,inactiveText",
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
const globeFeatures: Row = {
  showGlobe: "3D globe",
  rotateGlobe: "Automatic rotation",
  showClocks: "Local time",
  showCity: "Reference city",
  showOffset: "UTC offset",
  showMarkers: "Location dots",
  pulseMarker: "Pulse the active dot",
  showZoneStatus: "Availability beside the globe",
  showPortrait: "Portrait and project cards",
};
export const features: Row = {
  ...globeFeatures,
  showBadge: "Hero availability badge",
  showPrimary: "Primary hero button",
  showSecondary: "Secondary hero button",
  showCardProjects: "Featured projects in the portrait deck",
  showBudget: "Budget field on the contact page",
  showTopic: "Topic selector on the contact page",
  smoothScroll: "Smooth scrolling",
  showTilt: "Project depth and magnetic buttons",
  showIcons: "Technology icons",
  showLayers: "3D skill layers",
  showLive: "Live project buttons",
  showStack: "Project technologies",
  showCode: "Source code links",
  showWorkFilters: "Project search and filters",
  pinWorkDetails: "Pin details beside vertically scrolling projects",
  showProjectCursor: "Animated eye cursor on project previews",
  showPreviews: "Interactive project previews",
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
  showUses: "Tools page",
  showResume: "Résumé page",
  showBlog: "Blog",
  showAbout: "About page",
  showServices: "Services page",
};
// These switches belong to the job layout. The client settings stay intact
// so switching back never requires restoring a backup.
export const jobExtras: Row = {
  jobAssembly: "App-building intro with car assembly and smoke",
  jobEntrance: "Hero intro animation",
  jobDeck: "Swipeable project cards",
  jobLayers: "Interactive skill layers",
  jobEffects: "Scroll effects, pinned projects and eye cursor",
  jobGlobe: "Globe and time zones",
  jobTicker: "Scrolling technology strip",
  jobSearch: "Search button and keyboard shortcut",
  jobWriting: "Blog and homepage posts",
  jobTools: "Tools page",
  jobChannels: "WhatsApp, X and Google Meet",
};
const jobHighlights = ["jobDeck", "jobLayers", "jobEffects"];
export const jobMode = (s: Row) => s.portfolioMode !== "Client work";

// Each group supplies both the studio fields and the defaults for older drafts.
export const copySections: Record<string, Record<string, Row>> = {
  "Intro animation": introCopy,
  "Job search": {
    Introduction: {
      jobAvailability: "Open to software engineering roles",
      jobUnavailable: "Currently studying",
      jobIntro:
        "I built and launched a gift shop’s website.\nMy search tool covers 74,128 products.",
      jobDegree: "B.Tech · Computer Science & Engineering",
      jobClass: "Expected 2027",
      jobProjectsButton: "View projects",
      jobContact: "Contact me",
    },
    "Skills and projects": {
      jobSkillsLabel: "Skills",
      jobSkillsTitle: "Technical skills",
      jobOtherTools: "Also used in my work",
      jobExtraStack:
        "Tailwind CSS, GitHub, VS Code, Ubuntu on WSL, Vercel, Render",
      jobProjectsLabel: "Projects",
      jobProjectsTitle: "Selected projects",
      jobProjectCount: "2",
      jobProjectStatus: "Status",
    },
    "B.Tech journey": {
      jobJourneyLabel: "Journey",
      jobJourneyTitle: "My B.Tech journey",
      jobEducation: "Education & activities",
      jobBio:
        "I’m studying Computer Science and Engineering at SRKR Engineering College in Bhimavaram. My projects have taken me from designing interfaces to building APIs and testing search systems.",
      jobStory:
        "Working on a gift shop taught me to ask how people actually manage stock. Building IntentCart taught me to question how software interprets what people ask for. Now I’m exploring voice agents and when they should hand a decision back to a person.",
    },
    "Recruiter contact": {
      jobContactTitle: "Let’s talk about a role.",
      jobContactText:
        "I’m looking for a software engineering role where I can build web apps and work on search. Tell me about your team and what I’d be building.",
      jobTopic: "Hiring",
      jobTopics: "Collaboration,Other",
      jobMeta:
        "Computer science student at SRKR Engineering College, expected to graduate in 2027. Explore my full-stack projects, AI search experiments and B.Tech journey.",
    },
    "Optional features": Object.fromEntries(
      Object.keys(jobExtras).map((key) => [
        key,
        key === "jobAssembly" ||
        key === "jobEntrance" ||
        key === "jobWriting" ||
        jobHighlights.includes(key)
          ? "yes"
          : "no",
      ]),
    ),
  },
  "Public labels": {
    "Navigation and hero": {
      homeLabel: "Home",
      moreLabel: "More",
      resumeLabel: "Résumé",
      toolsLabel: "Tools",
      pagesLabel: "Pages",
      searchLabel: "Search pages and projects",
      noMatches: "No matches",
      allFilter: "All",
      cardHint: "Drag to explore",
      cardLink: "View case study",
      allProjects: "All projects",
      homeProjectLimit: "2",
      seeAllProjects: "See all {count} projects",
      clearProjectFilters: "Show all projects",
      allPosts: "All posts",
      homePostLimit: "3",
      viewProject: "View project",
      skillLink: "See it in a project",
      moreAbout: "More about me",
      viewResume: "View résumé",
    },
    "Work and case studies": {
      portfolioLabel: "Portfolio",
      builtWith: "Built with",
      openScreens: "View screens",
      tryApp: "Try app",
      projectSearch: "Search work or stack",
      noProjects: "No matching projects.",
      roleLabel: "Role",
      stackLabel: "Stack",
      timelineLabel: "Timeline",
      problemTitle: "The problem",
      stepsTitle: "How I built it",
      approachTitle: "How I’m approaching it",
      resultTitle: "The result",
      progressTitle: "Current progress",
      similarProject: "Discuss a similar project",
      nextProject: "Next project",
    },
    "Services, writing and résumé": {
      servicesLabel: "Services",
      pricePrefix: "From",
      blogLabel: "Blog",
      writingLabel: "Writing",
      moreWriting: "More writing",
      readTimeLabel: "min read",
      shareResume: "Share",
      resumeEmpty: "Contact me for a copy of my résumé.",
      requestResume: "Request my résumé",
      resumeCopied: "Résumé link copied",
      openResume: "Open PDF",
      downloadResume: "Download",
      toolkitLink: "My toolkit",
    },
  },
  "Contact page": {
    "Form and topics": {
      contactLabel: "Contact",
      formTitle: "Send a message",
      nameLabel: "Your name",
      nameHint: "Your full name",
      emailLabel: "Email address",
      emailHint: "you@company.com",
      topicLabel: "What’s this about?",
      defaultTopic: "Project enquiry",
      extraTopics: "Hiring,Collaboration,Other",
      budgetLabel: "Budget (optional)",
      budgetHint: "Amount and currency",
      messageLabel: "Message",
      messageHint: "What should the system do, and who will use it?",
      plannerLink: "Help me scope it",
    },
    "Enquiry prompts": {
      hiringTitle: "Hiring for a role?",
      hiringText:
        "Share the opportunity and I’ll get back to you about availability and next steps.",
      hiringHint:
        "Tell me about the role, team, location and preferred start date.",
      collaborationTitle: "Let’s collaborate.",
      collaborationText:
        "Tell me what you’re working on and how you’d like to work together.",
      collaborationHint:
        "What’s the idea, who’s involved and where could I help?",
      resumeRequestText:
        "Tell me where to send my résumé and a little about the opportunity.",
      resumeRequestHint: "Which role or project do you have in mind?",
      otherTitle: "Get in touch.",
      otherText:
        "Send me a question or a note and let me know how to reach you.",
      otherHint: "What would you like to talk about?",
    },
    WhatsApp: {
      showWhatsapp: "yes",
      whatsappName: "WhatsApp",
      whatsappAction: "Start a chat",
      whatsappRequest: "Request a reply",
      phoneLabel: "Your WhatsApp number with country code",
    },
    LinkedIn: {
      showLinkedin: "yes",
      linkedinName: "LinkedIn",
      linkedinAction: "View profile",
      linkedinRequest: "Request a reply",
      linkedinLink: "Message me on LinkedIn",
    },
    "X.com": {
      showX: "yes",
      xName: "X.com",
      xAction: "View profile",
      xRequest: "Request a reply",
    },
    "Google Meet": {
      showBooking: "yes",
      bookingName: "Google Meet",
      bookingAction: "Schedule a call",
      bookingRequest: "Propose a time",
      bookingLink: "Schedule a Google Meet",
      meetingLabel: "Preferred Google Meet time",
      meetingHint: "I’ll confirm by email and send a Meet link.",
      meetingSubmit: "Request meeting",
      meetingSuccess:
        "Thanks for suggesting a time. I’ll confirm the Google Meet by email.",
    },
    "Replies and alternate contact": {
      directLabel: "Direct links",
      replyLabel: "Request a reply or meeting",
      replySuccess:
        "Thanks for reaching out. I’ll follow up using your preferred contact method.",
      exploreLink: "Explore my work",
      offlineTitle: "Let’s connect.",
      draftTitle: "Draft a message",
      copyLabel: "Copy message",
    },
    "Project planner buttons": {
      plannerLabel: "Project planner · 4 questions",
      briefLabel: "Project brief",
      offlineLabel: "Get in touch",
      offlineHeading: "Talk through your project.",
      briefTitle: "Your project brief.",
      selectHint: "Select all that apply.",
      backLabel: "Back",
      reviewLabel: "Review brief",
      nextQuestion: "Next question",
      skipLabel: "Skip to message",
      editLabel: "Edit answers",
      recapLabel: "Suggested starting point",
    },
  },
  "Search metadata": Object.fromEntries(
    ["Work", "Services", "Contact", "About", "Blog", "Uses", "Resume"].map(
      (page) => [
        page,
        {
          [page.toLowerCase() + "SeoTitle"]: "",
          [page.toLowerCase() + "SeoDescription"]: "",
        },
      ],
    ),
  ),
};
const copyDefaults: Row = Object.assign(
  {},
  ...Object.values(copySections).flatMap((groups) => Object.values(groups)),
);
export const settingFields: Row = {
  "Identity & links":
    "brand,brandIcon,favicon,name,role,location,bio,story,portrait,resume,email,linkedin,github,whatsapp,x,booking,seoTitle,description,workTitle,blogTitle,serviceTitle,serviceHighlight,serviceLine",
  "Hero & buttons":
    "available,availability,unavailable,headline,highlight,intro,primary,primaryURL,secondary,secondaryURL,navContact,navURL,reply,highlights,contactTitle,contactText",
  "Globe settings": [
    ...Object.keys(globeFeatures),
    "mobileFirst",
    "zoneLimit",
    "zoneSeconds",
    "spinSpeed",
    "clockFormat",
    "globeSize",
    "zoneLabel",
    "globeAvailable",
    "globeUnavailable",
    "landColor",
    "availableColor",
    "unavailableColor",
  ].join(","),
  "Site features": Object.keys(features)
    .filter((key) => !Object.hasOwn(globeFeatures, key))
    .join(","),
  "Page copy":
    "liveLabel,caseLabel,codeLabel,ctaPrimary,ctaSecondary,ctaURL,plannerURL,usesTitle,faqTitle,packageLabel,quoteLabel,footerNote",
  Theme: "theme,font,accent,glow,background,surface,text,muted,motion",
  "Project brief":
    "plannerTitle,questionOne,projectTypes,questionTwo,features,questionThree,deadlines,questionFour,budgets,scopeText,helpText,submitLabel,successTitle,successText,offlineText",
};
export const seed: Content = {
  settings: {
    ...copyDefaults,
    portfolioMode: "Job search",
    ...Object.fromEntries(Object.keys(features).map((k) => [k, "yes"])),
    brandIcon: "/favicon.svg",
    favicon: "/favicon.svg",
    navURL: "/contact",
    primaryURL: "#work",
    secondaryURL: "#services",
    zoneLabel: "",
    globeAvailable: "Calls by appointment",
    globeUnavailable: "Currently unavailable",
    zoneLimit: "3",
    zoneSeconds: "6",
    clockFormat: "12-hour",
    globeSize: "Medium",
    landColor: "#ff8247",
    availableColor: "#66edaa",
    unavailableColor: "#efae60",
    mobileFirst: "Globe",
    spinSpeed: "Normal",
    liveLabel: "Live project",
    caseLabel: "Case study",
    codeLabel: "Source code",
    ctaPrimary: "Send a message",
    ctaSecondary: "Plan my project",
    ctaURL: "/contact",
    plannerURL: "/services#brief",
    resume: "",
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
    headline: "I build apps for\norders, stock and",
    highlight: "customer requests.",
    intro:
      "I’m Kushal Sai Aleti, a full-stack developer based in India. I built an AI search tool for a catalogue of 74,128 products.",
    primary: "See client work",
    navContact: "Let’s talk",
    secondary: "Services",
    reply: "",
    highlights:
      "Next.js\nReact\nTypeScript\nNode.js\nPostgreSQL\nPython\nTailwind CSS\nSupabase",
    portrait: "/kushal.jpeg",
    contactTitle: "Got an idea?\nLet’s build it.",
    contactText:
      "Describe the workflow you want to improve and the tools you already use. I’ll reply with a suggested first version, a timeline and a quote.",
    seoTitle:
      "Kushal Sai Aleti — Full-stack developer · Web apps and AI search",
    description:
      "See how Kushal Aleti built a shop’s inventory system and designed search for 74,128 products. Available to work with clients in India, the Middle East and the United States.",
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
      ["India", "Kolkata", "Asia/Kolkata", "22.57", "88.36", "IST"],
      ["Middle East", "Dubai", "Asia/Dubai", "25.20", "55.27", "GST"],
      [
        "United States",
        "New York",
        "America/New_York",
        "40.71",
        "-74.01",
        "ET",
      ],
    ].map(([region, title, zone, latitude, longitude, zoneShort]) => ({
      region,
      title,
      zone,
      zoneShort,
      latitude,
      longitude,
      available: "yes",
    })),
    logos: [],
    footer: [
      { title: "Work", link: "/work" },
      { title: "Résumé", link: "/resume" },
      { title: "GitHub", link: "@github" },
      { title: "LinkedIn", link: "@linkedin" },
      { title: "Contact", link: "/contact" },
    ],
    navigation: [
      { title: "Work", link: "/work" },
      { title: "Services", link: "/services" },
      { title: "About", link: "/about" },
      { title: "Process", link: "/#process" },
      { title: "Skills", link: "/#skills" },
      { title: "Blog", link: "/blog" },
      { title: "Tools", link: "/uses" },
      { title: "Résumé", link: "/resume" },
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
        tagline: "A gift shop that tracks every colour and style.",
        projectColor: "#ff87ac",
        highlights:
          "Inventory by colour and style\nCustom gift bundles\nOne dashboard for orders and stock",
        type: "Client",
        status: "Storefront live",
        featured: "yes",
        summary:
          "When pink sells out, blue stays on sale. The owner can track stock by colour and style from one dashboard.",
        image: "/blush.webp",
        gallery: "/screen-blush.webp\n/screen-shop.webp\n/screen-gift.webp",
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
        tagline: "Find the right outfit in your own words.",
        projectColor: "#80aaff",
        highlights:
          "Natural-language product search\nBudget and exclusion filters\nSimilarity ranking with FAISS",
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
        gallery: "/screen-intent.webp\n/screen-query.webp",
        embed: "yes",
        repo: "https://github.com/kushalsaialeti/Intentcart",
      },
      {
        title: "MakeAWish",
        slug: "makeawish",
        tagline: "Turn a birthday wish into a story.",
        projectColor: "#ff9164",
        highlights:
          "Personalised celebration templates\nPhoto and message sequences\nShareable pages for mobile",
        type: "Personal project",
        featured: "yes",
        summary:
          "A digital celebration library for sending personal wishes with photos, messages and a shareable link.",
        image: "/wish.webp",
        gallery: "/screen-wish.webp\n/screen-demo.webp",
        embed: "yes",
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
        tagline: "A mobile studio for the first take.",
        projectColor: "#c09aff",
        highlights:
          "Single-tap recording\nLive waveform preview\nOptional backing tracks",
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
        tagline: "From a phone call to a clear next step.",
        projectColor: "#53dfbc",
        highlights:
          "Call flow design\nBackend tool integration\nFollow-up approval workflow",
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
    learning: [
      {
        eyebrow: "Learning",
        title: "From a screen to a working app",
        summary:
          "With MakeAWish, I connected photos and personal messages to storage and email delivery. I learned how a page gets from the person who creates it to the friend who opens it.",
        link: "/work/makeawish",
      },
      {
        eyebrow: "Developing",
        title: "Modelling stock for a real shop",
        summary:
          "For Blush & Bae, I separated a product from its stock by colour and style. That lets the owner update one variant without changing the others.",
        link: "/work/blush-and-bae",
      },
      {
        eyebrow: "Building",
        title: "Teaching search what to leave out",
        summary:
          "In IntentCart, a request for “no florals” exposed a problem with similarity search. I combined a FAISS index of 74,128 products with explicit rules for exclusions and price.",
        link: "/work/intentcart",
      },
      {
        eyebrow: "Exploring",
        title: "Knowing when to ask a person",
        summary:
          "I’m prototyping AgentChintu, a voice agent for phone requests. My next test is a call that records the request and sends it to a person for review before any action is taken.",
        link: "/work/agentchintu",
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
  // The earlier job layout hid the blog by default. Upgrade that layout
  // once, preserving each post's visibility and all subsequent CMS choices.
  if (data.settings.homePostLimit === undefined && jobMode(settings))
    settings.jobWriting = "yes";
  // Upgrade the original all-off job layout once. Future saves include
  // jobEntrance, so turning the same controls off in Studio always sticks.
  if (data.settings.jobEntrance === undefined) {
    if (jobHighlights.every((key) => data.settings[key] === "no")) {
      for (const key of jobHighlights) settings[key] = "yes";
    }
    if (
      settings.jobIntro ===
      "I’m a computer science student at SRKR Engineering College. I use React, Node.js and Python to build web apps, APIs and AI search tools."
    )
      settings.jobIntro = seed.settings.jobIntro;
  }
  // Only upgrade the reviewed wording on older saves. Once the new settings
  // are saved, the editor can freely reuse any of the original labels.
  if (data.settings.homeProjectLimit === undefined) {
    const defaults = seed.settings;
    if (
      settings.headline === "I build custom\nsolutions and" &&
      settings.highlight === "agentic frameworks."
    ) {
      settings.headline = defaults.headline;
      settings.highlight = defaults.highlight;
    }
    if (
      [
        "I’m Kushal Sai Aleti, a AI full-stack developer based in India.",
        "I’m Kushal Aleti, a full-stack developer in India. I built stock tracking for Blush & Bae and AI search across 74,128 products.",
      ].includes(settings.intro.trim().replaceAll("'", "’"))
    )
      settings.intro = defaults.intro;
    if (
      settings.seoTitle ===
      "Kushal Aleti — Custom software & agentic frameworks"
    )
      settings.seoTitle = defaults.seoTitle;
    if (
      settings.primary === "Let’s talk" &&
      settings.primaryURL === "/contact" &&
      settings.secondary === "Explore work" &&
      settings.secondaryURL === "#work"
    ) {
      settings.primary = defaults.primary;
      settings.primaryURL = defaults.primaryURL;
      settings.secondary = defaults.secondary;
      settings.secondaryURL = defaults.secondaryURL;
    }
    if (settings.globeAvailable === "Available to work")
      settings.globeAvailable = defaults.globeAvailable;
    if (settings.resumeEmpty === "My résumé isn’t available yet.")
      settings.resumeEmpty = defaults.resumeEmpty;
  }
  if (!data.settings.zoneLimit) {
    if (
      [
        "Available to work across",
        "I work with clients across time zones.",
      ].includes(settings.zoneLabel)
    )
      settings.zoneLabel = seed.settings.zoneLabel;
    if (settings.availability === "Available for work worldwide")
      settings.availability = seed.settings.availability;
    if (
      settings.description.endsWith(
        "Based in India and available to work with clients worldwide.",
      ) &&
      settings.description.startsWith(
        "See how Kushal Aleti built a shop’s inventory system",
      )
    )
      settings.description = seed.settings.description;
  }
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
  const lists = { ...seed.lists, ...data.lists };
  if (
    !data.settings.moreLabel &&
    lists.navigation.map((n) => n.link).join(",") ===
      "/work,/services,/#process,/#skills,/about,/blog"
  ) {
    const [work, services, process, skills, about, blog] = lists.navigation;
    lists.navigation = [
      work,
      services,
      about,
      process,
      skills,
      blog,
      ...seed.lists.navigation.slice(6),
    ];
  }
  for (const list of ["navigation", "footer"]) {
    lists[list] = lists[list].filter(
      (row) => !/^\/lab(?:[?#/]|$)/.test(row.link),
    );
  }
  if (
    data.settings.showPreviews === undefined ||
    data.settings.pinWorkDetails === undefined
  ) {
    lists.projects = lists.projects.map((project) => {
      const original = seed.lists.projects.find(
        (p) => p.slug === project.slug && p.link === project.link,
      );
      if (!original) return project;
      const card = {
        highlights: original.highlights || "",
        tagline: original.tagline || "",
        projectColor: original.projectColor || "",
        ...project,
      };
      if (
        !original.gallery ||
        project.gallery ||
        data.settings.showPreviews !== undefined
      )
        return card;
      return {
        embed: original.embed || "no",
        ...card,
        gallery: original.gallery,
      };
    });
  }
  // Keep every saved city for the editor, including those outside the rotation.
  if (!data.settings.zoneLimit && data.lists.zones)
    lists.zones = lists.zones.map((city) => {
      const original = seed.lists.zones.find((z) => z.zone === city.zone);
      if (!original) return city;
      return {
        zoneShort: original.zoneShort,
        ...city,
        region:
          city.region === "Americas" && city.zone === "America/New_York"
            ? original.region
            : city.region,
      };
    });
  return { settings, lists };
}
export function globeCities(zones: Row[], settings: Row) {
  const count = Number(settings.zoneLimit);
  return zones
    .filter((r) => !r.deleted && r.visible !== "no")
    .slice(
      0,
      settings.zoneLimit === "All"
        ? undefined
        : Number.isInteger(count) && count > 0
          ? count
          : 3,
    );
}
export function zoneAvailable(s: Row, city: Row) {
  return s.available === "yes" && city.available !== "no";
}
export function zoneStatus(s: Row, city: Row) {
  return zoneAvailable(s, city)
    ? city.activeText || s.globeAvailable
    : city.inactiveText || s.globeUnavailable;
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
export function resumeFile(s: Row) {
  const url = safeLink(s.resume);
  return /^(https:\/\/|\/)/i.test(url) && !/^\/resume(?:[/?#]|$)/i.test(url)
    ? url
    : "";
}

export function pageEnabled(s: Row, link = "") {
  const key = link.split(/[?#]/)[0].split("/")[1] || "";
  return (
    key !== "lab" &&
    (!["blog", "about", "services", "resume", "uses"].includes(key) ||
      s["show" + key[0].toUpperCase() + key.slice(1)] !== "no")
  );
}
// A direct visit can still request a copy before a PDF is published.
export function enabled(s: Row, link = "") {
  return (
    pageEnabled(s, link) &&
    (!/^\/resume(?:[/?#]|$)/.test(link.trim()) || !!resumeFile(s))
  );
}

export function selectedWork(rows: Row[], s: Row) {
  const featured = rows.filter((row) => row.featured === "yes");
  const limit = Number(s.homeProjectLimit);
  return (featured.length ? featured : rows).slice(
    0,
    Number.isInteger(limit) && limit > 0 ? limit : 2,
  );
}

const searchAliases = [
  ["stock", "inventory"],
  ["store", "shop", "storefront", "ecommerce"],
  ["colour", "color"],
  ["voice", "phone", "call"],
  ["birthday", "celebration"],
  ["ai", "artificial intelligence"],
];
const normalizeSearch = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim();

export function projectSearchText(row: Row) {
  const text = normalizeSearch(
    [
      row.title,
      row.slug,
      row.type,
      row.tagline,
      row.summary,
      row.highlights,
      row.stack,
      row.role,
      row.status,
      row.problem,
      row.result,
    ].join(" "),
  );
  const aliases = searchAliases.filter((group) =>
    group.some((term) => (" " + text + " ").includes(" " + term + " ")),
  );
  return [text, ...aliases.flat()].join(" ");
}

export function matchesProject(index: string, query: string) {
  return normalizeSearch(query)
    .split(" ")
    .every((word) => index.includes(word));
}

// Project the saved content into a public layout without editing either draft.
export function publicSettings(s: Row): Row {
  if (!jobMode(s)) return s;
  const effects = s.jobEffects === "yes";
  return {
    ...s,
    showServices: "no",
    showPlanner: "no",
    showPricing: "no",
    showFAQ: "no",
    showBudget: "no",
    showBlog: s.jobWriting,
    showUses: s.jobTools,
    showGlobe: s.jobGlobe,
    showSearch: s.jobSearch,
    showLayers: s.jobLayers,
    showWhatsapp: s.jobChannels === "yes" ? s.showWhatsapp : "no",
    showBooking: s.jobChannels === "yes" ? s.showBooking : "no",
    showX: s.jobChannels === "yes" ? s.showX : "no",
    whatsapp: s.jobChannels === "yes" ? s.whatsapp : "",
    booking: s.jobChannels === "yes" ? s.booking : "",
    x: s.jobChannels === "yes" ? s.x : "",
    showProgress: effects ? s.showProgress : "no",
    motion:
      effects ||
      [
        s.jobAssembly,
        s.jobEntrance,
        s.jobDeck,
        s.jobGlobe,
        s.jobTicker,
        s.jobLayers,
      ].includes("yes")
        ? s.motion
        : "no",
    pinWorkDetails: effects ? s.pinWorkDetails : "no",
    showProjectCursor: effects ? s.showProjectCursor : "no",
    smoothScroll: effects ? s.smoothScroll : "no",
    showTilt: effects ? s.showTilt : "no",
    availability: s.jobAvailability,
    unavailable: s.jobUnavailable,
    navContact: s.jobContact,
    navURL: "/contact",
    bio: s.jobBio,
    story: s.jobStory,
    defaultTopic: s.jobTopic,
    extraTopics: s.jobTopics,
    contactTitle: s.jobContactTitle,
    contactText: s.available === "yes" ? s.jobContactText : s.otherText,
    ctaPrimary: s.jobContact,
    ctaURL: "/contact",
    similarProject: s.jobContact,
    timelineLabel: s.jobProjectStatus,
    homeProjectLimit: s.jobProjectCount,
    seoTitle: [s.name, s.role].filter(Boolean).join(" · "),
    description: s.jobMeta,
    offlineText: s.otherText,
  };
}

function jobLayout(s: Row, lists: Content["lists"]) {
  const projectPaths = new Set(lists.projects.map((r) => "/work/" + r.slug));
  lists.skills = lists.skills.map((skill) =>
    skill.link?.startsWith("/work/") && !projectPaths.has(skill.link)
      ? { ...skill, link: "" }
      : skill,
  );
  lists.learning = lists.learning.filter(
    (item) => !item.link?.startsWith("/work/") || projectPaths.has(item.link),
  );
  const sections: Row[] = [];
  const navigation: Row[] = [];
  const add = (kind: string, title = "", eyebrow = "", link = "") => {
    sections.push({ id: "job-" + kind, kind, title, eyebrow });
    if (link) navigation.push({ id: "nav-" + kind, title: eyebrow, link });
  };
  add("hero");
  if (s.jobTicker === "yes") add("strip");
  if (lists.skills.length)
    add("skills", s.jobSkillsTitle, s.jobSkillsLabel, "/#skills");
  if (lists.projects.length)
    add("work", s.jobProjectsTitle, s.jobProjectsLabel, "/work");
  if (lists.timeline.length || lists.learning.length)
    add("journey", s.jobJourneyTitle, s.jobJourneyLabel, "/#journey");
  if (s.showBlog === "yes" && lists.posts.length) {
    add("blog", s.blogTitle, s.blogLabel, "/blog");
  }
  if (s.showCTA !== "no") add("contact");
  if (s.showUses === "yes")
    navigation.push({ id: "job-tools", title: s.toolsLabel, link: "/uses" });
  if (enabled(s, "/resume"))
    navigation.push({
      id: "job-resume",
      title: s.resumeLabel,
      link: "/resume",
    });
  lists.navigation = navigation;
  lists.sections = sections;
  lists.process = [];
  lists.testimonials = [];
  lists.faq = [];
  if (s.showGlobe !== "yes") lists.zones = [];
  if (s.showUses !== "yes") lists.tools = [];
  lists.footer = lists.footer
    .filter(
      (r) =>
        !["/#process", "#process", "/#services", "#services"].includes(r.link),
    )
    .map((r) =>
      r.link === "/work" && r.title === "Work"
        ? { ...r, title: s.jobProjectsLabel }
        : r,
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
  const s = publicSettings(data.settings);
  if (jobMode(s)) jobLayout(s, lists);
  else lists.learning = [];
  lists.zones = globeCities(lists.zones, s);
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
    Object.entries(introLimits).some(
      ([key, limit]) => (settings[key]?.length ?? 0) > limit,
    )
  )
    return false;
  if (
    settings.homePostLimit !== undefined &&
    !/^[1-6]$/.test(settings.homePostLimit)
  )
    return false;
  if (
    settings.portfolioMode !== undefined &&
    !["Job search", "Client work"].includes(settings.portfolioMode)
  )
    return false;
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
    if (
      records === undefined &&
      ["zones", "logos", "footer", "learning"].includes(k)
    )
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
