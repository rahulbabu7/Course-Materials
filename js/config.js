/**
 * ============================================================
 *  FACULTY CONFIGURATION
 * ============================================================
 *  All faculty-specific information lives in this one file.
 *  To personalise the portal for another faculty member, edit
 *  the values below (and replace the academic content inside
 *  the materials/ folder).
 *
 *  Optional fields: leave them as an empty string "" or an
 *  empty list [] and the matching section is hidden.
 *
 *  You do NOT need to edit this file to add subjects, branches,
 *  semesters or learning materials. Those live in materials/.
 * ============================================================
 */
window.FACULTY_CONFIG = {
  /* ---------- Website ---------- */
  siteTitle: "Rahul Babu | Learning Resources",
  welcomeMessage:
    "Welcome! Find notes, slides, assignments and question papers for all my subjects, organised by year, semester and module.",

  /* Academic year treated as "current". Older years appear in the Archive. */
  currentAcademicYear: "2026-2027",

  /* ---------- Theme ---------- */
  theme: {
    primary: "#1F3A5F", // Navy Blue
    accent: "#F2A900",  // Amber
    defaultMode: "light" // "light" | "dark" | "system"
  },

  /* ---------- Institution ---------- */
  college: {
    name: "Viswajyothi College of Engineering and Technology",
    shortName: "VJCET",
    website: "https://vjcet.org/",
    logo: "assets/college-logo.png",
    /* Shown if the logo file above is missing. */
    logoFallback: "assets/placeholder-logo.svg"
  },

  /* ---------- Faculty ---------- */
  faculty: {
    name: "Rahul Babu",
    designation: "Assistant Professor",
    department: "Department of Computer Science and Engineering",
    departmentShort: "CSE",
    photo: "assets/faculty-photo.jpg",
    /* Shown if the photo file above is missing. */
    photoFallback: "assets/placeholder-photo.svg",

    qualifications: ["M.Tech in Computer Science and Engineering"],
    teachingExperience: "6 Months",

    biography:
      "I am an Assistant Professor in the Department of Computer Science and Engineering at VJCET. I teach networking, web and mobile application development, and my interests lie in efficient AI and GPU programming. This portal brings together the learning materials for the subjects I handle.",

    expertise: ["Efficient AI", "Homelab"],
    researchInterests: ["GPU Programming", "Efficient AI"],

    /* Optional — each item: { title, venue, year, url } */
    publications: [],
    /* Optional — list of strings */
    achievements: [],

    contact: {
      email: "rahul@vjcet.org",
      phone: "8129565096" // optional
    },

    /* Optional — leave "" to hide */
    links: {
      linkedin: "",
      googleScholar: ""
    }
  }
};
