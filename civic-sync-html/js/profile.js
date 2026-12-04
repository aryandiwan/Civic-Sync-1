if (!requireLogin()) {
} else {
  const role = getRole();
  const issues = getIssues();
  const isAdmin = role === "admin";

  const open = issues.filter(function (i) {
    return i.status !== "Resolved";
  }).length;
  const resolved = issues.filter(function (i) {
    return i.status === "Resolved";
  }).length;

  document.getElementById("profileBody").className = isAdmin
    ? "page-profile role-admin"
    : "page-profile role-citizen";
  document.title = isAdmin
    ? "Civic Connect — Admin Profile"
    : "Civic Connect — Citizen Profile";

  document.getElementById("leftCitizen").classList.toggle("d-none", isAdmin);
  document.getElementById("leftAdmin").classList.toggle("d-none", !isAdmin);
  document.getElementById("profileCitizen").classList.toggle("d-none", isAdmin);
  document.getElementById("profileAdmin").classList.toggle("d-none", !isAdmin);

  document.getElementById("btnBack").href = isAdmin ? "admin.html" : "citizen.html";
  document.getElementById("btnBackText").textContent = isAdmin
    ? "Back to console"
    : "Back to dashboard";

  if (isAdmin) {
    renderAdminProfile(issues, open, resolved);
  } else {
    renderCitizenProfile(issues, open, resolved);
  }

  document.getElementById("btnLogout").onclick = function () {
    logout();
    window.location.href = "login.html";
  };

  function countByCategory(list) {
    const counts = {};
    list.forEach(function (issue) {
      counts[issue.category] = (counts[issue.category] || 0) + 1;
    });
    return counts;
  }

  function uniqueAreas(list) {
    const areas = {};
    list.forEach(function (issue) {
      const area = (issue.locationName || "").split(",")[0].trim();
      if (area) areas[area] = true;
    });
    return Object.keys(areas);
  }

  function latestIssue(list) {
    if (!list.length) return null;
    return list.slice().sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    })[0];
  }

  function renderCitizenProfile(issues, open, resolved) {
    document.getElementById("statTotal").textContent = issues.length;
    document.getElementById("statOpen").textContent = open;
    document.getElementById("statResolved").textContent = resolved;
    document.getElementById("leftCitizenReports").textContent = issues.length;
    document.getElementById("leftCitizenResolved").textContent = resolved;

    document.getElementById("citizenName").textContent = "Priya Sharma";
    document.getElementById("citizenUserId").textContent = "user";
    document.getElementById("citizenEmail").textContent = "priya.sharma@email.demo";
    document.getElementById("citizenPhone").textContent = "+91 98765 43210";
    document.getElementById("citizenWard").textContent = "Ward 12 — Russel Chowk";
    document.getElementById("citizenSince").textContent = "March 2026";

    const catCounts = countByCategory(issues);
    const catNames = Object.keys(catCounts);
    document.getElementById("citizenCategories").textContent = catNames.length
      ? catNames.join(", ")
      : "None yet";

    const areas = uniqueAreas(issues);
    document.getElementById("citizenAreas").textContent = areas.length
      ? areas.join(" · ")
      : "—";

    const chipsEl = document.getElementById("citizenChips");
    chipsEl.innerHTML = "";
    catNames.forEach(function (cat) {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.innerHTML = "<strong>" + catCounts[cat] + "</strong> " + cat;
      chipsEl.appendChild(chip);
    });

    const recent = latestIssue(issues);
    const recentEl = document.getElementById("citizenRecent");
    if (recent) {
      recentEl.innerHTML =
        "<strong>" +
        escapeHtml(recent.title) +
        "</strong><span>" +
        escapeHtml(recent.id) +
        " · " +
        escapeHtml(recent.status) +
        " · " +
        escapeHtml(recent.locationName) +
        "</span>";
    }
  }

  function renderAdminProfile(issues, open, resolved) {
    document.getElementById("adminStatTotal").textContent = issues.length;
    document.getElementById("adminStatOpen").textContent = open;
    document.getElementById("adminStatResolved").textContent = resolved;
    document.getElementById("leftAdminOpen").textContent = open;

    document.getElementById("adminName").textContent = "Rajesh Verma";
    document.getElementById("adminUserId").textContent = "admin";
    document.getElementById("adminEmployeeId").textContent = "ADM-JBP-001";
    document.getElementById("adminEmail").textContent = "rajesh.verma@civicconnect.gov";
    document.getElementById("adminDepartment").textContent =
      "Municipal Corporation — Jabalpur";
    document.getElementById("adminRoleTitle").textContent = "Operations Administrator";

    const highPriority = issues.filter(function (i) {
      return i.priority === "High" && i.status !== "Resolved";
    }).length;
    document.getElementById("adminHighPriority").textContent = highPriority;

    const mini = document.getElementById("adminDeptMini");
    mini.innerHTML = "";
    DEPARTMENTS.forEach(function (dept) {
      const count = issues.filter(function (i) {
        return i.department === dept && i.status !== "Resolved";
      }).length;
      const card = document.createElement("div");
      card.className = "dept-mini-card";
      card.innerHTML =
        '<div class="name">' + dept + '</div><div class="count">' + count + "</div>";
      mini.appendChild(card);
    });
  }

  function escapeHtml(text) {
    const d = document.createElement("div");
    d.textContent = text;
    return d.innerHTML;
  }
}
