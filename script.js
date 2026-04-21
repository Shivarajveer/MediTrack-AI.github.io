/* MediTrack AI landing page interactions (no dependencies). */

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

function qs(sel, parent = document) {
  return parent.querySelector(sel);
}
function qsa(sel, parent = document) {
  return Array.from(parent.querySelectorAll(sel));
}

// Footer year
const yearEl = qs("[data-year]");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Header elevation on scroll
const header = qs("[data-elevates]");
function updateHeader() {
  if (!header) return;
  header.classList.toggle("is-elevated", window.scrollY > 6);
}
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Mobile nav toggle
const toggle = qs(".nav__toggle");
const menu = qs("#navMenu");
function setMenuOpen(open) {
  if (!toggle || !menu) return;
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  menu.classList.toggle("is-open", open);
}
if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    setMenuOpen(open);
  });

  // Close when clicking a link
  qsa("a", menu).forEach((a) => {
    a.addEventListener("click", () => setMenuOpen(false));
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (!menu.classList.contains("is-open")) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    const clickedInside = menu.contains(target) || toggle.contains(target);
    if (!clickedInside) setMenuOpen(false);
  });

  // Close on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenuOpen(false);
  });
}

// Scroll-based reveal
const revealEls = qsa(".reveal");
if (!prefersReducedMotion && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    },
    { threshold: 0.18 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// Subtle card tilt (desktop only)
const tiltCards = qsa("[data-tilt]");
if (!prefersReducedMotion && tiltCards.length) {
  const max = 6; // deg
  tiltCards.forEach((card) => {
    let raf = 0;
    function onMove(e) {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rx = Math.max(-1, Math.min(1, -dy)) * max;
      const ry = Math.max(-1, Math.min(1, dx)) * max;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `translateY(-4px) scale(1.01) rotateX(${rx}deg) rotateY(${ry}deg)`;
      });
    }
    function onLeave() {
      cancelAnimationFrame(raf);
      card.style.transform = "";
    }
    card.addEventListener("mousemove", onMove);
    card.addEventListener("mouseleave", onLeave);
  });
}

// Modal (Watch Demo)
const modal = qs("[data-modal]");
const openModalBtn = qs("[data-open-modal]");
const closeModalBtn = qs("[data-close-modal]");

function openModal() {
  if (!(modal instanceof HTMLDialogElement)) return;
  if (modal.open) return;
  modal.showModal();
}
function closeModal() {
  if (!(modal instanceof HTMLDialogElement)) return;
  if (!modal.open) return;
  modal.close();
}

if (openModalBtn) openModalBtn.addEventListener("click", openModal);
if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);

if (modal instanceof HTMLDialogElement) {
  modal.addEventListener("click", (e) => {
    // click outside panel closes
    const panel = qs(".modal__panel", modal);
    if (!panel) return;
    const target = e.target;
    if (!(target instanceof Node)) return;
    if (!panel.contains(target)) closeModal();
  });
  modal.addEventListener("cancel", (e) => {
    // Ensure consistent close behavior
    e.preventDefault();
    closeModal();
  });
}

// Carousel
const track = qs("[data-carousel-track]");
const btnPrev = qs("[data-carousel-prev]");
const btnNext = qs("[data-carousel-next]");
const dotsWrap = qs("[data-carousel-dots]");

function initCarousel() {
  if (!track || !dotsWrap) return;
  const slides = qsa(".shot", track);
  if (!slides.length) return;
  let index = 0;

  // Dots
  dotsWrap.innerHTML = "";
  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.type = "button";
    d.className = "dotBtn";
    d.setAttribute("aria-label", `Go to slide ${i + 1}`);
    d.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(d);
    return d;
  });

  function render() {
    track.style.transform = `translateX(${index * -100}%)`;
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
  }

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    render();
  }

  if (btnPrev) btnPrev.addEventListener("click", () => goTo(index - 1));
  if (btnNext) btnNext.addEventListener("click", () => goTo(index + 1));

  // Touch swipe
  let startX = 0;
  let dx = 0;
  let touching = false;

  function onStart(e) {
    if (prefersReducedMotion) return;
    touching = true;
    dx = 0;
    startX = e.touches[0].clientX;
  }
  function onMove(e) {
    if (!touching) return;
    dx = e.touches[0].clientX - startX;
  }
  function onEnd() {
    if (!touching) return;
    touching = false;
    if (Math.abs(dx) > 45) goTo(index + (dx < 0 ? 1 : -1));
  }

  const frame = track.closest(".carousel__frame");
  if (frame) {
    frame.addEventListener("touchstart", onStart, { passive: true });
    frame.addEventListener("touchmove", onMove, { passive: true });
    frame.addEventListener("touchend", onEnd);
    frame.addEventListener("touchcancel", onEnd);
  }

  render();
}

initCarousel();

