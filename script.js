document.querySelectorAll("[data-compare]").forEach((frame) => {
  const range = frame.querySelector(".compare-range");
  if (!range) return;
  const updateComparison = () => {
    const value = Number(range.value);
    frame.style.setProperty("--split", `${value}%`);
    range.setAttribute("aria-valuetext", `${value}% content, ${100 - value}% stylized result`);
  };
  range.addEventListener("input", updateComparison);
  updateComparison();
});

const navLinks = [...document.querySelectorAll(".topbar nav a")];
const sections = navLinks.map((link) => document.querySelector(link.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window && sections.length) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${visible.target.id}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-30% 0px -62%", threshold: [0, .15, .5] });
  sections.forEach((section) => observer.observe(section));
}

const backToTop = document.querySelector("[data-back-to-top]");
function updateBackToTop() {
  backToTop?.classList.toggle("is-visible", window.scrollY > 420);
}
window.addEventListener("scroll", updateBackToTop, { passive: true });
backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

updateBackToTop();

const copyBibtexButton = document.querySelector("[data-copy-bibtex]");
const bibtexEntry = document.querySelector("#bibtex-entry");
const copyStatus = document.querySelector("#copy-status");

copyBibtexButton?.addEventListener("click", async () => {
  if (!bibtexEntry) return;
  const text = bibtexEntry.value.trim();
  try {
    await navigator.clipboard.writeText(text);
    copyBibtexButton.textContent = "Copied!";
    if (copyStatus) copyStatus.textContent = "BibTeX copied to clipboard.";
    window.setTimeout(() => {
      copyBibtexButton.textContent = "Copy BibTeX";
      if (copyStatus) copyStatus.textContent = "";
    }, 1800);
  } catch {
    if (copyStatus) copyStatus.textContent = "Copy failed. Select the citation text manually.";
  }
});
