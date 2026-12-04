/**
 * data.js - Sample data and helper functions (easy to read, no frameworks)
 */

// Steps shown on the citizen "Track status" timeline
const ISSUE_STEPS = ["Submitted", "Acknowledged", "Assigned", "Resolved"];

// Jabalpur locations for sample reports
const JABALPUR_LOCATIONS = [
  { name: "Russel Chowk", lat: 23.1666, lng: 79.9334 },
  { name: "Wright Town", lat: 23.1685, lng: 79.9439 },
  { name: "Napier Town", lat: 23.1763, lng: 79.9551 },
  { name: "Civil Lines", lat: 23.1798, lng: 79.9361 },
];

// Which department gets which type of issue (auto-routing)
function getDepartmentForCategory(category) {
  if (category === "Trash") return "Sanitation";
  if (category === "Pothole" || category === "Water Leak") return "Public Works";
  if (category === "Streetlight") return "Electrical";
  return "Public Works";
}

// Starting sample reports (used only if nothing saved in browser yet)
const INITIAL_ISSUES = [
  {
    id: "ISS-001",
    title: "Overflowing garbage near park entrance",
    category: "Trash",
    status: "Assigned",
    priority: "High",
    department: "Sanitation",
    locationName: "Russel Chowk, Jabalpur",
    lat: 23.1666,
    lng: 79.9334,
    createdAt: "2026-03-10T08:30:00Z",
    description:
      "Garbage bins near the central park at Russel Chowk are overflowing and attracting stray animals.",
    timeline: [
      { label: "Submitted", at: "2026-03-10T08:30:00Z" },
      { label: "Acknowledged", at: "2026-03-10T09:00:00Z" },
      { label: "Assigned", at: "2026-03-10T10:00:00Z" },
    ],
  },
  {
    id: "ISS-002",
    title: "Streetlight not working on main road",
    category: "Streetlight",
    status: "Acknowledged",
    priority: "Medium",
    department: "Electrical",
    locationName: "Wright Town, Jabalpur",
    lat: 23.1685,
    lng: 79.9439,
    createdAt: "2026-03-09T18:45:00Z",
    description:
      "Two streetlights are not functioning near the Wright Town community hall.",
    timeline: [
      { label: "Submitted", at: "2026-03-09T18:45:00Z" },
      { label: "Acknowledged", at: "2026-03-09T19:10:00Z" },
    ],
  },
  {
    id: "ISS-003",
    title: "Potholes after recent rain",
    category: "Pothole",
    status: "Submitted",
    priority: "High",
    department: "Public Works",
    locationName: "Napier Town, Jabalpur",
    lat: 23.1763,
    lng: 79.9551,
    createdAt: "2026-03-12T07:15:00Z",
    description:
      "Multiple potholes on the main market road in Napier Town after heavy rainfall.",
    timeline: [{ label: "Submitted", at: "2026-03-12T07:15:00Z" }],
  },
  {
    id: "ISS-004",
    title: "Water leakage near residential block",
    category: "Water Leak",
    status: "Resolved",
    priority: "Medium",
    department: "Public Works",
    locationName: "Civil Lines, Jabalpur",
    lat: 23.1798,
    lng: 79.9361,
    createdAt: "2026-03-05T11:00:00Z",
    description: "Underground pipe leakage near Civil Lines community garden.",
    timeline: [
      { label: "Submitted", at: "2026-03-05T11:00:00Z" },
      { label: "Acknowledged", at: "2026-03-05T12:00:00Z" },
      { label: "Assigned", at: "2026-03-05T13:00:00Z" },
      { label: "Resolved", at: "2026-03-06T09:30:00Z" },
    ],
  },
];

const DEPARTMENTS = ["Sanitation", "Public Works", "Electrical"];
