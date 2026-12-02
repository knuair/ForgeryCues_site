"use strict";

const settings = window.projectResources || {};
const serviceNames = { github: "GitHub", arxiv: "arXiv", youtube: "YouTube" };
for (const placeholder of document.querySelectorAll("[data-resource]")) {
  const key = placeholder.dataset.resource;
  let url;
  try {
    url = new URL(settings[key]);
  } catch {
    url = null;
  }
  if (url && url.protocol === "https:") {
    const link = document.createElement("a");
    link.className = "action";
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", serviceNames[key] + (key === "github" ? " repository" : key === "youtube" ? " video" : " preprint"));
    link.append(...placeholder.childNodes);
    placeholder.replaceWith(link);
  } else {
    placeholder.title = serviceNames[key] + " link coming soon";
  }
}
document.querySelector("#venue").textContent = settings.publication || "AAAI 2027";
const byline = document.querySelector("#byline");
const names = (settings.authors || "Anonymous Authors").split(",").map(name => name.trim()).filter(Boolean);
byline.replaceChildren();
names.forEach((name, index) => {
  if (index) byline.append(", ");
  const author = document.createElement("span");
  author.textContent = name;
  if (name === settings.correspondingAuthor) {
    const mark = document.createElement("sup");
    mark.textContent = "†";
    author.append(mark);
  }
  byline.append(author);
});
document.querySelector("#correspondence").hidden = !names.includes(settings.correspondingAuthor);
const affiliation = document.querySelector("#affiliation");
affiliation.textContent = settings.affiliation || "";
affiliation.hidden = !affiliation.textContent;

let sample = "a";
const samples = Array.from(document.querySelectorAll(".thumb"));
const mapMode = document.querySelector("#map-mode");
const mapNames = { ours: "Our patch–text similarity prediction", baseline: "VLAForge prediction", mask: "Ground-truth manipulation mask" };
function updateViewer() {
  const letter = sample.toUpperCase();
  const mode = mapMode.value;
  const input = document.querySelector("#input-frame");
  const output = document.querySelector("#output-frame");
  input.src = "./assets/img/frame-" + sample + "-input.webp";
  input.alt = "Manipulated input frame, sample " + letter;
  output.src = "./assets/img/frame-" + sample + "-" + mode + ".webp";
  output.alt = mapNames[mode] + ", sample " + letter;
  document.querySelector("#sample-count").textContent = "Sample " + letter + " / D";
  document.querySelector("#viewer-live").textContent = "Sample " + letter + ". " + mapNames[mode] + ".";
  samples.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.sample === sample)));
}
for (const button of samples) {
  button.addEventListener("click", () => {
    sample = button.dataset.sample;
    updateViewer();
  });
}
mapMode.addEventListener("change", updateViewer);

const modal = document.querySelector("#figure-dialog");
for (const figure of document.querySelectorAll("[data-figure]")) {
  figure.addEventListener("click", event => {
    if (!modal.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const img = figure.querySelector("img");
    const fullImage = document.querySelector("#dialog-img");
    fullImage.src = img.src;
    fullImage.alt = img.alt;
    document.querySelector("#dialog-title").textContent = figure.parentNode.querySelector("figcaption strong").textContent.replace(/\.$/, "");
    document.querySelector("#figure-pdf").href = figure.href;
    modal.showModal();
    document.querySelector("#close-dialog").focus();
  });
}
document.querySelector("#close-dialog").addEventListener("click", () => modal.close());
modal.addEventListener("click", event => {
  const bounds = modal.getBoundingClientRect();
  if (event.target === modal && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) modal.close();
});
