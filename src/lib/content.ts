/** Landing-page copy. Edit here, not inline in components. */

export const hero = {
  eyebrow: "An ETERNA build · TCM-inspired",
  title: "Tongue analysis, made simple.",
  lede: "In traditional Chinese medicine, the tongue is viewed as a map of the body’s organs. Reading it is one of the key steps of the TCM diagnostic process.",
  body: "Lingua Map brings that practice to your phone: take a photo, answer a few tailored questions, and receive a clear, educational report.",
  meta: [
    { label: "Input", value: "One tongue photo" },
    { label: "Time", value: "About 2 minutes" },
    { label: "Output", value: "Educational report" },
    { label: "Photos", value: "Never stored" },
  ],
} as const;

export const how = {
  index: "01",
  eyebrow: "How it works",
  title: "From one photo to a plain-language reading.",
  intro:
    "Lingua Map follows the same order a TCM practitioner does: look first, then ask. Each step is short and you can retake or go back at any point.",
  steps: [
    {
      code: "STEP 01",
      title: "Look",
      body: "Capture your tongue with a guided camera outline, or upload a photo. A quality check makes sure the image is clear enough to read, then the colour, coating, shape and moisture are noted.",
    },
    {
      code: "STEP 02",
      title: "Ask",
      body: "Answer a short intake, then a few follow-up questions chosen for you. They are picked to tell apart the patterns your tongue and answers point to, and never repeat what you have already told us.",
    },
    {
      code: "STEP 03",
      title: "Read",
      body: "Receive a structured report: the big picture, what each tongue feature could mean, your likely patterns, food and daily-life ideas, and when to see a practitioner.",
    },
  ],
} as const;

export const map = {
  index: "02",
  eyebrow: "The tongue map",
  title: "Each region of the tongue is read as a window onto an organ system.",
  intro:
    "This is the standard teaching map used in TCM inspection. It is a framework for reflection, not a medical scan, and different lineages draw it slightly differently.",
  zones: [
    { key: "tip", name: "Tip", organs: "Heart · Lung", note: "Redness here is traditionally linked to heat or unrest." },
    { key: "center", name: "Centre", organs: "Spleen · Stomach", note: "Coating and swelling relate to digestion and fluids." },
    { key: "sides", name: "Sides", organs: "Liver · Gallbladder", note: "Edges are read for stress, tension and flow." },
    { key: "root", name: "Root", organs: "Kidney · Bladder · Intestines", note: "The back of the tongue reflects the lower body." },
  ],
  caption: "Illustration of the standard teaching tongue map. Not a diagnostic image.",
} as const;

export const deliverables = {
  index: "03",
  eyebrow: "What you get",
  title: "A report you can actually read.",
  items: [
    "A care-plan summary with three concrete actions drawn from your own answers",
    "An interactive tongue map showing what was observed in each zone",
    "What each tongue feature could mean, with honest caveats about lighting and camera",
    "A deep dive on each pattern: how it shows up, why it develops, food and daily-life ideas",
    "Traditionally used treatments, clearly labelled as traditional and not prescriptions",
    "A glossary of TCM terms, sources, and when to see a practitioner",
  ],
} as const;

export const photoTips = {
  index: "04",
  eyebrow: "Taking the photo",
  title: "Four things that make the reading better.",
  tips: [
    "Use daylight or a lamp in front of your face. Avoid strong backlight.",
    "Extend your tongue fully and relax it; fill the on-screen outline.",
    "Skip filters, lipstick residue, and coloured foods or drinks beforehand.",
    "Hold steady for a sharp still frame, then complete the intake.",
  ],
} as const;

export const privacy = {
  index: "05",
  eyebrow: "Privacy and limits",
  title: "Built to be educational, and nothing more.",
  points: [
    "Your photo is sent to the analysis service for that request only. Lingua Map has no accounts and does not store photos.",
    "Your session lives in your browser tab and disappears when you close it.",
    "This is educational, TCM-inspired information. It is not a medical diagnosis, and it does not replace a licensed physician or qualified TCM practitioner.",
  ],
} as const;
