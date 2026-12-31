(() => {
  const grid = document.getElementById("archiveGrid");
  const deck = document.getElementById("socialCreativeDeck");
  const brandDeck = document.getElementById("brandCampaignDeck");
  if (!grid || !deck || !brandDeck) return;

  const labels = {
    design: "DESIGN", video: "SHORT-FORM", photo: "PHOTOGRAPHY",
    writing: "WRITING", film: "FILM DIARY", brand: "BRAND CAMPAIGN", other: "MISCELLANEOUS"
  };
  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[ch]));

  function cardMarkup(item, index, stacked = false) {
    const category = labels[item.category] ? item.category : "other";
    const asset = String(item.asset || "");
    const safeAsset = escapeHTML(asset);
    const title = escapeHTML(item.title || "Untitled creative");
    const description = category === "brand" ? "" : escapeHTML(item.description || "");
    const brand = item.category === "brand" ? escapeHTML(item.brand || "Brand campaign") : "";
    const brandTag = brand ? '<span class="brand-creative-tag">' + brand + '</span>' : "";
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
    return '<article class="' + (stacked ? 'social-creative-card' : 'archive-card') + '" data-archive-type="' + category + '">' +
      '<div class="archive-visual">' + media +
      '<span class="archive-sticker">' + String(index + 1).padStart(2, "0") + ' / ' + labels[category] + '</span></div>' +
      '<div class="archive-card-copy">' + brandTag + '<span class="archive-meta">' + labels[category] + '</span><h3>' + title + '</h3><p>' +
      description + '</p>' + link + '</div></article>';
  }

  function wireMedia(root) {
    root.querySelectorAll("img").forEach(image => image.addEventListener("error", () => {
      image.alt = "This creative could not be displayed.";
      image.style.display = "none";
      const note = document.createElement("p");
      note.className = "archive-empty";
      note.textContent = "Preview unavailable — please refresh to try again.";
      image.parentElement.appendChild(note);
    }, { once: true }));
  }

  function setDeckPose(activeDeck) {
    activeDeck.querySelectorAll(".social-creative-card").forEach((card, index) => {
      const offsets = [
        [-34, 12, -8], [34, 7, 7], [-22, 1, -4], [22, -3, 5],
        [-13, 5, -6], [13, 9, 6], [-7, -5, -3], [8, 2, 4]
      ];
      const [x, y, rotation] = offsets[index % offsets.length];
      card.style.setProperty("--pile-x", x + "px");
      card.style.setProperty("--pile-y", y + "px");
      card.style.setProperty("--pile-rotation", rotation + "deg");
      card.style.setProperty("--pile-z", String(index + 1));
    });
  }

  function render(items) {
    if (!Array.isArray(items) || !items.length) {
      grid.innerHTML = '<p class="archive-empty">Nothing in the camera roll just yet. Check back soon. ✳</p>';
      deck.innerHTML = "";
      brandDeck.innerHTML = "";
      return;
    }
    const socialItems = items.filter(item => item.category === "design");
    const brandOrder = { TATA: 0, WoofTreats: 1, Retouch: 2 };
    const brandItems = items.filter(item => item.category === "brand").sort((a, b) =>
      (brandOrder[a.brand] ?? 9) - (brandOrder[b.brand] ?? 9));
    const otherItems = items.filter(item => item.category !== "design" && item.category !== "brand");

    deck.innerHTML = socialItems.map((item, index) => cardMarkup(item, index, true)).join("");
    const brandGroups = ["TATA", "WoofTreats", "Retouch"].map(name => ({
      name,
      items: brandItems.filter(item => item.brand === name).sort((a, b) => name === "TATA" ? Number(/creative\s*09\b/i.test(b.title || "")) - Number(/creative\s*09\b/i.test(a.title || "")) : 0)
    })).filter(group => group.items.length);
    brandDeck.innerHTML = brandGroups.map((group, groupIndex) =>
      '<section class="brand-campaign-group brand-group-' + groupIndex + '" aria-label="' + group.name + ' campaigns">' +
        '<header class="brand-group-heading"><span>BRAND COLLECTION</span><h4>' + group.name + '</h4><small>' + String(group.items.length).padStart(2, "0") + ' CREATIVES</small></header>' +
        '<div class="brand-scroll-hint" aria-label="Scroll horizontally to view more creatives">↔ &nbsp; SCROLL TO VIEW MORE</div>' +
        '<div class="brand-group-grid">' + group.items.map((item, index) => cardMarkup(item, index, true)).join("") + '</div>' +
        '<div class="brand-group-story"><span class="brand-story-label">THE CAMPAIGN STORY</span><p>' + escapeHTML(group.items[0].description || "") + '</p></div>' +
      '</section>'
    ).join("");
    setDeckPose(deck);
    grid.innerHTML = otherItems.length
      ? otherItems.map((item, index) => cardMarkup(item, index, false)).join("")
      : '<p class="archive-empty archive-other-empty">The rest of the camera roll is still developing. ✳</p>';

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    [deck].forEach(activeDeck => {
      activeDeck.addEventListener("mouseenter", () => {
        if (finePointer.matches) activeDeck.classList.add("is-unfolded");
      });
      activeDeck.addEventListener("mouseleave", () => {
        if (finePointer.matches) activeDeck.classList.remove("is-unfolded");
      });
      activeDeck.addEventListener("focusin", () => activeDeck.classList.add("is-unfolded"));
      activeDeck.addEventListener("focusout", event => {
        if (!activeDeck.contains(event.relatedTarget)) activeDeck.classList.remove("is-unfolded");
      });
      activeDeck.querySelectorAll(".social-creative-card").forEach(card => {
        card.setAttribute("tabindex", "0");
        card.addEventListener("click", event => {
          if (event.target.closest("a,video,button")) return;
          if (window.matchMedia("(hover: none), (pointer: coarse)").matches) {
            activeDeck.classList.toggle("is-expanded");
          }
        });
        card.addEventListener("keydown", event => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            activeDeck.classList.toggle("is-expanded");
          }
        });
      });
      wireMedia(activeDeck);
    });
    // Brand campaigns are three collections inside one shared deck.
    const brandGroupPanels = Array.from(brandDeck.querySelectorAll(".brand-campaign-group"));
    brandGroupPanels.forEach((group, index) => {
      group.style.setProperty("--brand-stack-index", String(brandGroupPanels.length - index));
      group.addEventListener("click", event => {
        if (event.target.closest("a,video,button")) return;
        if (window.matchMedia("(hover: none), (pointer: coarse)").matches) {
          brandDeck.classList.toggle("is-expanded");
        }
      });
      group.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          brandDeck.classList.toggle("is-expanded");
        }
      });
      group.setAttribute("tabindex", "0");
    });
    brandDeck.addEventListener("mouseenter", () => {
      if (finePointer.matches) brandDeck.classList.add("is-unfolded");
    });
    brandDeck.addEventListener("mouseleave", () => {
      if (finePointer.matches) brandDeck.classList.remove("is-unfolded");
    });
    brandDeck.addEventListener("focusin", () => brandDeck.classList.add("is-unfolded"));
    brandDeck.addEventListener("focusout", event => {
      if (!brandDeck.contains(event.relatedTarget)) brandDeck.classList.remove("is-unfolded");
    });
    // On touch devices, tapping anywhere outside the open brand deck closes it.
    document.addEventListener("pointerdown", event => {
      if (!brandDeck.contains(event.target)) {
        brandDeck.classList.remove("is-expanded", "is-unfolded");
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        brandDeck.classList.remove("is-expanded", "is-unfolded");
      }
    });
    wireMedia(brandDeck);
    wireMedia(grid);
  }

  document.querySelectorAll(".archive-tab").forEach(button => {
    button.addEventListener("click", () => {
      const category = button.dataset.archive;
      document.querySelectorAll(".archive-tab").forEach(tab =>
        tab.classList.toggle("active", tab === button));
      const showSocial = category === "all" || category === "design";
      const showBrand = category === "all" || category === "brand";
      deck.hidden = !showSocial;
      brandDeck.hidden = !showBrand;
      grid.hidden = category === "design" || category === "brand";
      grid.querySelectorAll(".archive-card").forEach(card => {
        card.hidden = category !== "all" && card.dataset.archiveType !== category;
      });
      deck.classList.remove("is-expanded", "is-unfolded");
      brandDeck.classList.remove("is-expanded", "is-unfolded");
      if (category === "design") deck.scrollIntoView({ behavior: "smooth", block: "center" });
      if (category === "brand") brandDeck.scrollIntoView({ behavior: "smooth", block: "center" });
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
      deck.innerHTML = '<p class="archive-empty">The creative stack could not load. Please refresh in a moment. ✳</p>';
      brandDeck.innerHTML = "";
      grid.innerHTML = "";
    });
})();
