// citizen.js - Citizen home page logic

if (!requireCitizen()) {
  // Page will redirect
} else {
  let issues = getIssues();
  let selectedId = issues[0] ? issues[0].id : null;
  let reportStep = 0;
  let draftLat = null;
  let draftLng = null;
  let draftPhoto = null;

  const issueListEl = document.getElementById("issueList");
  const totalCountEl = document.getElementById("totalCount");
  const trackingCard = document.getElementById("trackingCard");
  const timelineEl = document.getElementById("timeline");
  const reportSheet = document.getElementById("reportSheet");

  function renderList() {
    issues = getIssues();
    issueListEl.innerHTML = "";
    totalCountEl.textContent = issues.length + " total";

    issues.slice(0, 6).forEach(function (issue) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "issue-card" + (issue.id === selectedId ? " active" : "");
      
      const statusClass = "status-" + issue.status.toLowerCase().replace(" ", "");
      
      btn.innerHTML =
        '<div class="issue-header">' +
        '<span class="issue-category">' + escapeHtml(issue.category) + "</span>" +
        '<span class="issue-id">' + escapeHtml(issue.id) + "</span>" +
        "</div>" +
        '<div class="issue-title">' + escapeHtml(issue.title) + "</div>" +
        '<div class="issue-meta">' +
        '<span class="status-badge ' + statusClass + '">' + issue.status + "</span>" +
        '<span class="issue-location"><i class="bi bi-geo-alt"></i> ' + escapeHtml(issue.locationName) + "</span>" +
        "</div>";
      
      btn.onclick = function () {
        selectedId = issue.id;
        renderList();
        renderTimeline();
      };
      issueListEl.appendChild(btn);
    });

    if (!selectedId && issues[0]) selectedId = issues[0].id;
    renderTimeline();
  }

  function renderTimeline() {
    const issue = issues.find(function (i) {
      return i.id === selectedId;
    });
    if (!issue) {
      trackingCard.style.display = "none";
      return;
    }
    trackingCard.style.display = "block";
    timelineEl.innerHTML = "";

    const currentIndex = ISSUE_STEPS.indexOf(issue.status);

    ISSUE_STEPS.forEach(function (step, index) {
      const li = document.createElement("li");
      li.className = "timeline-item";
      const isDone = index < currentIndex;
      const isCurrent = index === currentIndex;
      
      if (isDone || isCurrent) {
        li.classList.add("done");
      }

      const timelineEntry = issue.timeline && issue.timeline[index];
      const dateStr = timelineEntry ? new Date(timelineEntry.at).toLocaleDateString() : "";

      const texts = {
        Submitted: "Your report has been received.",
        Acknowledged: "Department has seen your issue.",
        Assigned: "A field team has been assigned.",
        Resolved: "Issue marked as fixed.",
      };

      li.innerHTML =
        '<div class="timeline-dot">' +
        (isDone || isCurrent ? '<i class="bi bi-check-lg"></i>' : (index + 1)) +
        "</div>" +
        '<div class="timeline-content">' +
        '<div class="timeline-label">' + step + "</div>" +
        '<div class="timeline-date">' + dateStr + "</div>" +
        "</div>";
      timelineEl.appendChild(li);
    });
  }

  function escapeHtml(text) {
    const d = document.createElement("div");
    d.textContent = text;
    return d.innerHTML;
  }

  document.getElementById("btnDeleteIssue").onclick = function () {
    if (!selectedId) return;
    if (!confirm("Delete this report?")) return;
    issues = deleteIssue(selectedId);
    selectedId = issues[0] ? issues[0].id : null;
    renderList();
  };

  // Report sheet
  document.getElementById("btnOpenReport").onclick = function () {
    reportStep = 0;
    draftLat = null;
    draftLng = null;
    draftPhoto = null;
    document.getElementById("reportForm").reset();
    const preview = document.getElementById("photoPreview");
    const removeBtn = document.getElementById("btnRemovePhoto");
    if (preview) {
      preview.classList.add("d-none");
      preview.removeAttribute("src");
    }
    if (removeBtn) removeBtn.classList.add("d-none");
    const statusEl = document.getElementById("locationStatus");
    if (statusEl) {
      statusEl.textContent =
        "Uses your device GPS when allowed. If blocked, a sample Jabalpur location is used.";
    }
    updateReportSteps();
    reportSheet.classList.add("show");
  };

  document.getElementById("btnCloseSheet").onclick = function () {
    reportSheet.classList.remove("show");
  };

  function applySimulatedLocation() {
    const loc = randomJabalpurLocation();
    document.getElementById("reportLocation").value = loc.locationName;
    draftLat = loc.lat;
    draftLng = loc.lng;
    return loc;
  }

  document.getElementById("btnUseLocation").onclick = function () {
    const statusEl = document.getElementById("locationStatus");
    const btn = document.getElementById("btnUseLocation");
    btn.disabled = true;

    if (!navigator.geolocation) {
      const loc = applySimulatedLocation();
      if (statusEl) {
        statusEl.textContent = "GPS not supported. Using sample: " + loc.locationName;
      }
      btn.disabled = false;
      updateReportSteps();
      return;
    }

    if (statusEl) statusEl.textContent = "Getting your location… Allow GPS if asked.";

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        draftLat = pos.coords.latitude;
        draftLng = pos.coords.longitude;
        document.getElementById("reportLocation").value =
          "Near you (GPS: " +
          draftLat.toFixed(4) +
          ", " +
          draftLng.toFixed(4) +
          ")";
        if (statusEl) {
          statusEl.textContent = "Location captured from your device.";
        }
        btn.disabled = false;
        updateReportSteps();
      },
      function () {
        const loc = applySimulatedLocation();
        if (statusEl) {
          statusEl.textContent =
            "Could not get GPS (permission denied or unavailable). Using: " +
            loc.locationName;
        }
        btn.disabled = false;
        updateReportSteps();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  // Photo upload
  const photoInput = document.getElementById("reportPhotoInput");
  const btnPickPhoto = document.getElementById("btnPickPhoto");
  const photoPreview = document.getElementById("photoPreview");
  const btnRemovePhoto = document.getElementById("btnRemovePhoto");

  if (btnPickPhoto && photoInput) {
    btnPickPhoto.onclick = function () {
      photoInput.click();
    };
    photoInput.onchange = function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        alert("Please choose an image file.");
        return;
      }
      const reader = new FileReader();
      reader.onload = function () {
        draftPhoto = reader.result;
        photoPreview.src = draftPhoto;
        photoPreview.classList.remove("d-none");
        btnRemovePhoto.classList.remove("d-none");
        btnPickPhoto.textContent = "Change photo";
      };
      reader.readAsDataURL(file);
    };
  }

  if (btnRemovePhoto) {
    btnRemovePhoto.onclick = function () {
      draftPhoto = null;
      photoInput.value = "";
      photoPreview.classList.add("d-none");
      photoPreview.removeAttribute("src");
      btnRemovePhoto.classList.add("d-none");
      btnPickPhoto.innerHTML = '<i class="bi bi-camera"></i> Add photo';
    };
  }

  document.getElementById("reportCategory").onchange = function () {
    document.getElementById("routedDept").textContent = getDepartmentForCategory(
      document.getElementById("reportCategory").value,
    );
  };

  function ensureCoordinates() {
    if (draftLat === null || draftLng === null) {
      const loc = randomJabalpurLocation();
      if (!document.getElementById("reportLocation").value.trim()) {
        document.getElementById("reportLocation").value = loc.locationName;
      }
      draftLat = loc.lat;
      draftLng = loc.lng;
    }
  }

  function canGoNext() {
    if (reportStep === 0) {
      return (
        document.getElementById("reportTitle").value.trim().length > 3 &&
        document.getElementById("reportDescription").value.trim().length > 5
      );
    }
    if (reportStep === 1) {
      return document.getElementById("reportLocation").value.trim().length > 2;
    }
    return true;
  }

  function updateReportSteps() {
    document.querySelectorAll(".report-step").forEach(function (el) {
      const step = parseInt(el.getAttribute("data-step"), 10);
      el.classList.toggle("active", step === reportStep);
    });

    document.querySelectorAll(".step-item").forEach(function (item) {
      const step = parseInt(item.getAttribute("data-step"), 10);
      item.classList.remove("active", "done");
      if (step < reportStep) item.classList.add("done");
      if (step === reportStep) item.classList.add("active");
    });

    document.getElementById("btnPrevStep").disabled = reportStep === 0;
    document.getElementById("btnNextStep").classList.toggle("d-none", reportStep === 2);
    document.getElementById("btnSubmitReport").classList.toggle("d-none", reportStep !== 2);
    document.getElementById("btnNextStep").disabled = !canGoNext();

    if (reportStep === 2) {
      document.getElementById("routedDept").textContent = getDepartmentForCategory(
        document.getElementById("reportCategory").value,
      );
    }
  }

  document.getElementById("btnPrevStep").onclick = function () {
    if (reportStep > 0) {
      reportStep--;
      updateReportSteps();
    }
  };

  document.getElementById("btnNextStep").onclick = function () {
    if (!canGoNext()) {
      alert("Please fill in all required fields before continuing.");
      return;
    }
    if (reportStep === 1) {
      ensureCoordinates();
    }
    if (reportStep < 2) {
      reportStep++;
      updateReportSteps();
    }
  };

  // Re-enable Next button as user types
  ["reportTitle", "reportDescription", "reportLocation"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", updateReportSteps);
    }
  });

  document.getElementById("reportForm").onsubmit = function (e) {
    e.preventDefault();
    ensureCoordinates();

    const newIssue = createNewIssue({
      title: document.getElementById("reportTitle").value,
      description: document.getElementById("reportDescription").value,
      category: document.getElementById("reportCategory").value,
      locationName: document.getElementById("reportLocation").value,
      lat: draftLat,
      lng: draftLng,
      photoUrl: draftPhoto,
    });

    addIssue(newIssue);
    selectedId = newIssue.id;
    reportSheet.classList.remove("show");
    renderList();
  };

  renderList();
}
