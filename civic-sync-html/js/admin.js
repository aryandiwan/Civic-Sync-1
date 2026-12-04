// admin.js - Admin dashboard (map, kanban, charts, edit issues)

if (!requireAdmin()) {
  // redirects to login
} else {
  let issues = getIssues();
  let selectedIssue = null;
  let deptFilter = "All";
  let map = null;
  let markerLayer = null;
  let chartMonthly = null;
  let chartResolution = null;
  const modalEl = document.getElementById("issueModal");
  const tabTitles = {
    overview: "Overview",
    map: "Map view",
    tasks: "Tasks",
    analytics: "Analytics",
  };

  function showModal() {
    modalEl.classList.add("show");
    document.body.style.overflow = "hidden";
  }

  function hideModal() {
    modalEl.classList.remove("show");
    document.body.style.overflow = "";
  }

  document.getElementById("modalCloseBtn").onclick = hideModal;
  modalEl.onclick = function (e) {
    if (e.target === modalEl) hideModal();
  };

  function doLogout() {
    logout();
    window.location.href = "login.html";
  }
  document.getElementById("btnLogoutSidebar").onclick = doLogout;
  document.getElementById("btnLogoutMobile").onclick = doLogout;

  // Tab switching
  function showTab(name) {
    document.querySelectorAll(".admin-tab").forEach(function (el) {
      el.classList.add("d-none");
    });
    document.getElementById("tab-" + name).classList.remove("d-none");
    document.querySelectorAll(".admin-sidebar .nav-link").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-tab") === name);
    });
    const titleEl = document.getElementById("adminPageTitle");
    if (titleEl) titleEl.textContent = tabTitles[name] || name;
    const mobileTab = document.getElementById("mobileTab");
    if (mobileTab) mobileTab.value = name;
    if (name === "map") {
      setTimeout(function () {
        initMap();
        if (map) map.invalidateSize();
      }, 150);
    }
    if (name === "analytics") setTimeout(initCharts, 100);
  }

  document.querySelectorAll(".admin-sidebar .nav-link").forEach(function (link) {
    link.onclick = function (e) {
      e.preventDefault();
      showTab(link.getAttribute("data-tab"));
    };
  });
  document.getElementById("mobileTab").onchange = function () {
    showTab(this.value);
  };

  function getFiltered() {
    if (deptFilter === "All") return issues;
    return issues.filter(function (i) {
      return i.department === deptFilter;
    });
  }

  function renderOverview() {
    issues = getIssues();
    const open = issues.filter(function (i) {
      return i.status !== "Resolved";
    }).length;
    document.getElementById("metricOpen").textContent = open;

    const deptCards = document.getElementById("deptCards");
    deptCards.innerHTML = "";
    DEPARTMENTS.forEach(function (dept) {
      const count = issues.filter(function (i) {
        return i.department === dept && i.status !== "Resolved";
      }).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "dept-filter-btn" + (deptFilter === dept ? " active" : "");
      btn.setAttribute("data-dept", dept);
      btn.innerHTML =
        "<strong>" +
        dept +
        '</strong><span class="small">' +
        count +
        " open</span>";
      deptCards.appendChild(btn);
    });

    deptCards.querySelectorAll(".dept-filter-btn").forEach(function (btn) {
      btn.onclick = function () {
        const d = btn.getAttribute("data-dept");
        deptFilter = deptFilter === d ? "All" : d;
        renderOverview();
        if (map) refreshMap();
      };
    });

    const list = document.getElementById("adminIssueList");
    list.innerHTML = "";
    getFiltered().forEach(function (issue) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "admin-issue-btn";
      b.innerHTML =
        "<strong>" +
        issue.title +
        '</strong><span class="issue-meta-line">' +
        issue.locationName +
        ' <span class="status-pill">' +
        issue.status +
        "</span></span>";
      b.onclick = function () {
        openModal(issue);
      };
      list.appendChild(b);
    });
  }

  function renderKanban() {
    issues = getIssues();
    const kanban = document.getElementById("kanban");
    kanban.innerHTML = "";

    DEPARTMENTS.forEach(function (dept) {
      const box = document.createElement("div");
      box.className = "kanban-column";
      box.setAttribute("data-dept", dept);
      box.innerHTML = "<h6>" + dept + "</h6>";

      issues
        .filter(function (i) {
          return i.department === dept;
        })
        .forEach(function (issue) {
          const card = document.createElement("div");
          card.className = "kanban-card";
          card.draggable = true;
          card.innerHTML =
            "<strong>" +
            issue.title +
            '</strong><span class="text-muted">' +
            issue.status +
            "</span>";
          card.ondragstart = function (e) {
            e.dataTransfer.setData("text/plain", issue.id);
          };
          card.onclick = function () {
            openModal(issue);
          };
          box.appendChild(card);
        });

      box.ondragover = function (e) {
        e.preventDefault();
      };
      box.ondrop = function (e) {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain");
        const issue = issues.find(function (i) {
          return i.id === id;
        });
        if (issue) {
          issue.department = dept;
          updateIssue(issue);
          renderKanban();
          renderOverview();
        }
      };

      kanban.appendChild(box);
    });
  }

  function openModal(issue) {
    selectedIssue = issue;
    const photoHtml = issue.photoUrl
      ? '<div class="mb-2"><label class="form-label small">Photo</label><img src="' +
        issue.photoUrl +
        '" class="img-fluid rounded border" alt="Report photo" style="max-height:200px"></div>'
      : "";
    document.getElementById("modalBody").innerHTML =
      photoHtml +
      '<div><label class="form-label">Title</label><input class="form-control" id="mTitle" value="' +
      issue.title.replace(/"/g, "&quot;") +
      '"></div>' +
      '<div><label class="form-label">Description</label><textarea class="form-control" id="mDesc" rows="2">' +
      (issue.description || "") +
      "</textarea></div>" +
      '<div><label class="form-label">Status</label><select class="form-control" id="mStatus">' +
      ISSUE_STEPS.map(function (s) {
        return (
          '<option value="' +
          s +
          '"' +
          (s === issue.status ? " selected" : "") +
          ">" +
          s +
          "</option>"
        );
      }).join("") +
      "</select></div>" +
      '<div><label class="form-label">Department</label><select class="form-control" id="mDept">' +
      DEPARTMENTS.map(function (d) {
        return (
          '<option value="' +
          d +
          '"' +
          (d === issue.department ? " selected" : "") +
          ">" +
          d +
          "</option>"
        );
      }).join("") +
      "</select></div>";
    showModal();
  }

  document.getElementById("modalSave").onclick = function () {
    if (!selectedIssue) return;
    const oldStatus = selectedIssue.status;
    selectedIssue.title = document.getElementById("mTitle").value;
    selectedIssue.description = document.getElementById("mDesc").value;
    selectedIssue.status = document.getElementById("mStatus").value;
    selectedIssue.department = document.getElementById("mDept").value;
    if (selectedIssue.status !== oldStatus) {
      const last = selectedIssue.timeline[selectedIssue.timeline.length - 1];
      if (!last || last.label !== selectedIssue.status) {
        selectedIssue.timeline.push({
          label: selectedIssue.status,
          at: new Date().toISOString(),
        });
      }
    }
    updateIssue(selectedIssue);
    hideModal();
    renderAll();
  };

  document.getElementById("modalDelete").onclick = function () {
    if (!selectedIssue) return;
    if (!confirm("Delete this report?")) return;
    deleteIssue(selectedIssue.id);
    hideModal();
    selectedIssue = null;
    renderAll();
  };

  function initMap() {
    if (!map) {
      map = L.map("adminMap").setView([23.1765, 79.9452], 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "OpenStreetMap",
      }).addTo(map);
      markerLayer = L.layerGroup().addTo(map);
    }
    refreshMap();
  }

  function refreshMap() {
    if (!map || !markerLayer) return;
    markerLayer.clearLayers();
    const list = getFiltered();
    const bounds = [];

    list.forEach(function (issue) {
      const lat = Number(issue.lat);
      const lng = Number(issue.lng);
      if (isNaN(lat) || isNaN(lng)) return;

      const isResolved = issue.status === "Resolved";
      const color = isResolved ? "#4d9450" : "#c45c5c";

      const marker = L.circleMarker([lat, lng], {
        radius: 10,
        fillColor: color,
        color: "#ffffff",
        weight: 2,
        fillOpacity: 0.9,
      });

      let popup =
        "<b>" +
        issue.title +
        "</b><br><span class='badge bg-secondary'>" +
        issue.status +
        "</span><br>" +
        issue.locationName +
        "<br><small>" +
        issue.category +
        " · " +
        issue.department +
        "</small>";

      if (issue.photoUrl) {
        popup +=
          '<br><img src="' +
          issue.photoUrl +
          '" style="max-width:180px;margin-top:6px;border-radius:8px" alt="photo">';
      }

      marker.bindPopup(popup);
      markerLayer.addLayer(marker);
      bounds.push([lat, lng]);
    });

    if (bounds.length === 1) {
      map.setView(bounds[0], 15);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40] });
    } else {
      map.setView([23.1765, 79.9452], 13);
    }
  }

  function initCharts() {
    if (chartMonthly) chartMonthly.destroy();
    if (chartResolution) chartResolution.destroy();
    chartMonthly = new Chart(document.getElementById("chartMonthly"), {
      type: "bar",
      data: {
        labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
        datasets: [
          {
            label: "Reports",
            data: [8, 11, 14, 9],
            backgroundColor: "#4d9450",
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
    chartResolution = new Chart(document.getElementById("chartResolution"), {
      type: "bar",
      data: {
        labels: DEPARTMENTS,
        datasets: [
          {
            label: "Hours",
            data: [18, 36, 24],
            backgroundColor: "#0f2410",
          },
        ],
      },
      options: { responsive: true, maintainAspectRatio: false },
    });
  }

  function renderAll() {
    renderOverview();
    renderKanban();
    if (map) refreshMap();
  }

  renderAll();
  showTab("overview");
}
