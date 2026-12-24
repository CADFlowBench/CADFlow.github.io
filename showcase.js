(() => {
  "use strict";
  const cases = window.CADFLOW_SHOWCASE;
  const root = document.querySelector(".showcase-browser");
  if (!root || !cases?.length) return;
  const grid = root.querySelector(".works-grid");
  const search = root.querySelector("#work-search");
  const modelFilter = root.querySelector("#work-model");
  const filmsOnly = root.querySelector("#work-films");
  const fieldPicker = root.querySelector(".showcase-domains");
  const more = root.querySelector(".work-more");
  const collapse = root.querySelector(".work-collapse");
  const count = root.querySelector(".showcase-count");
  const dialog = document.querySelector("#work-dialog");
  const panes = [...dialog.querySelectorAll(".work-pane")];
  const compare = dialog.querySelector(".work-compare");
  const modelNames = [...new Set(cases.flatMap(c => c.variants.map(v => v.model)))].sort();
  const fields = ["Mechanical", "Architecture", "Civil", "Facilities", "Electrical"];
  const highlights = ["cf_0001", "cf_0078", "cf_0118", "cf_0095", "cf_0104", "cf_0060", "cf_0115", "cf_0107", "cf_0073"];
  const order = new Map(highlights.map((id, i) => [id, i]));
  const narrow = matchMedia("(max-width: 760px)");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const pageSize = () => narrow.matches ? 6 : 9;
  let field = "";
  let limit = pageSize();
  let matches = cases;
  let current;
  let selected = [];
  let trigger;
  const totals = document.querySelector("#showcase-totals");
  const totalWorks = cases.reduce((sum, c) => sum + c.variants.length, 0);
  totals.textContent = totalWorks + " submissions by " + modelNames.length + " models across " + cases.length + " assignments";
  modelNames.forEach(name => modelFilter.add(new Option(name, name)));

  const canPreview = matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)");
  const preview = document.createElement("video");
  preview.muted = true;
  preview.loop = true;
  preview.playsInline = true;
  preview.setAttribute("aria-hidden", "true");
  preview.addEventListener("playing", () => preview.classList.add("playing"));
  function stopPreview() {
    if (!preview.isConnected) return;
    preview.pause();
    preview.classList.remove("playing");
    preview.removeAttribute("src");
    preview.load();
    preview.remove();
  }
  canPreview.addEventListener("change", stopPreview);

  function featured(c) {
    if (modelFilter.value) return c.variants.find(v => v.model === modelFilter.value);
    return c.variants.find(v => v.film) || c.variants[0];
  }

  function card(c) {
    const v = featured(c);
    const link = document.createElement("a");
    link.className = "submitted-work";
    link.href = v.image;
    link.target = "_blank";
    link.rel = "noopener";
    link.dataset.task = c.sourceId;
    link.dataset.case = c.id;
    link.dataset.field = c.field;
    link.setAttribute("aria-haspopup", "dialog");
    link.innerHTML = '<span class="submitted-img"><img loading="lazy" alt=""></span><span class="work-caption"><span class="work-field"></span><span class="submitted-name"></span><small></small></span>';
    link.querySelector("img").src = v.poster || v.image;
    link.querySelector(".submitted-name").textContent = c.title;
    link.querySelector(".work-field").textContent = c.field;
    link.querySelector("small").textContent = v.model + " · " + c.variants.length + " models";
    if (v.film) {
      const icon = document.createElement("span");
      icon.className = "work-format";
      icon.textContent = "360° film";
      const stage = link.querySelector(".submitted-img");
      stage.append(icon);
      link.addEventListener("pointerenter", event => {
        if (!canPreview.matches || event.pointerType !== "mouse" || dialog.open) return;
        if ([...document.querySelectorAll("video")].some(video => !video.paused)) return;
        stage.insertBefore(preview, icon);
        preview.src = "assets/submissions/" + v.film + ".mp4";
        preview.play().catch(() => {
          if (preview.parentNode === stage && preview.paused) stopPreview();
        });
      });
      link.addEventListener("pointerleave", stopPreview);
    }
    return link;
  }

  function updateFilters() {
    stopPreview();
    limit = pageSize();
    const query = search.value.trim().toLocaleLowerCase();
    const eligible = cases.filter(c => {
      const v = featured(c);
      return v && (!filmsOnly.checked || v.film) &&
        (!query || [c.title, c.fullTitle, c.id, c.sourceId].join(" ").toLocaleLowerCase().includes(query));
    });
    matches = eligible.filter(c => !field || c.field === field);
    if (!modelFilter.value) {
      matches.sort((a,b) => (order.get(a.id) ?? highlights.length) - (order.get(b.id) ?? highlights.length));
    }
    fieldPicker.querySelectorAll("button").forEach(button => {
      const key = button.dataset.field;
      button.setAttribute("aria-pressed", String(key === field));
      button.querySelector("span").textContent = key ? eligible.filter(c => c.field === key).length : eligible.length;
    });
    grid.replaceChildren(...matches.slice(0, limit).map(card));
    updateCount();
  }
  function updateCount() {
    const shown = Math.min(limit, matches.length);
    count.textContent = matches.length ? shown + " of " + matches.length + " assignments" : "No matching assignments. Try another title, model, or domain.";
    more.hidden = shown >= matches.length;
    collapse.hidden = shown <= pageSize();
    more.textContent = "Show " + Math.min(pageSize(), matches.length - shown) + " more assignments ↓";
  }
  for (const key of ["", ...fields]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.field = key;
    button.textContent = key || "All domains";
    button.append(document.createElement("span"));
    button.addEventListener("click", () => { field = key; updateFilters(); });
    fieldPicker.append(button);
  }
  modelFilter.addEventListener("change", updateFilters);
  filmsOnly.addEventListener("change", updateFilters);
  narrow.addEventListener("change", () => {
    if (limit <= 9 && !dialog.open) updateFilters();
    else updateCount();
  });
  search.addEventListener("input", updateFilters);
  more.addEventListener("click", () => {
    const added = matches.slice(limit, limit + pageSize()).map(card);
    grid.append(...added);
    limit += pageSize();
    updateCount();
    added[0]?.focus({ preventScroll: true });
  });
  collapse.addEventListener("click", () => {
    stopPreview();
    limit = pageSize();
    while (grid.childElementCount > limit) grid.lastElementChild.remove();
    updateCount();
    grid.firstElementChild?.focus({ preventScroll: true });
    root.scrollIntoView({ block: "start" });
  });

  function resetVideo(pane) {
    const video = pane.querySelector("video");
    video.pause();
    if (video.hasAttribute("src")) { video.removeAttribute("src"); video.load(); }
    video.hidden = true;
    pane.querySelector("img").hidden = false;
  }
  function display(paneIndex, film = false) {
    const pane = panes[paneIndex];
    const v = current.variants[selected[paneIndex]];
    resetVideo(pane);
    pane.hidden = !v;
    if (!v) return;
    const image = pane.querySelector("img");
    const video = pane.querySelector("video");
    const selector = pane.querySelector("select");
    selector.replaceChildren(...current.variants.map((item, index) => new Option(item.model, String(index))));
    selector.value = String(selected[paneIndex]);
    image.src = v.image;
    image.alt = current.title + ", submission by " + v.model;
    const showFilm = Boolean(film && v.film);
    if (showFilm) {
      video.src = "assets/submissions/" + v.film + ".mp4";
      video.poster = v.poster || v.image;
      video.muted = true;
      video.loop = true;
      video.setAttribute("aria-label", image.alt + ", rotating view");
      video.hidden = false;
      image.hidden = true;
      if (!reducedMotion.matches) video.play().catch(() => {});
    }
    const views = pane.querySelector(".work-views");
    views.hidden = !v.film;
    views.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-pressed", String((btn.dataset.kind === "film") === showFilm)));
    const link = pane.querySelector(".work-file");
    link.href = showFilm ? video.src : v.image;
    link.textContent = showFilm ? "Open MP4 ↗" : "Full-size image ↗";
    pane.querySelector(".pane-source").textContent = showFilm ? "360° view" : v.figure ? "Paper, Fig. " + v.figure : "Evaluation view";
  }

  function setComparison(enabled) {
    panes[1].hidden = !enabled;
    if (!enabled) panes[1].querySelector("video").pause();
    dialog.classList.toggle("single-work", !enabled);
    compare.hidden = current.variants.length < 2;
    compare.setAttribute("aria-expanded", String(enabled));
    compare.textContent = enabled ? "Enlarge first view" : "Compare models";
  }
  compare.addEventListener("click", () => setComparison(panes[1].hidden));

  function show(c) {
    stopPreview();
    current = c;
    const first = c.variants.indexOf(featured(c));
    selected = [first, c.variants.findIndex((_, i) => i !== first)];
    const hasFilm = Boolean(c.variants[first].film);
    const comparing = dialog.open ? !panes[1].hidden : !hasFilm;
    display(0, hasFilm);
    display(1);
    setComparison(comparing && selected[1] !== -1);
    dialog.querySelector(".work-meta").textContent = c.field + " / " + c.id;
    dialog.querySelector("#work-name").textContent = c.title;
    const brief = dialog.querySelector(".showcase-brief");
    brief.open = false;
    brief.querySelector(".work-brief-text").textContent = c.excerpt;
    brief.querySelector(".work-brief-text").lang = c.lang;
    brief.querySelector(".complete-brief").href = "assets/briefs/" + c.id + ".md";
    dialog.querySelector(".work-page").textContent = (matches.indexOf(c) + 1) + " / " + matches.length;
    dialog.querySelectorAll(".work-next,.work-prev").forEach(btn => { btn.disabled = matches.length < 2; });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  panes.forEach((pane, i) => {
    const source = document.createElement("span");
    source.className = "pane-source";
    pane.querySelector(".pane-links").prepend(source);
    pane.querySelector("select").addEventListener("change", event => {
      const other = 1 - i;
      const next = Number(event.target.value);
      if (next === selected[other]) {
        selected[other] = selected[i];
        display(other);
      }
      selected[i] = next;
      display(i, Boolean(current.variants[next].film));
    });
    pane.querySelector(".work-views").addEventListener("click", event => {
      const button = event.target.closest("[data-kind]");
      if (button) display(i, button.dataset.kind === "film");
    });
  });
  grid.addEventListener("click", event => {
    const link = event.target.closest(".submitted-work");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = link;
    show(matches.find(c => c.id === link.dataset.case));
  });
  function step(direction) {
    const next = (matches.indexOf(current) + direction + matches.length) % matches.length;
    show(matches[next]);
  }
  dialog.querySelector(".work-prev").addEventListener("click", () => step(-1));
  dialog.querySelector(".work-next").addEventListener("click", () => step(1));
  dialog.addEventListener("keydown", event => {
    if (event.target.closest("select,video") || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });
  dialog.addEventListener("close", () => {
    panes.forEach(resetVideo);
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  });
  root.hidden = false;
  updateFilters();
})();
