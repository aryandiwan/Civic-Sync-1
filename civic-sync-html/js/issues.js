/**
 * issues.js - Load, save, add, update, delete reports (localStorage)
 */

const ISSUES_KEY = "civic-issues";

function loadIssues() {
  const saved = localStorage.getItem(ISSUES_KEY);
  if (saved) {
    try {
      const list = JSON.parse(saved);
      if (Array.isArray(list) && list.length > 0) return list;
    } catch (e) {
      console.warn("Could not read saved issues, using samples.");
    }
  }
  saveIssues(INITIAL_ISSUES);
  return INITIAL_ISSUES.slice();
}

function saveIssues(issues) {
  localStorage.setItem(ISSUES_KEY, JSON.stringify(issues));
}

function getIssues() {
  return loadIssues();
}

function addIssue(issue) {
  const issues = getIssues();
  issues.unshift(issue);
  saveIssues(issues);
  return issue;
}

function updateIssue(updated) {
  const issues = getIssues();
  const index = issues.findIndex((i) => i.id === updated.id);
  if (index >= 0) {
    issues[index] = updated;
    saveIssues(issues);
  }
  return updated;
}

function deleteIssue(id) {
  const issues = getIssues().filter((i) => i.id !== id);
  saveIssues(issues);
  return issues;
}

function createNewIssue({
  title,
  description,
  category,
  locationName,
  lat,
  lng,
  photoUrl,
}) {
  const now = new Date().toISOString();
  const id = "ISS-" + Math.floor(Math.random() * 900 + 100);
  return {
    id,
    title: title.trim(),
    description: description.trim(),
    category,
    status: "Submitted",
    priority: "Medium",
    department: getDepartmentForCategory(category),
    locationName: locationName.trim(),
    lat: Number(lat),
    lng: Number(lng),
    photoUrl: photoUrl || null,
    createdAt: now,
    timeline: [{ label: "Submitted", at: now }],
  };
}

function randomJabalpurLocation() {
  const loc =
    JABALPUR_LOCATIONS[Math.floor(Math.random() * JABALPUR_LOCATIONS.length)];
  return {
    locationName: loc.name + ", Jabalpur",
    lat: loc.lat,
    lng: loc.lng,
  };
}
