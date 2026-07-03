// Deterministic mock lead generator for Merida Tech Minds CRM dashboard

const names = [
  "Aarav Sharma", "Priya Patel", "Rahul Verma", "Sneha Reddy", "Amit Kumar",
  "Ananya Sen", "Vikram Singh", "Pooja Hegde", "Rohan Joshi", "Divya Nair",
  "Siddharth Rao", "Kriti Jain", "Aditya Mishra", "Neha Gupta", "Sanjay Dutt",
  "Ritu Phogat", "Manish Pandey", "Swati Bose", "Abhishek Roy", "Meera Krishnan",
  "Rajesh Khanna", "Deepika Padukone", "Ranbir Kapoor", "Alia Bhatt", "Varun Dhawan",
  "Sara Ali Khan", "Kartik Aaryan", "Kiara Advani", "Sidharth Malhotra", "Shraddha Kapoor",
  "Arjun Kapoor", "Parineeti Chopra", "Ayushmann Khurrana", "Bhumi Pednekar", "Rajkummar Rao",
  "Nushrratt Bharuccha", "Vicky Kaushal", "Katrina Kaif", "Ranveer Singh", "Anushka Sharma",
  "John Abraham", "Jacqueline Fernandez", "Disha Patani", "Tiger Shroff", "Kriti Sanon",
  "Sonam Kapoor", "Kareena Kapoor", "Saif Ali Khan", "Karisma Kapoor", "Madhuri Dixit",
  "Akshay Kumar", "Salman Khan", "Shah Rukh Khan", "Aamir Khan", "Hrithik Roshan",
  "Dev Patel", "Freida Pinto", "Priyanka Chopra", "Nick Jonas", "Zayn Malik",
  "Gaurav Mukhi", "Rishabh Pant", "Hardik Pandya", "Jasprit Bumrah", "Shikhar Dhawan",
  "Ishant Sharma", "Kedar Jadhav", "Vijay Shankar", "Dinesh Karthik", "Yuzvendra Chahal"
];

const sourceWeights = [
  { value: "Facebook / Meta", weight: 2058 },
  { value: "JustDial", weight: 741 },
  { value: "Instagram", weight: 186 },
  { value: "Manual", weight: 50 },
  { value: "Inbound Call", weight: 33 },
  { value: "Facebook / Meta Ads", weight: 17 },
  { value: "WhatsApp", weight: 14 },
  { value: "Website", weight: 10 },
  { value: "Referral", weight: 9 },
  { value: "Google Ads", weight: 7 },
  { value: "LinkedIn", weight: 5 },
  { value: "Others", weight: 4 },
];

const courseWeights = [
  { value: "AI-Integrated Data Analytics\n(Power BI, Python, SQL, VBA)", weight: 194 },
  { value: "AI Business Automation\n+ Digital Marketing", weight: 189 },
  { value: "Data Analytics", weight: 101 },
  { value: "Python Programming", weight: 87 },
  { value: "Power BI Mastery", weight: 74 },
  { value: "Full Stack Development", weight: 63 },
  { value: "Digital Marketing", weight: 58 },
  { value: "Machine Learning", weight: 45 },
  { value: "SQL & Database", weight: 30 },
  { value: "Tally + GST", weight: 11 },
  { value: "Other", weight: 844 },
  { value: "Not Interested", weight: 438 },
];

const statusWeights = [
  { value: "Consumed", weight: 810 },
  { value: "Walkin", weight: 530 },
  { value: "FUP Done", weight: 620 },
  { value: "Prospect", weight: 490 },
  { value: "Registration", weight: 360 },
  { value: "Closed", weight: 324 },
];

const notesPool = {
  "Consumed": [
    "Called, course details shared on WhatsApp.",
    "Interested, asked to call back on the weekend.",
    "Looking for weekday offline classes.",
    "Enquired about fees structure and duration.",
    "Needs a Python basics refresher session."
  ],
  "Walkin": [
    "Visited center, attended a demo session in Room 3.",
    "Discussed career opportunities and placement help.",
    "Brought parents for fee structure discussion.",
    "Verified classroom setup and lab facilities.",
    "Highly interested in the AI Analytics syllabus."
  ],
  "FUP Done": [
    "Called, requested a callback next Monday.",
    "Sending the updated Python/BI curriculum.",
    "Discussing partial payment plan options.",
    "Looking for morning 8 AM batch slots.",
    "Shared alumni placement records link."
  ],
  "Prospect": [
    "Highly interested, background matches analytics roles.",
    "Wants to join by mid of next month.",
    "Requested demo video link for SQL modules.",
    "Strong technical background, wants AI integration.",
    "Wants to switch career from core support to data analytics."
  ],
  "Registration": [
    "Registration token amount paid.",
    "Form submitted, batch starts on 5th July.",
    "Enrolled in weekend AI-Integrated Analytics batch.",
    "Welcome email and portal credentials sent.",
    "Enrolled in Digital Marketing & Automation."
  ],
  "Closed": [
    "Course fee paid in full, onboarding done.",
    "Attending regular weekday batch, feedback is good.",
    "Successfully converted from Facebook lead source.",
    "Joined AI Business Automation batch.",
    "Active student, portal access configured."
  ]
};

const counselors = [
  "Neha Sharma",
  "Vikram Malhotra",
  "Priya Iyer",
  "Amit Sen",
  "Ananya Roy",
  "Rajesh Verma",
  "Siddharth Rao",
  "Divya Nair",
  "Sneha Reddy",
  "Aditya Mishra",
  "Rohan Joshi",
  "Kriti Jain"
];

// Seed-based pseudo-random number generator to keep data identical on reload
let seed = 12345;
function random() {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

function getWeightedItem(weights, randVal) {
  const totalWeight = weights.reduce((sum, w) => sum + w.weight, 0);
  let target = randVal * totalWeight;
  let runningSum = 0;
  for (const w of weights) {
    runningSum += w.weight;
    if (target <= runningSum) return w.value;
  }
  return weights[weights.length - 1].value;
}

export function generateMockLeads(count = 10257) {
  // Reset seed for consistency
  seed = 54321;
  const leads = [];

  for (let i = 0; i < count; i++) {
    const id = `MTM-2026-${1000 + i}`;
    
    // Name
    const nameIndex = Math.floor(random() * names.length);
    const name = names[nameIndex];
    
    // Email / Phone
    const emailName = name.toLowerCase().replace(/\s+/g, ".");
    const email = `${emailName}@example.com`;
    const phoneDigit = Math.floor(10000 + random() * 90000);
    const phone = `+91 98765 ${phoneDigit}`;

    // Source, Course, Status based on weights
    const source = getWeightedItem(sourceWeights, random());
    const status = getWeightedItem(statusWeights, random());
    
    // If status is closed or registered, ensure they have a real course (not "Not Interested")
    let course = getWeightedItem(courseWeights, random());
    if ((status === "Closed" || status === "Registration") && course === "Not Interested") {
      // Pick a valid course instead
      const activeCourses = courseWeights.filter(w => w.value !== "Not Interested" && w.value !== "Other");
      course = activeCourses[Math.floor(random() * activeCourses.length)].value;
    } else if (status === "Prospect" && course === "Not Interested") {
      course = "Other";
    }

    // Counselor / Employee assignment
    const employee = counselors[Math.floor(random() * counselors.length)];

    // Segment: 70% B2C, 30% B2B
    const segment = (random() > 0.3) ? "B2C" : "B2B";

    // Notes
    const notesList = notesPool[status];
    const notes = notesList[Math.floor(random() * notesList.length)];

    // Date (distributed between Mar 27 and Jun 27, 2026)
    // 92 days total
    const dayOffset = Math.floor(random() * 92);
    const startDate = new Date(2026, 2, 27); // Mar 27
    startDate.setDate(startDate.getDate() + dayOffset);
    const dateStr = startDate.toISOString().split("T")[0];

    leads.push({
      id,
      date: dateStr,
      name,
      email,
      phone,
      source,
      course,
      status,
      employee,
      segment,
      notes
    });
  }

  // Sort by date descending
  return leads.sort((a, b) => new Date(b.date) - new Date(a.date));
}
