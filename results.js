(() => {
  // CADFlow, Table 1. Each entry is the mean over the 130 assignments.
  const models = [
    ["GPT-6 Astra",         71.93, 94.42, 77.52, 74.47,  88.4,  9.12,  99.4],
    ["GPT-6.1 Sol",         69.22, 91.77, 76.91, 72.54, 101.5, 11.04, 114.7],
    ["Claude Opus 5.5",     66.11, 86.10, 75.05, 74.63, 163.6, 44.37, 193.4],
    ["Claude Fable 5.1",    52.42, 74.96, 68.03, 70.78,  76.6,  8.64, 105.2],
    ["Gemini 4 Carbon",     46.25, 67.42, 63.21, 72.39,  73.1,  6.72, 110.0],
    ["Kimi K3.1 Pro",       43.02, 64.68, 61.03, 68.72, 133.2, 13.62, 179.1],
    ["DeepSeek-V4.1-Flash", 37.60, 58.62, 59.69, 67.07, 296.9, 32.64, 318.2],
    ["Hy4",                 30.44, 50.14, 54.30, 64.88, 120.4, 13.02, 126.8],
    ["Gemini 4 Argon",      28.30, 46.24, 53.78, 65.83,  41.2,  3.80,  59.6],
    ["Qwen3.8-Max",         25.67, 43.32, 53.67, 62.03, 117.5, 12.66, 134.5],
    ["GLM-5.3-Flash",       22.98, 40.09, 49.75, 60.65, 176.9, 19.57, 198.8],
    ["Seed2.1 Pro",         11.67, 24.61, 40.58, 48.67, 245.5, 24.58, 278.1]
  ];

  const metrics = {
    overall:     { index: 1, name: "Overall score" },
    functional:  { index: 2, name: "Functional correctness" },
    engineering: { index: 3, name: "Engineering quality" },
    visual:      { index: 4, name: "Visual quality" }
  };

  const resources = {
    tokens: {
      index: 6, axis: "Reported tokens per assignment (millions)", max: 50, step: 10,
      format: value => value.toFixed(2) + "M tokens",
      finding: "GPT-6 Astra scores 5.82 points higher than Claude Opus 5.5 while using about one fifth as many reported tokens."
    },
    turns: {
      index: 5, axis: "Generation turns per assignment", max: 350, step: 50,
      format: value => value.toFixed(1) + " turns",
      finding: "GPT-6 Astra averages 88.4 turns per assignment and scores 71.93. DeepSeek-V4.1-Flash averages 296.9 turns and scores 37.60."
    },
    tools: {
      index: 7, axis: "Tool calls per assignment", max: 350, step: 50,
      format: value => value.toFixed(1) + " tool calls",
      finding: "Gemini 4 Argon makes the fewest tool calls at 59.6 per assignment. GPT-6 Astra makes the second fewest at 99.4 and earns the highest score."
    }
  };

  function mountLeaderboard() {
    const root = document.getElementById("leaderboard");
    if (!root) return;
    // Figure 6(a), columns in the paper's domain order. Table 1 supplies the four benchmark-wide means.
    const domains = [
      ["Mechanical", 63, [72.34,69.14,65.75,54.72,45.66,44.55,36.92,30.08,29.35,25.47,23.50,13.34]],
      ["Architecture", 28, [65.29,65.78,60.41,48.93,49.44,38.32,40.39,30.54,28.42,24.63,24.03,10.50]],
      ["Civil", 14, [75.59,67.12,69.72,48.58,39.76,44.61,31.70,29.48,23.38,27.09,23.82,12.67]],
      ["Facilities", 13, [70.73,70.75,65.87,47.07,45.73,41.68,37.72,30.24,26.14,26.02,22.08,11.62]],
      ["Electrical", 12, [82.26,78.47,77.36,58.73,50.39,46.01,41.78,33.42,31.18,27.61,16.34,5.01]]
    ];
    const color = ["#296f68","#499489","#ad623e","#c28457","#576ca3","#685e97","#4f83a7","#8f685c","#7b8fb5","#9d6484","#719064","#b68441"];
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const list = root.querySelector(".rank-list");
    const select = root.querySelector("select");
    domains.forEach(([name]) => select.add(new Option(name, name)));
    const rows = models.map(([model], index) => {
      const el = document.createElement("li");
      el.innerHTML = '<span class="rank-index"></span><span class="rank-name"></span><span class="rank-track"><i></i></span><span class="rank-value"></span>';
      el.querySelector(".rank-name").textContent = model;
      el.style.setProperty("--rank-color", color[index]);
      list.append(el);
      return { el, index, value: 0, bar: el.querySelector("i"), label: el.querySelector(".rank-value") };
    });
    let active = "overall";
    let revealed = false;
    let frame = 0;
    let observer;
    function paint(row, value) {
      row.value = value;
      row.bar.style.transform = 'scaleX(' + value / 100 + ')';
      row.label.textContent = value.toFixed(2);
    }
    function update(key, animate) {
      active = key;
      const domain = domains.find(([name]) => name === key);
      const values = domain ? domain[2] : models.map(row => row[metrics[key].index]);
      const title = domain ? key + " overall score" : metrics[key].name;
      const ranked = rows.slice().sort((a,b) => values[b.index] - values[a.index]);
      cancelAnimationFrame(frame);
      const starts = rows.map(row => row.value);
      const tops = rows.map(row => row.el.getBoundingClientRect().top);
      rows.forEach(({el}) => el.getAnimations().forEach(animation => animation.cancel()));
      ranked.forEach((row, index) => {
        list.append(row.el);
        row.el.querySelector(".rank-index").textContent = String(index + 1).padStart(2, "0");
        row.el.setAttribute("aria-label", (index + 1) + ". " + models[row.index][0] + ", " + values[row.index].toFixed(2));
      });
      rankButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.rankKey === key)));
      select.value = domain ? key : "";
      select.classList.toggle("selected", Boolean(domain));
      const count = domain ? domain[1] : 130;
      root.querySelector(".rank-context").textContent = count + " assignments · score / 100";
      root.querySelector(".rank-source").textContent = domain
        ? 'Figure 6(a) · Mean overall score in ' + key.toLowerCase() + '.'
        : 'Table 1 · ' + title + ' across all five domains.';
      root.querySelector(".rank-status").textContent = title + ". First, " + models[ranked[0].index][0] + ", " + values[ranked[0].index].toFixed(2);
      if (!animate || motion.matches) {
        rows.forEach(row => paint(row, values[row.index]));
        return;
      }
      ranked.forEach(row => {
        const dy = tops[row.index] - row.el.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) row.el.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:540,easing:'cubic-bezier(.2,.75,.2,1)'});
      });
      const start = performance.now();
      function step(now) {
        let complete = true;
        ranked.forEach((row, rank) => {
          const t = Math.max(0, Math.min(1, (now - start - rank * 17) / 610));
          paint(row, starts[row.index] + (values[row.index] - starts[row.index]) * (1 - (1-t)**3));
          if (t < 1) complete = false;
        });
        if (!complete) frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }
    function choose(key) {
      observer?.disconnect();
      revealed = true;
      update(key, true);
    }
    const rankButtons = [...root.querySelectorAll("[data-rank-key]")];
    rankButtons.forEach(button => button.addEventListener("click", () => choose(button.dataset.rankKey)));
    select.addEventListener("change", () => choose(select.value || "overall"));
    root.hidden = false;
    update("overall", false);
    if (!motion.matches && "IntersectionObserver" in window) {
      rows.forEach(row => paint(row, 0));
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting) && !revealed) choose(active);
      }, {threshold:.08});
      observer.observe(list);
    }
    motion.addEventListener("change", () => {
      if (motion.matches) { observer?.disconnect(); revealed = true; update(active, false); }
    });
  }

  // Place labels in screen coordinates so they stay legible as the plot narrows.
  function labelPoints(points, width, height) {
    const occupied = points.map(({x,y}) => [x-10, y-10, x+10, y+10]);
    for (const {button,x,y} of points) {
      const label = button.firstElementChild;
      label.hidden = false;
      const w = label.offsetWidth, h = label.offsetHeight;
      const positions = [];
      for (const offset of [0,-5,5,-9,9]) {
        positions.push([13,offset-h/2],[-13-w,offset-h/2]);
      }
      for (const shift of [0,-w/3,w/3,-w/2,w/2]) {
        const dx = Math.max(1-x, Math.min(width-w-x-1, shift-w/2));
        positions.push([dx,-h-12],[dx,12]);
      }
      const inset = Math.max(1-x, Math.min(width-w-x-1, -w/2));
      positions.push([inset,-h-21],[inset,22]);
      const place = positions.find(([dx,dy]) => {
        const l = x+dx, t = y+dy, r = l+w, b = t+h;
        if (l < 0 || r > width || t < 0 || b > height) return false;
        return !occupied.some(([left,top,right,bottom]) =>
          l < right && r > left && t < bottom && b > top);
      });
      if (!place) { label.hidden = true; continue; }
      const [dx,dy] = place;
      label.style.transform = `translate(${dx}px,${dy}px)`;
      occupied.push([x+dx-4,y+dy-3,x+dx+w+4,y+dy+h+3]);
    }
  }

  function mountPareto() {
    const root = document.getElementById("pareto");
    const plot = root.querySelector(".plot");
    const svg = plot.querySelector("svg");
    const tooltip = plot.querySelector(".plot-tip");
    const controls = root.querySelectorAll("[data-resource]");
    let metric = resources.tokens;

    function inspect(point) {
      const {row,x,y,frontier} = point;
      tooltip.innerHTML = `<strong>${row[0]}</strong>${row[1].toFixed(2)} / 100 · ${metric.format(row[metric.index])}${frontier ? "<br>Pareto frontier" : ""}`;
      tooltip.hidden = false;
      const left = Math.max(0, Math.min(x-tooltip.offsetWidth/2, plot.clientWidth-tooltip.offsetWidth));
      tooltip.style.left = left + "px";
      tooltip.style.top = (y < tooltip.offsetHeight+18 ? y+16 : y-tooltip.offsetHeight-16) + "px";
    }
    const dismiss = () => { tooltip.hidden = true; };
    const points = models.map(row => {
      const button = document.createElement("button");
      button.type = "button";
      button.innerHTML = `<span>${row[0]}</span>`;
      const point = {button,row};
      button.addEventListener("pointerenter", () => inspect(point));
      button.addEventListener("pointerleave", dismiss);
      button.addEventListener("focus", () => inspect(point));
      button.addEventListener("blur", dismiss);
      button.addEventListener("click", () => inspect(point));
      plot.querySelector(".plot-models").append(button);
      return point;
    });
    document.addEventListener("pointerdown", event => {
      if (!event.target.closest(".plot-models button")) dismiss();
    });
    document.addEventListener("keydown", event => { if (event.key === "Escape") dismiss(); });

    function draw() {
      dismiss();
      const width = plot.clientWidth, height = plot.clientHeight;
      if (!width) return;
      const {index, max, step, format} = metric;
      const xAt = value => width * value / max;
      const yAt = score => height * (1-score/80);
      let grid = "";
      for (let n=0; n<=80; n+=20) {
        const y = yAt(n);
        grid += `<line x1="0" x2="${width}" y1="${y}" y2="${y}"/><text x="-10" y="${y+4}" text-anchor="end">${n}</text>`;
      }
      for (let n=0; n<=max; n+=step) {
        const x = xAt(n);
        grid += `<line x1="${x}" x2="${x}" y1="0" y2="${height}"/><text x="${x}" y="${height+20}" text-anchor="middle">${n}</text>`;
      }
      // At equal cost the highest score comes first. Only strict improvements extend the frontier.
      const ordered = points.slice().sort((a,b) => a.row[index]-b.row[index] || b.row[1]-a.row[1]);
      let best = -Infinity;
      const path = [];
      for (const point of ordered) {
        const {row, button} = point;
        point.x = xAt(row[index]);
        point.y = yAt(row[1]);
        point.frontier = row[1] > best;
        if (point.frontier) {
          best = row[1];
          path.push(point.x + "," + point.y);
        }
        button.style.left = point.x + "px";
        button.style.top = point.y + "px";
        button.classList.toggle("frontier", point.frontier);
        button.setAttribute("aria-label", `${row[0]}, score ${row[1].toFixed(2)}, ${format(row[index])} per assignment${point.frontier ? ", Pareto frontier" : ""}`);
      }
      svg.innerHTML = grid + `<polyline points="${path.join(" ")}" />`;
      labelPoints(points.slice().sort((a,b) => b.frontier-a.frontier), width, height);
    }

    function choose(key) {
      metric = resources[key];
      controls.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.resource === key)));
      root.querySelector(".plot-axis").textContent = metric.axis;
      root.querySelector(".pareto-finding").textContent = metric.finding;
      draw();
    }
    controls.forEach(b => b.addEventListener("click", () => choose(b.dataset.resource)));
    root.hidden = false;
    choose("tokens");
    new ResizeObserver(draw).observe(plot);
    document.fonts.ready.then(draw);
  }

  mountLeaderboard();
  mountPareto();
})();
