const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const navClose = document.querySelector(".site-nav-close");
const loader = document.querySelector(".site-loader");
const loaderSlides = Array.from(document.querySelectorAll(".loader-slide"));
const navigationEntries = performance.getEntriesByType("navigation");
const isReload = navigationEntries[0]?.type === "reload";
const hasSeenLoader = sessionStorage.getItem("frame-loader-seen") === "true";
const currentPath = window.location.pathname.replace(/\/$/, "/index.html");
const referrerUrl = document.referrer ? new URL(document.referrer) : null;
const referrerPath = referrerUrl ? referrerUrl.pathname.replace(/\/$/, "/index.html") : "";
const isHomePage = /(^|\/)index\.html$/.test(currentPath);
const cameFromOtherLocalPage = Boolean(
  referrerUrl &&
    referrerUrl.origin === window.location.origin &&
    referrerPath &&
    referrerPath !== currentPath
);
const shouldPlayLoader = Boolean(
  loader && loaderSlides.length && (isReload || !hasSeenLoader || (isHomePage && cameFromOtherLocalPage))
);
const loaderExitIndex = loaderSlides.length ? loaderSlides.length - 1 : 0;

if (shouldPlayLoader) {
  document.body.classList.add("is-loading");
} else if (loader) {
  loader.classList.add("is-hidden");
}

let activeSlide = 0;
let loaderTicker;

function advanceLoader() {
  if (!loaderSlides.length) return;

  loaderSlides[activeSlide].classList.remove("is-active");
  activeSlide = (activeSlide + 1) % loaderSlides.length;
  loaderSlides[activeSlide].classList.add("is-active");
}

function closeLoader() {
  if (!loader) return;

  window.clearInterval(loaderTicker);
  loaderSlides.forEach((slide, index) => {
    const isExitTarget = index === loaderExitIndex;
    slide.classList.toggle("is-active", isExitTarget);
    slide.classList.toggle("is-exit-target", isExitTarget);
  });
  loader.classList.add("is-exiting");
  window.setTimeout(() => {
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }, 980);
}

if (shouldPlayLoader) {
  loaderTicker = window.setInterval(advanceLoader, 520);
  window.addEventListener("load", () => {
    window.setTimeout(() => {
      closeLoader();
      sessionStorage.setItem("frame-loader-seen", "true");
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 2400);
  });
}

if (toggle && header) {
  toggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  navClose?.addEventListener("click", () => {
    header.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      header.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        if (!entry.target.classList.contains("image-band-cinematic")) {
          observer.unobserve(entry.target);
        }
      } else if (entry.target.classList.contains("image-band-cinematic")) {
        entry.target.classList.remove("is-visible");
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
