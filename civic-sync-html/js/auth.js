/**
 * auth.js - Login state saved in the browser (localStorage)
 */

const ROLE_KEY = "civic-role";

function getRole() {
  return localStorage.getItem(ROLE_KEY);
}

function setRole(role) {
  if (role) {
    localStorage.setItem(ROLE_KEY, role);
  } else {
    localStorage.removeItem(ROLE_KEY);
  }
}

function loginAsCitizen() {
  setRole("citizen");
}

function loginAsAdmin() {
  setRole("admin");
}

function logout() {
  setRole(null);
}

/** Redirect if user is not logged in */
function requireLogin() {
  if (!getRole()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

/** Citizen pages only */
function requireCitizen() {
  if (!requireLogin()) return false;
  if (getRole() !== "citizen") {
    window.location.href = getRole() === "admin" ? "admin.html" : "login.html";
    return false;
  }
  return true;
}

/** Admin pages only */
function requireAdmin() {
  if (!requireLogin()) return false;
  if (getRole() !== "admin") {
    window.location.href = getRole() === "citizen" ? "citizen.html" : "login.html";
    return false;
  }
  return true;
}
