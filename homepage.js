/* Homepage-only enhancement. Navigation, app links and analytics stay in site.js. */
document.addEventListener("DOMContentLoaded", () => {
  if (!document.querySelector(".site-nav-toggle")) {
    document.documentElement.classList.remove("home-nav-enhanced");
  }
  const form = document.querySelector(".home-refresh .refresh-zip-form");
  if (!form) return;
  const input = form.querySelector('[name="zip"]');
  const error = document.getElementById("home-zip-error");

  input.addEventListener("invalid", (event) => {
    event.preventDefault();
    input.setAttribute("aria-invalid", "true");
    error.textContent = "Enter a five-digit ZIP code, such as 08096.";
    error.hidden = false;
    input.focus();
  });
  input.addEventListener("input", () => {
    input.removeAttribute("aria-invalid");
    error.hidden = true;
    error.textContent = "";
  });
  form.addEventListener("submit", () => {
    // Keep the existing event name, without collecting ZIP or ZIP prefix.
    // Allow the browser's native GET submission to the existing estimator.
    if (typeof trackSiteEvent === "function") {
      trackSiteEvent("homepage_zip_submit", { page_path: window.location.pathname });
    }
  });
});
