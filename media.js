(() => {
  const gallery = document.querySelector(".domain-gallery");
  const grid = gallery.querySelector(".plate-grid");
  const plates = [...grid.querySelectorAll(".domain-plate")];
  const status = gallery.querySelector("#plate-status");
  const domainIndex = gallery.querySelector(".domain-index");
  const selectorGroup = domainIndex.querySelector(".domain-selectors");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;

  const total = plates.reduce((sum, plate) => sum + Number(plate.dataset.count), 0);
  domainIndex.querySelector(".domain-total strong").textContent = total;
  const selectors = plates.map(plate => {
    const { domain, count } = plate.dataset;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.domain = domain;
    const label = plate.querySelector(".plate-meta").firstChild.textContent.trim();
    button.textContent = label;
    const number = document.createElement("span");
    number.textContent = count;
    button.append(number);
    button.setAttribute("aria-label", `${label}, ${count} assignments`);
    button.setAttribute("aria-controls", grid.id);
    button.addEventListener("click", () => selectPlate(plates.indexOf(plate)));
    selectorGroup.append(button);
    return button;
  });

  function selectPlate(index, animate = true) {
    current = (index + plates.length) % plates.length;
    const focusedPlate = grid.contains(document.activeElement);
    const ordered = plates.slice(current).concat(plates.slice(0, current));
    ordered.forEach((plate, rank) => {
      plate.hidden = rank > 2;
      plate.dataset.rank = rank;
      plate.style.removeProperty("--pan-x");
      plate.style.removeProperty("--pan-y");
      const name = plate.querySelector(".plate-name").textContent;
      plate.setAttribute("aria-label", rank === 0 ? 'Open full-size illustration of ' + name : 'Show ' + name);
      grid.append(plate);
      if (animate && !plate.hidden && !reducedMotion.matches) {
        const art = plate.querySelector(".plate-view");
        art.getAnimations().forEach(animation => animation.cancel());
        art.animate(
          [{ opacity: .36, transform: "translateX(9px) scale(.98)" }, { opacity: 1, transform: "none" }],
          { duration: 350 + rank * 32, easing: "cubic-bezier(.2,.7,.2,1)" }
        );
      }
    });
    if (focusedPlate) ordered[0].focus({ preventScroll: true });
    selectors.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.domain === ordered[0].dataset.domain)));
    if (animate) status.textContent = ordered[0].querySelector(".plate-name").textContent + ", illustration " + (current + 1) + " of " + plates.length;
  }

  grid.classList.add("is-interactive");
  selectPlate(0, false);
  domainIndex.hidden = false;
  gallery.querySelector(".gallery-controls").hidden = false;
  gallery.querySelector(".plate-prev").addEventListener("click", () => selectPlate(current - 1));
  gallery.querySelector(".plate-next").addEventListener("click", () => selectPlate(current + 1));
  gallery.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const field = selectors.indexOf(event.target);
    if (field >= 0) {
      const next = selectors[(field + direction + selectors.length) % selectors.length];
      next.focus();
      next.click();
    } else {
      selectPlate(current + direction);
    }
  });
  let touchStart;
  let suppressClickUntil = 0;
  grid.addEventListener("touchstart", event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  grid.addEventListener("touchcancel", () => { touchStart = null; });
  grid.addEventListener("touchend", event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) < 48 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
    suppressClickUntil = performance.now() + 400;
    selectPlate(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
  plates.forEach((plate, index) => {
    plate.addEventListener("click", event => {
      if (performance.now() < suppressClickUntil) { event.preventDefault(); return; }
      if (index === current || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectPlate(index);
    });
    plate.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || reducedMotion.matches || current !== index) return;
      const box = plate.getBoundingClientRect();
      plate.style.setProperty("--pan-x", ((event.clientX - box.left) / box.width * 8 - 4) + "px");
      plate.style.setProperty("--pan-y", ((event.clientY - box.top) / box.height * 6 - 3) + "px");
    });
    plate.addEventListener("pointerleave", () => {
      plate.style.removeProperty("--pan-x");
      plate.style.removeProperty("--pan-y");
    });
  });

  document.addEventListener("play", event => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    document.querySelectorAll("video").forEach(other => { if (other !== event.target && !other.paused) other.pause(); });
  }, true);

  // Some static file viewers ignore byte ranges. Chromium then plays the MP4
  // sequentially but reports no seekable time, even after buffering the file.
  function enableSeeking(video) {
    let pending;
    let localURL;

    video.addEventListener("emptied", () => {
      pending?.abort();
      pending = null;
      // Showcase reuses each player for different submissions.
      if (localURL && video.src !== localURL) {
        URL.revokeObjectURL(localURL);
        localURL = null;
      }
    });

    async function checkSource() {
      const src = video.currentSrc;
      if (pending || !/^https?:/.test(src) || !Number.isFinite(video.duration)) return;
      const ranges = video.seekable;
      if (ranges.length && ranges.end(ranges.length - 1) >= video.duration - 0.1) return;

      const request = new AbortController();
      pending = request;
      try {
        // Bypass the media request's partial cache entry, which can stall at preload.
        const response = await fetch(src, { signal: request.signal, cache: "no-store" });
        if (response.status !== 200) return;
        const file = await response.blob();
        if (request.signal.aborted || video.src !== src || !file.size) return;

        const resume = !video.paused && !video.ended;
        const time = video.currentTime;
        const rate = video.playbackRate;
        localURL = URL.createObjectURL(file.slice(0, file.size, "video/mp4"));
        video.src = localURL;
        video.currentTime = time;
        video.playbackRate = rate;
        if (resume) video.play().catch(() => {});
      } catch (error) {
        if (!request.signal.aborted) console.warn("Could not buffer video for seeking", error);
      } finally {
        if (pending === request) pending = null;
      }
    }

    video.addEventListener("loadedmetadata", checkSource);
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) checkSource();
  }
  document.querySelectorAll("video[controls]").forEach(enableSeeking);
})();
