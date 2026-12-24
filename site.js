(() => {
  "use strict";
  const select = (query, parent = document) => parent.querySelector(query);
  const selectAll = (query, parent = document) => Array.from(parent.querySelectorAll(query));

  const driveCase = {
    name: "Belt-drive retrofit", category: "Mechanical", taskId: "V23-A04",
    model: "GPT-6 Astra", tool: "FreeCAD", source: "Figure 12",
    brief: "Retrofit the supplied drive base with an adjustable belt transmission and protective guard. The independent judge tested shaft-center distances from 245 to 275 mm and measured a minimum guard clearance of 6 mm.",
    views: [
      { label: "Submitted assembly", src: "assets/hero/belt-drive-assembly.webp", role: "Submitted native assembly", alt: "GPT-6 Astra's belt-drive assembly with a yellow protective guard, adjustable carriage and blue motor." },
      { label: "Native inspection", src: "assets/hero/belt-drive-inspection.webp", role: "Independent native inspection", alt: "Inspection view exposing two pulleys and the belt path inside the drive guard, with the adjustable base below." },
      { label: "Engineering drawing", src: "assets/paper/belt-drawing-light.webp", role: "Submitted engineering drawing · section detail", alt: "Dimensioned engineering drawing with front and sectional views of the belt drive." }
    ]
  };
  const outletCase = {
    name: "Retaining terrace and access ramp", domain: "Civil Engineering", taskId: "V23-C02",
    model: "GPT-6.1 Sol", tool: "FreeCAD", source: "Figure 13",
    brief: "Connect the terrace drain to an accessible outfall while preserving the maintenance route. In the complete submission, the surrounding soil obstructs the discharge channel.",
    views: [
      { label: "Terrain hidden", src: "assets/examples/outlet-exposed.webp", role: "Native inspection · soil hidden", alt: "The outlet pipe and the V-shaped channel are visible with surrounding soil hidden." },
      { label: "Terrain restored", src: "assets/examples/outlet-assembled.webp", role: "Native inspection · assembled state", alt: "The surrounding soil blocks the V-shaped channel, preventing the drain from discharging." }
    ]
  };

  const dialog = select("#detail-dialog");
  const viewButtons = select("#detail-views");
  let currentCase, detailView;
  function setDetailView(index) {
    detailView = index;
    const view = currentCase.views[index];
    const image = select("#detail-image");
    image.src = view.src;
    image.alt = view.alt;
    select("#detail-role").textContent = view.role;
    const credit = select("#detail-view-source");
    credit.textContent = view.source || "";
    if (view.creditUrl) {
      const link = document.createElement("a");
      link.href = view.creditUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = credit.textContent;
      credit.replaceChildren(link);
    }
    select("#view-full-image").href = view.src;
    select("#detail-source").textContent = `Assignment in ${currentCase.source}`;
    selectAll("button", viewButtons).forEach((button, position) => button.setAttribute("aria-pressed", String(position === index)));
  }
  function openCase(item, initialView = 0) {
    currentCase = item;
    select("#detail-meta").textContent = `${item.taskId} / ${item.domain || item.category}`;
    select("#detail-name").textContent = item.name;
    select("#detail-byline").textContent = `${item.model} · ${item.tool}`;
    select("#detail-brief").textContent = item.brief || [item.objective, item.constraint].join(" ");
    const original = select("#original-brief");
    const text = window.CADFLOW_BRIEFS[item.taskId];
    original.open = false;
    original.hidden = !text;
    if (text) {
      const language = item.taskId === "cf_0006" ? "zh" : "en";
      select("#brief-language").textContent = language === "zh" ? "中文" : "English";
      const brief = select("#brief-text");
      brief.lang = language;
      brief.textContent = text;
      const download = select("#download-brief");
      download.href = `assets/briefs/${item.taskId}.md`;
      download.download = `${item.taskId}.md`;
    }
    viewButtons.replaceChildren();
    item.views.forEach((view, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = view.label;
      button.addEventListener("click", () => setDetailView(index));
      viewButtons.append(button);
    });
    setDetailView(initialView);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  selectAll("[data-drive-view]").forEach(button => {
    button.addEventListener("click", () => openCase(driveCase, Number(button.dataset.driveView)));
  });
  selectAll("[data-outlet-view]").forEach(button => {
    button.addEventListener("click", () => openCase(outletCase, Number(button.dataset.outletView)));
  });
  dialog.addEventListener("keydown", event => {
    const direction = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (direction && currentCase && !event.target.closest("#original-brief")) {
      event.preventDefault();
      const total = currentCase.views.length;
      setDetailView((detailView + direction + total) % total);
      if (viewButtons.contains(document.activeElement)) viewButtons.children[detailView].focus();
    }
  });
  selectAll("dialog").forEach(element => {
    select(".close-dialog", element).addEventListener("click", () => element.close());
    element.addEventListener("click", event => {
      if (event.target !== element) return;
      const bounds = element.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) element.close();
    });
  });

  const examples = window.CADFLOW_EXAMPLES || [];
  const domainLabels = { Mechanical: "Mechanical", Architecture: "Architecture", Civil: "Civil", Plant: "Facilities", Electronics: "Electrical" };
  const order = ["probe-guide", "apartment", "power-board", "footbridge", "energy-plant", "guide-drum"];
  const ordered = examples.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const grid = select("#case-grid");
  for (const item of ordered) {
    const button = document.createElement("button");
    const view = item.views[0];
    button.type = "button";
    button.className = "case-card";
    button.dataset.domain = domainLabels[item.category].toLowerCase();
    button.setAttribute("aria-label", `Read the assignment brief for ${item.name}`);
    button.setAttribute("aria-haspopup", "dialog");
    button.innerHTML = `<span class="case-plate"><img src="${view.src}" alt="" loading="lazy"></span>
      <span class="case-footer"><span class="case-field">${domainLabels[item.category]}</span><span class="case-name">${item.name}</span><span class="case-objective">${item.objective}</span></span>`;
    button.addEventListener("click", () => openCase(item));
    grid.append(button);
  }

  function downloadText(text, name, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  select("#download-brief").addEventListener("click", event => {
    event.preventDefault();
    downloadText(window.CADFLOW_BRIEFS[currentCase.taskId], `${currentCase.taskId}.md`, "text/markdown;charset=utf-8");
  });
  select('a[download][href="assets/cadflow.bib"]').addEventListener("click", event => {
    event.preventDefault();
    downloadText(select("#citation-text").textContent.trim() + "\n", "cadflow.bib", "application/x-bibtex;charset=utf-8");
  });

  function selectCitation() {
    const range = document.createRange();
    range.selectNodeContents(select("#citation-text"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    return selection;
  }
  select("#copy-citation").addEventListener("click", async () => {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(select("#citation-text").textContent.trim());
        copied = true;
      } catch { /* The selection fallback also works when opened from disk. */ }
    }
    if (!copied) {
      const selection = selectCitation();
      copied = document.execCommand("copy");
      if (copied) selection.removeAllRanges();
    }
    select("#copy-status").textContent = copied ? "BibTeX copied." : "Citation selected. Use your device’s copy command.";
  });

  const nav = select("#main-menu");
  const toggle = select("#menu-toggle");
  function setMenu(open) {
    select(".masthead").classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    select("use", toggle).setAttribute("href", open ? "#i-x" : "#i-menu");
    if (open) select("a", nav).focus({ preventScroll: true });
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (toggle.getAttribute("aria-expanded") === "true" && !event.composedPath().includes(select(".masthead"))) setMenu(false);
  });
  const navLinks = selectAll("a", nav);
  const sections = navLinks.map(link => select(link.hash));
  let scheduled = false;
  function updateNavigation() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const active = atBottom ? sections.at(-1) : sections.filter(section => section.getBoundingClientRect().top <= 110).pop();
    navLinks.forEach(link => {
      if (active && link.hash === `#${active.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    scheduled = false;
  }
  function scheduleNavigationUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateNavigation);
  }
  window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("resize", scheduleNavigationUpdate);
  updateNavigation();
})();
