(() => {
  const cards = [...document.querySelectorAll(".cards .card")];
  const savedLink = document.querySelector('[data-type-filter="saved"]');
  const requested = new URLSearchParams(location.search).get("type");
  const type =
    savedLink && ["excursions", "tours", "saved"].includes(requested)
      ? requested
      : "all";
  const key = "baikal.savedRoutes";
  let saved = new Set();

  function render() {
    let count = 0;
    for (const card of cards) {
      const bookmarked = saved.has(card.dataset.route);
      card.hidden =
        type === "saved"
          ? !bookmarked
          : type !== "all" && type !== card.dataset.type;
      if (!card.hidden) count++;
      card
        .querySelector(".bookmark")
        .setAttribute("aria-pressed", String(bookmarked));
    }
    if (savedLink) {
      savedLink.hidden = !saved.size && type !== "saved";
      document
        .querySelector('[data-type-filter="' + type + '"]')
        .setAttribute("aria-current", "page");
      document.querySelector("#catalog-count").textContent =
        "Найдено: " + count;
      document.querySelector("#empty-saved").hidden = count > 0;
    }
  }
  function restore() {
    try {
      saved = new Set(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      /* Keep in-memory bookmarks when storage is disabled. */
    }
    render();
  }
  for (const card of cards) {
    card.querySelector(".bookmark").addEventListener("click", () => {
      const slug = card.dataset.route;
      if (saved.has(slug)) saved.delete(slug);
      else saved.add(slug);
      try {
        localStorage.setItem(key, JSON.stringify([...saved]));
      } catch {
        /* Private browsing. */
      }
      render();
      if (card.hidden)
        (
          document.querySelector(".card:not([hidden]) .bookmark") || savedLink
        ).focus();
    });
  }
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  restore();
})();
