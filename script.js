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

document.querySelectorAll(".showcase-reference-cue, .comparison-tile-input:nth-child(2)").forEach((reference) => {
  const image = reference.querySelector("img");
  if (!image) return;
  const orientation = Number(image.getAttribute("height")) > Number(image.getAttribute("width")) ? "portrait" : "landscape";
  reference.dataset.referenceOrientation = orientation;
});

document.querySelectorAll("[data-showcase]").forEach((showcase) => {
  const scenes = [...showcase.querySelectorAll("[data-showcase-panel]")];
  if (!scenes.length) return;
  const primaryScene = scenes[0];
  const cases = scenes.flatMap((scene) => [...scene.querySelectorAll(":scope > .showcase-case")]);
  scenes.forEach((scene) => scene.querySelector(":scope > h3")?.remove());
  scenes.slice(1).forEach((scene) => scene.remove());

  const landscapes = [];
  const portraits = [];

  cases.forEach((panel) => {
    const image = panel.querySelector(".showcase-content-layer img");
    if (!image) return;
    const orientation = Number(image.getAttribute("height")) > Number(image.getAttribute("width")) ? "portrait" : "landscape";
    panel.dataset.orientation = orientation;
    (orientation === "portrait" ? portraits : landscapes).push(panel);
  });

  const createRow = (layout) => {
    const row = document.createElement("div");
    row.className = `showcase-orientation-group showcase-orientation-${layout}`;
    row.dataset.layout = layout;
    primaryScene.append(row);
    return row;
  };

  while (landscapes.length >= 2 && portraits.length >= 2) {
    const row = createRow("mixed");
    row.append(landscapes.shift(), landscapes.shift(), portraits.shift(), portraits.shift());
  }

  if (landscapes.length === 1 && portraits.length >= 3) {
    const row = createRow("mixed-last");
    row.append(landscapes.shift(), portraits.shift(), portraits.shift(), portraits.shift());
  }

  while (landscapes.length) {
    const row = createRow("landscape");
    row.append(...landscapes.splice(0, 2));
  }

  while (portraits.length) {
    const row = createRow("portrait");
    row.append(...portraits.splice(0, 4));
  }

  showcase.classList.add("is-enhanced");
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
