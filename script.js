/* ---------- MOBILE MENU ---------- */

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const desktopQuery = window.matchMedia("(min-width: 40em)");

function setMenu(isOpen) {
  siteNav.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);

  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );
  menuToggle.textContent = isOpen ? "✕" : "☰";
}

menuToggle.addEventListener("click", () => {
  setMenu(!siteNav.classList.contains("is-open"));
});

// Close the menu after selecting a section
siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

// Click on the blurred background closes the menu
siteNav.addEventListener("click", (event) => {
  if (event.target === siteNav) setMenu(false);
});

// Escape closes the menu
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

// Switching to the desktop layout resets the menu
desktopQuery.addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

/* ---------- LOGO: the R on the keycap changes on hover ---------- */

const logo = document.querySelector(".logo");
const logoChar = document.querySelector(".logo-char");

const LOGO_DEFAULT = "R";
const LOGO_CHARS = ["*", ":)", ":0", "?!", "!!", "&"];   // add or change as you like (max 3 characters each)

let logoIndex = 0;

function showNextLogoChar() {
  // In order. For random instead:
  // logoChar.textContent = LOGO_CHARS[Math.floor(Math.random() * LOGO_CHARS.length)];
  logoChar.textContent = LOGO_CHARS[logoIndex];
  logoIndex = (logoIndex + 1) % LOGO_CHARS.length;
}

function resetLogoChar() {
  logoChar.textContent = LOGO_DEFAULT;
}

logo.addEventListener("mouseenter", showNextLogoChar);
logo.addEventListener("mouseleave", resetLogoChar);

// Keyboard users: only when focus came from the keyboard, not from a mouse click
logo.addEventListener("focus", () => {
  if (logo.matches(":focus-visible")) showNextLogoChar();
});
logo.addEventListener("blur", resetLogoChar);