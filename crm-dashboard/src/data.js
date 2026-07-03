export const meta = {
  total: 3134,
  period: "2026-03-27 → 2026-06-27",
  segment: "B2C",
  type: "All Leads"
};

// Premium deep palette — beautiful on white/light panels
export const sourceData = [
  { name: "Facebook / Meta",      value: 2058, color: "#1d4ed8" },   // royal blue
  { name: "JustDial",             value: 741,  color: "#0369a1" },   // ocean blue
  { name: "Instagram",            value: 186,  color: "#9d174d" },   // deep rose
  { name: "Manual",               value: 50,   color: "#5b21b6" },   // deep violet
  { name: "Inbound Call",         value: 33,   color: "#065f46" },   // deep emerald
  { name: "Facebook / Meta Ads",  value: 17,   color: "#92400e" },   // deep amber
  { name: "WhatsApp",             value: 14,   color: "#9a3412" },   // deep orange
  { name: "Website",              value: 10,   color: "#155e75" },   // deep cyan
  { name: "Referral",             value: 9,    color: "#831843" },   // deep pink
  { name: "Google Ads",           value: 7,    color: "#3f6212" },   // deep lime
  { name: "LinkedIn",             value: 5,    color: "#1e3a8a" },   // deep navy
  { name: "Others",               value: 4,    color: "#713f12" },   // deep brown
];

export const courseData = [
  { name: "Other",                                                      value: 844, color: "#9a3412" },
  { name: "Not Interested",                                             value: 438, color: "#334155" },
  { name: "AI-Integrated Data Analytics\n(Power BI, Python, SQL, VBA)", value: 194, color: "#0369a1" },
  { name: "AI Business Automation\n+ Digital Marketing",                value: 189, color: "#9d174d" },
  { name: "Data Analytics",                                             value: 101, color: "#065f46" },
  { name: "Python Programming",                                         value: 87,  color: "#92400e" },
  { name: "Power BI Mastery",                                           value: 74,  color: "#1d4ed8" },
  { name: "Full Stack Development",                                     value: 63,  color: "#5b21b6" },
  { name: "Digital Marketing",                                          value: 58,  color: "#155e75" },
  { name: "Machine Learning",                                           value: 45,  color: "#831843" },
  { name: "SQL & Database",                                             value: 30,  color: "#3f6212" },
  { name: "Tally + GST",                                               value: 11,  color: "#713f12" },
];

export const statusData = [
  { name: "Consumed",     value: 810, color: "#0369a1" },
  { name: "Walkin",       value: 530, color: "#065f46" },
  { name: "FUP Done",     value: 620, color: "#92400e" },
  { name: "Prospect",     value: 490, color: "#5b21b6" },
  { name: "Registration", value: 360, color: "#9d174d" },
  { name: "Closed",       value: 324, color: "#9a3412" },
];

export const monthlyTrend = [
  { month: "Mar", leads: 480,  converted: 120 },
  { month: "Apr", leads: 920,  converted: 230 },
  { month: "May", leads: 1050, converted: 280 },
  { month: "Jun", leads: 684,  converted: 195 },
];

export const conversionFunnel = [
  { stage: "All Leads",    value: 3134, pct: 100  },
  { stage: "Consumed",     value: 810,  pct: 25.8 },
  { stage: "Walkin",       value: 530,  pct: 16.9 },
  { stage: "Prospect",     value: 490,  pct: 15.6 },
  { stage: "Registration", value: 360,  pct: 11.5 },
  { stage: "Closed",       value: 324,  pct: 10.3 },
];
