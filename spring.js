(() => {
  const section = document.querySelector(".spring");
  const booking = section.querySelector("#reserve");
  const rate = section.querySelector("#rate");
  const prices = new Map(
    Array.from(section.querySelectorAll("#cost tbody tr"), (row) => [
      row.dataset.guests,
      row.cells[1].textContent,
    ]),
  );
  function refreshRate() {
    rate.textContent = prices.get(booking.querySelector("input:checked").value);
  }
  booking.addEventListener("change", refreshRate);
  window.addEventListener("pageshow", refreshRate);

  const days = [...section.querySelectorAll(".day")];
  const toggle = section.querySelector("#expand-days");
  const expanded = () => days.every((day) => day.open);
  toggle.addEventListener("click", () => {
    const open = !expanded();
    days.forEach((day) => {
      day.open = open;
    });
  });
  days.forEach((day) =>
    day.addEventListener("toggle", () => {
      toggle.textContent = expanded() ? "Свернуть все" : "Раскрыть все";
    }),
  );

  const album = section.querySelector(".album");
  const image = album.querySelector("img");
  const caption = album.querySelector("p");
  const links = [...section.querySelectorAll("[data-photo]")];
  const photos = [...new Map(links.map((link) => [link.href, link])).values()];
  const cover = section.querySelector(".main-photo");
  const map = section.querySelector("#map .photo");
  const slides = photos.filter((link) => link !== map);
  let current = 0;
  function show(index) {
    current = (index + slides.length) % slides.length;
    const link = slides[current];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    caption.textContent =
      current + 1 + " / " + slides.length + " · " + image.alt;
  }
  function open(link) {
    if (link === map) {
      image.src = link.href;
      image.alt = link.querySelector("img").alt;
      caption.textContent = image.alt;
    } else {
      show(slides.findIndex((item) => item.href === link.href));
    }
    album
      .querySelectorAll(".album-bar button")
      .forEach((button) => (button.hidden = link === map));
    album.showModal();
  }
  for (const link of links) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      open(link);
    });
  }
  const browse = section.querySelector(".open-album");
  browse.querySelector("span").textContent = "Все фото · " + slides.length;
  browse.addEventListener("click", () => open(cover));
  const [prev, next] = album.querySelectorAll(".album-bar button");
  prev.addEventListener("click", () => show(current - 1));
  next.addEventListener("click", () => show(current + 1));
  album.addEventListener("keydown", (event) => {
    if (prev.hidden) return;
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  });
  album.addEventListener("click", (event) => {
    if (event.target === album) album.close();
  });
  let start;
  image.addEventListener(
    "touchstart",
    (event) => {
      start = event.changedTouches[0];
    },
    { passive: true },
  );
  image.addEventListener("touchend", (event) => {
    if (!start || prev.hidden) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY)))
      show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
})();
