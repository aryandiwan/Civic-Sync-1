document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const userId = document.getElementById("userId").value.trim();
  const password = document.getElementById("password").value;
  const errorBox = document.getElementById("loginError");
  const errorText = document.getElementById("loginErrorText");

  errorBox.classList.remove("visible");

  if (userId === "admin" && password === "123") {
    loginAsAdmin();
    window.location.href = "admin.html";
    return;
  }

  if (userId === "user" && password === "123") {
    loginAsCitizen();
    window.location.href = "citizen.html";
    return;
  }

  errorText.textContent = "Invalid user ID or password.";
  errorBox.classList.add("visible");
});
