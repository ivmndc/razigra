/* ---------- JEZIK ----------
   Tekstovi koje pravi skripta (za čitače ekrana), na jeziku stranice. */

const EN = document.documentElement.lang === "en";
const TEXT = EN
  ? { openMenu: "Open menu", closeMenu: "Close menu", gallery: "Gallery", openImage: (i, n) => `Open image ${i} of ${n}`,
      close: "Close gallery", prev: "Previous image", next: "Next image" }
  : { openMenu: "Otvori meni", closeMenu: "Zatvori meni", gallery: "Galerija", openImage: (i, n) => `Otvori sliku ${i} od ${n}`,
      close: "Zatvori galeriju", prev: "Prethodna slika", next: "Sledeća slika" };


/* ---------- MOBILNI MENI ---------- */

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const desktopQuery = window.matchMedia("(min-width: 48em)");   // isto kao u CSS-u

function setMenu(isOpen) {
  siteNav.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);

  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? TEXT.closeMenu : TEXT.openMenu);
  menuToggle.textContent = isOpen ? "✕" : "☰";
}

// Stranice bez menija (npr. 404) ovo preskaču
if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    setMenu(!siteNav.classList.contains("is-open"));
  });

  // Zatvori meni kad se izabere sekcija
  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  // Klik na zamućenu pozadinu zatvara meni
  siteNav.addEventListener("click", (event) => {
    if (event.target === siteNav) setMenu(false);
  });

  // Esc zatvara meni
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) setMenu(false);
  });

  // Prelazak na desktop raspored resetuje meni
  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) setMenu(false);
  });
}


/* ---------- TAMNA TEMA ----------
   Tema je već postavljena malom skriptom u <head> (da ne trepne).
   Ovde je samo dugme: menja temu i pamti izbor u browseru. */

const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');

function showTheme(theme) {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) themeToggle.setAttribute("aria-pressed", theme === "dark");
  if (themeColor) themeColor.content = theme === "dark" ? "#151515" : "#eeeeee";
}

showTheme(document.documentElement.dataset.theme || "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch (e) {}
    showTheme(next);
  });
}


/* ---------- HEADER: linija ispod kad se skroluje ---------- */

const header = document.querySelector(".site-header");

function updateHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();


/* ---------- SPOLJNI LINKOVI ----------
   Svaki link ka drugom sajtu se sam otvara u novom tabu,
   pa u HTML-u možeš da pišeš samo <a href="https://...">Ime</a>. */

document.querySelectorAll('a[href^="http"]').forEach((link) => {
  if (link.hostname.endsWith("razigra.org")) return;
  link.target = "_blank";
  link.rel = "noopener";
});


/* ---------- TAP NA TELEFONU ----------
   Safari na iPhone-u ne prikazuje :active (boju na tap) bez ovoga. */

document.addEventListener("touchstart", () => {}, { passive: true });


/* ---------- GALERIJA PREKO CELOG EKRANA ----------
   U HTML-u samo ređaj <img> unutar <div class="gallery">,
   ostalo (dugmići, prikaz preko ekrana) se pravi ovde. */

document.querySelectorAll(".gallery").forEach((gallery) => {
  const images = [...gallery.querySelectorAll("img")];
  if (!images.length) return;

  // Svaka slika postaje dugme (radi i mišem, i tastaturom, i tapom)
  images.forEach((img, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-item";
    button.setAttribute("aria-label", TEXT.openImage(index + 1, images.length));
    img.replaceWith(button);
    button.append(img);
    button.addEventListener("click", () => open(index));
  });

  // Prikaz preko celog ekrana
  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", TEXT.gallery);
  dialog.innerHTML = `
    <div class="lightbox-track"></div>
    <button type="button" class="keycap pink-cap lightbox-close" aria-label="${TEXT.close}">
      <span class="keycap-top">✕</span>
    </button>
    <div class="lightbox-controls">
      <button type="button" class="keycap blue-cap" data-step="-1" aria-label="${TEXT.prev}">
        <span class="keycap-top">←</span>
      </button>
      <p class="lightbox-count" aria-live="polite"></p>
      <button type="button" class="keycap blue-cap" data-step="1" aria-label="${TEXT.next}">
        <span class="keycap-top">→</span>
      </button>
    </div>`;
  document.body.append(dialog);

  const track = dialog.querySelector(".lightbox-track");

  images.forEach((img) => {
    const slide = document.createElement("figure");
    slide.className = "lightbox-slide";
    const copy = img.cloneNode();
    copy.removeAttribute("width");
    copy.removeAttribute("height");
    slide.append(copy);
    track.append(slide);
  });

  const count = dialog.querySelector(".lightbox-count");
  const current = () => Math.round(track.scrollLeft / track.clientWidth);

  function updateCount() {
    count.textContent = `${current() + 1} / ${images.length}`;
  }

  function open(index) {
    dialog.showModal();
    document.body.classList.add("lightbox-open");
    track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
    updateCount();
  }

  function go(step) {
    const next = Math.min(Math.max(current() + step, 0), images.length - 1);
    track.scrollTo({ left: next * track.clientWidth });
  }

  track.addEventListener("scroll", updateCount, { passive: true });

  dialog.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => go(Number(button.dataset.step)));
  });

  dialog.querySelector(".lightbox-close").addEventListener("click", () => dialog.close());

  // Klik pored slike (na zamućenu pozadinu) zatvara
  track.addEventListener("click", (event) => {
    if (event.target.tagName !== "IMG") dialog.close();
  });

  // Strelice na tastaturi; Esc zatvara sam <dialog>
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  });

  dialog.addEventListener("close", () => {
    document.body.classList.remove("lightbox-open");
  });
});
