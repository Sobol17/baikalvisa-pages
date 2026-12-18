(() => {
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [
    ...root.querySelectorAll(selector),
  ];
  const gallery = one(".gallery");
  if (gallery) {
    const slides = all("[data-slide]", gallery);
    const thumbs = all("[data-slide-to]", gallery);
    let active = 0;
    function select(index) {
      slides[active].querySelector("video")?.pause();
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== active;
      });
      thumbs.forEach((btn, i) =>
        btn.setAttribute("aria-pressed", String(i === active)),
      );
      one(".gallery-count", gallery).textContent =
        active + 1 + " / " + slides.length;
    }
    thumbs.forEach((button, i) =>
      button.addEventListener("click", () => select(i)),
    );
    one("[data-next]", gallery).onclick = () => select(active + 1);
    one("[data-prev]", gallery).onclick = () => select(active - 1);
    gallery.onkeydown = (event) => {
      if (event.target.tagName === "VIDEO") return;
      if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        select(active + (event.key === "ArrowRight" ? 1 : -1));
      }
    };
    let start;
    const stage = one(".gallery-stage", gallery);
    stage.addEventListener(
      "touchstart",
      (event) => {
        start =
          event.target.tagName !== "VIDEO" ? event.changedTouches[0] : null;
      },
      { passive: true },
    );
    stage.addEventListener("touchend", (event) => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
        select(active + (dx < 0 ? 1 : -1));
      start = null;
    });
  }

  const dialog = one("#booking-dialog");
  const form = one("#booking-form", dialog);
  const review = one(".booking-review", dialog);
  const title = one("#booking-title", dialog);
  const { name, phone, date, guests } = form.elements;
  const less = one("[data-less]", form);
  const more = one("[data-more]", form);
  const groupOptions = all('#reserve input[name="guests"]');
  const defaultSizes = Array.from({ length: 10 }, (_, i) => String(i + 1));
  let sizes;
  let rates;
  let cardPrice;

  function setGuests(index) {
    guests.value = sizes[index];
    less.disabled = index === 0;
    more.disabled = index === sizes.length - 1;
    groupOptions.find((option) => option.value === guests.value)?.click();
    const rate = rates[guests.value];
    one("[data-price]", dialog).textContent = rate
      ? rate.toLocaleString("ru-RU") + " ₽ за человека"
      : cardPrice || one(".route-price").textContent.trim();
  }

  less.onclick = () => setGuests(sizes.indexOf(guests.value) - 1);
  more.onclick = () => setGuests(sizes.indexOf(guests.value) + 1);

  function openBooking(button) {
    const card = button.closest(".card");
    const heading = card ? one(".card-heading a", card) : one("main h1");
    const image = card
      ? one(".card-photo", card)
      : one(".gallery-stage img, .main-photo img");
    one("#booking-route", dialog).textContent = heading.textContent.trim();
    one(".booking-trip img", dialog).src = image.src;
    const duration = card
      ? one(".card-facts span", card)
      : one(".route-facts dd");
    one("[data-duration]", dialog).textContent = duration.textContent
      .split("/")[0]
      .trim();

    const price = card && one(".card-price", card).textContent.trim();
    cardPrice =
      price &&
      (price.includes("₽") ? price + " за человека" : "Цена по запросу");
    rates = JSON.parse(button.dataset.groupRates || "{}");
    sizes = groupOptions.length
      ? groupOptions.map((option) => option.value)
      : Object.keys(rates);
    const selected = groupOptions.findIndex((option) => option.checked);
    const initialIndex =
      selected >= 0 ? selected : Math.max(0, sizes.length - 1);
    if (!sizes.length) sizes = defaultSizes;
    setGuests(initialIndex);

    const today = new Date();
    date.min = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const button of all("[data-booking]")) {
    button.addEventListener("click", () => openBooking(button));
  }

  function showError(field, error) {
    one("#" + field.name + "-error", form).textContent = error;
    if (error) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }
  for (const field of [date, name, phone]) {
    field.addEventListener("input", () => showError(field, ""));
  }

  function showReview(visible) {
    form.hidden = visible;
    review.hidden = !visible;
    title.textContent = visible ? "Проверьте данные" : "Заявка на поездку";
    if (dialog.open) {
      title.focus({ preventScroll: true });
      dialog.scrollTop = 0;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showError(
      date,
      !date.value
        ? "Выберите дату"
        : date.validity.rangeUnderflow
          ? "Эта дата уже прошла"
          : "",
    );
    showError(name, name.value.trim() ? "" : "Укажите имя");
    const number = phone.value.trim();
    const validPhone =
      /^\+?[\d ()-]+$/.test(number) &&
      /^\d{7,15}$/.test(number.replace(/\D/g, ""));
    showError(phone, validPhone ? "" : "Проверьте номер телефона");
    const invalid = one('[aria-invalid="true"]', form);
    if (invalid) {
      invalid.focus();
      return;
    }
    one('[data-value="date"]', review).textContent =
      date.valueAsDate.toLocaleDateString("ru-RU", {
        dateStyle: "long",
        timeZone: "UTC",
      });
    one('[data-value="guests"]', review).textContent = guests.value;
    one('[data-value="name"]', review).textContent = name.value.trim();
    one('[data-value="phone"]', review).textContent = number;
    showReview(true);
  });
  one("[data-edit]", review).onclick = () => showReview(false);
  dialog.addEventListener("close", () => {
    form.reset();
    for (const field of [date, name, phone]) showError(field, "");
    for (const field of all("[data-value]", review)) field.textContent = "";
    showReview(false);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });
})();
