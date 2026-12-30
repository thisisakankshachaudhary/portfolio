(() => {
  const grid = document.getElementById("archiveGrid");
  if (!grid) return;

  const labels = {
    design: "DESIGN", video: "SHORT-FORM", photo: "PHOTOGRAPHY",
    writing: "WRITING", film: "FILM DIARY", other: "MISCELLANEOUS"
  };
  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));

  function render(items) {
    if (!Array.isArray(items) || !items.length) {
      grid.innerHTML = '<p class="archive-empty">Nothing in the camera roll just yet. Check back soon. ✳</p>';
      return;
    }
    grid.innerHTML = items.map((item, index) => {
      const category = labels[item.category] ? item.category : "other";
      const asset = String(item.asset || "");
      const safeAsset = escapeHTML(asset);
      const title = escapeHTML(item.title || "Untitled creative");
      const description = escapeHTML(item.description || "");
      const alt = escapeHTML(item.alt || item.title || "Creative archive upload");
      const video = /\.(mp4|webm|mov|m4v)(?:[?#].*)?$/i.test(asset);
      const media = video
        ? '<video src="' + safeAsset + '" muted playsinline preload="metadata" controls aria-label="' + alt + '"></video>'
        : '<img src="' + safeAsset + '" alt="' + alt + '" loading="lazy">';
      const destination = item.link || asset;
      const linkLabel = item.link ? "OPEN PROJECT ↗" : "VIEW CREATIVE ↗";
      const link = destination
        ? '<a class="asset-note archive-open-link" href="' + escapeHTML(destination) + '" target="_blank" rel="noopener noreferrer">' + linkLabel + '</a>'
        : "";
      return '<article class="archive-card ' + (item.featured ? "archive-card-large" : "") +
        '" data-archive-type="' + category + '"><div class="archive-visual">' + media +
        '<span class="archive-sticker">' + String(index + 1).padStart(2, "0") + ' / ' +
        labels[category] + '</span></div><div class="archive-card-copy"><span class="archive-meta">' +
        labels[category] + '</span><h3>' + title + '</h3><p>' + description +
        '</p>' + link + '</div></article>';
    }).join("");

    grid.querySelectorAll(".archive-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        if (!matchMedia("(hover:hover) and (pointer:fine)").matches ||
            matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.transform = "perspective(900px) rotateX(" + ((0.5-y)*5) +
          "deg) rotateY(" + ((x-0.5)*6) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
      const image = card.querySelector("img");
      if (image) image.addEventListener("error", () => {
        image.alt = "This creative could not be displayed.";
        image.style.display = "none";
        const note = document.createElement("p");
        note.className = "archive-empty";
        note.textContent = "Preview unavailable — open the creative to view it.";
        image.parentElement.appendChild(note);
      }, { once: true });
    });
  }

  document.querySelectorAll(".archive-tab").forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.archive;
      document.querySelectorAll(".archive-tab").forEach(tab =>
        tab.classList.toggle("active", tab === button));
      grid.querySelectorAll(".archive-card").forEach(card => {
        card.hidden = category !== "all" && card.dataset.archiveType !== category;
      });
    });
  });

  const dataUrl = new URL("/portfolio/content/archive.json", window.location.origin);
  fetch(dataUrl, { cache: "no-store" })
    .then(response => {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(render)
    .catch(error => {
      console.error("Creative Archive failed:", error);
      grid.innerHTML = '<p class="archive-empty">The archive could not load. Please refresh in a moment. ✳</p>';
    });
})();
