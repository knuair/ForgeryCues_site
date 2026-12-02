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

const tables = {
  datasets: {
    title: "Cross-dataset generalization",
    video: {
      columns: ["Method", "CDF-v2", "DFDC", "DFD"],
      rows: [["RepDFD", "89.9", "81.0", "95.1"], ["VLAForge†", "94.8", "86.8", "96.3"], ["Ours", "95.5", "88.9", "97.2"]],
      note: "Selected methods from Table 2. † Reproduced using official code under consistent settings."
    },
    frame: {
      columns: ["Method", "CDF-v1", "CDF-v2", "DFDC", "DFD", "Avg."],
      rows: [["RepDFD", "83.0", "80.0", "77.3", "85.8", "81.5"], ["VLAForge†", "89.2", "89.8", "84.6", "92.3", "89.0"], ["Ours", "92.6", "89.8", "86.7", "93.3", "90.6"]],
      note: "Selected methods from Table 1. † Reproduced using official code under consistent settings."
    }
  },
  generators: {
    title: "Cross-generator generalization",
    video: {
      columns: ["Method", "VQGAN", "StyleGAN-XL", "SiT", "DiT", "PixArt"],
      rows: [["RepDFD", "85.0", "86.3", "69.3", "58.9", "94.8"], ["VLAForge", "99.1", "96.9", "84.0", "80.3", "99.3"], ["Ours", "100", "100", "96.4", "94.1", "100"]],
      note: "Table 3. Video-level AUC on the DF40 full-face synthesis subset."
    },
    frame: {
      columns: ["Method", "VQGAN", "StyleGAN-XL", "SiT", "DiT", "PixArt"],
      rows: [["RepDFD", "80.5", "82.2", "58.2", "58.7", "88.5"], ["VLAForge", "97.3", "96.9", "76.0", "70.0", "97.9"], ["Ours", "99.7", "98.9", "82.3", "77.7", "99.1"]],
      note: "Table 3. Frame-level AUC on the DF40 full-face synthesis subset."
    }
  },
  prompts: {
    title: "Fixed and refined prompts",
    video: {
      columns: ["Prompt type", "CDF-v2", "DFDC", "DFD"],
      rows: [["Fixed prompts", "93.3", "87.3", "97.1"], ["Refined prompts", "95.5", "88.9", "97.2"]],
      note: "Table 5. Refining the prompts improves video-level AUC by 2.2 points on CDF-v2, 1.6 on DFDC, and 0.1 on DFD."
    }
  }
};
let activeTable = "datasets";
const tabButtons = Array.from(document.querySelectorAll("[data-table]"));
const level = document.querySelector("#level");
function makeCell(tag, value, scope) {
  const el = document.createElement(tag);
  el.textContent = value;
  if (scope) el.scope = scope;
  return el;
}
function drawTable() {
  const group = tables[activeTable];
  const kind = group.frame ? level.value : "video";
  const data = group[kind];
  const table = document.querySelector("#bench-table");
  const heading = document.querySelector("#bench-title");
  const caption = table.caption;
  document.querySelector(".level-control").hidden = !group.frame;
  document.querySelector("#bench-panel").setAttribute("aria-labelledby", "tab-" + activeTable);
  heading.textContent = group.title;
  caption.textContent = group.title + ", " + kind + "-level AUC";
  const headRow = document.createElement("tr");
  headRow.append(...data.columns.map(value => makeCell("th", value, "col")));
  table.tHead.replaceChildren(headRow);
  const rows = data.rows.map((values, index) => {
    const row = document.createElement("tr");
    if (index === data.rows.length - 1) row.className = "ours";
    row.append(makeCell("th", values[0], "row"), ...values.slice(1).map(value => makeCell("td", value)));
    return row;
  });
  table.tBodies[0].replaceChildren(...rows);
  document.querySelector("#table-note").textContent = data.note;
  for (const button of tabButtons) {
    const selected = activeTable === button.dataset.table;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
  }
}
tabButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    activeTable = button.dataset.table;
    drawTable();
  });
  button.addEventListener("keydown", event => {
    const next = { ArrowRight: (index + 1) % 3, ArrowLeft: (index + 2) % 3, Home: 0, End: 2 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabButtons[next].focus();
    tabButtons[next].click();
  });
});
level.addEventListener("change", drawTable);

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
