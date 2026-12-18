(() => {
  const header = document.querySelector(".masthead");
  const menu = header.querySelector(".menu");
  const trigger = header.querySelector(".nav-toggle");
  const destinations = header.querySelector("#destinations");
  for (const link of header.querySelectorAll("#main-nav > a")) {
    if (link.origin === location.origin && link.pathname === location.pathname)
      link.setAttribute("aria-current", "page");
  }
  const choices = [...header.querySelectorAll(".choices button")];
  const mobile = matchMedia("(max-width: 1030px)");
  const panelFor = (button) =>
    document.getElementById(button.getAttribute("aria-controls"));
  function showPanel(visible) {
    trigger.setAttribute("aria-expanded", String(visible));
    destinations.hidden = !visible;
    header.classList.toggle("expanded", visible);
    if (visible) {
      destinations.scrollTop = 0;
      if (mobile.matches) trigger.scrollIntoView({ block: "nearest" });
    }
  }
  function toggleMobile(value) {
    showPanel(false);
    header.classList.toggle("mobile-open", value);
    menu.setAttribute("aria-expanded", String(value));
    menu.querySelector("use").setAttribute("href", value ? "#close" : "#menu");
  }
  const close = () => toggleMobile(false);
  menu.addEventListener("click", (event) => {
    toggleMobile(!header.classList.contains("mobile-open"));
    if (!event.detail && header.classList.contains("mobile-open"))
      trigger.focus({ preventScroll: true });
  });
  trigger.addEventListener("click", () => showPanel(destinations.hidden));
  for (const button of choices) {
    button.addEventListener("click", () => {
      for (const choice of choices) {
        choice.setAttribute("aria-pressed", String(choice === button));
        panelFor(choice).hidden = choice !== button;
      }
    });
  }
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".head") || event.target.closest("a")) close();
  });
  document.addEventListener("focusin", (event) => {
    if (!header.contains(event.target)) close();
    else header.classList.remove("away");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!destinations.hidden) {
      trigger.focus({ preventScroll: true });
      showPanel(false);
    } else if (header.classList.contains("mobile-open")) {
      close();
      menu.focus({ preventScroll: true });
    }
  });
  mobile.addEventListener("change", close);
  let lastY = scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = Math.max(
        0,
        Math.min(scrollY, document.documentElement.scrollHeight - innerHeight),
      );
      if (Math.abs(y - lastY) < 10 && y > 0) return;
      if (!destinations.hidden || header.classList.contains("mobile-open")) {
        if (Math.abs(y - lastY) < 40) return;
        close();
      }
      header.classList.toggle("away", y > 96 && y > lastY);
      header.classList.toggle("compact", y > 90);
      lastY = y;
    },
    { passive: true },
  );
  window.addEventListener("pageshow", () => {
    lastY = scrollY;
    header.classList.remove("away");
    close();
  });
})();
