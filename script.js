(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");

  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("is-open");
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      menuButton.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
      navigation.classList.toggle("is-open", !open);
    });
    navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    window.addEventListener("resize", () => { if (window.innerWidth > 800) closeMenu(); });
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-ready");
    const observer = new IntersectionObserver((entries, current) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          current.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));
  }

  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 4) + "deg) rotateY(" + ((x - 0.5) * 5) + "deg) translateY(-2px)";
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  const heroScene = document.querySelector("#edu-orb");
  const resetScene = document.querySelector("#orb-reset");
  if (heroScene) {
    let rotationX = -8;
    let rotationY = 0;
    let pointerId = null;
    let lastX = 0;
    let lastY = 0;
    const paintScene = () => {
      heroScene.style.setProperty("--orb-x", rotationX + "deg");
      heroScene.style.setProperty("--orb-y", rotationY + "deg");
    };
    heroScene.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button, a")) return;
      pointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      heroScene.setPointerCapture(pointerId);
    });
    heroScene.addEventListener("pointermove", (event) => {
      if (pointerId !== event.pointerId) return;
      rotationY += (event.clientX - lastX) * 0.65;
      rotationX -= (event.clientY - lastY) * 0.5;
      lastX = event.clientX;
      lastY = event.clientY;
      paintScene();
    });
    const stopDrag = (event) => {
      if (pointerId !== event.pointerId) return;
      if (heroScene.hasPointerCapture(pointerId)) heroScene.releasePointerCapture(pointerId);
      pointerId = null;
    };
    heroScene.addEventListener("pointerup", stopDrag);
    heroScene.addEventListener("pointercancel", stopDrag);
    heroScene.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 18 : 9;
      if (event.key === "ArrowLeft") rotationY -= step;
      else if (event.key === "ArrowRight") rotationY += step;
      else if (event.key === "ArrowUp") rotationX -= step;
      else if (event.key === "ArrowDown") rotationX += step;
      else return;
      event.preventDefault();
      paintScene();
    });
    resetScene?.addEventListener("click", () => {
      rotationX = -8;
      rotationY = 0;
      paintScene();
      heroScene.focus({ preventScroll: true });
    });
  }

  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const dateInput = document.querySelector("#preferred-date");
  if (dateInput) dateInput.min = localToday;

  const sessionSelect = document.querySelector("#session");
  document.querySelectorAll(".session-pick").forEach((button) => {
    button.addEventListener("click", () => {
      if (sessionSelect) sessionSelect.value = button.dataset.session || "";
      document.querySelector("#registration")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      window.setTimeout(() => sessionSelect?.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    });
  });

  const destinationSelect = document.querySelector("#study-destination");
  document.querySelectorAll(".destination-point").forEach((button) => {
    button.addEventListener("click", () => {
      if (destinationSelect) destinationSelect.value = button.dataset.destination || "Not sure yet";
      document.querySelectorAll(".destination-point").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      document.querySelector("#registration")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      window.setTimeout(() => destinationSelect?.focus({ preventScroll: true }), reduceMotion ? 0 : 450);
    });
  });

  const form = document.querySelector("#booking-form");
  const confirmation = document.querySelector("#form-confirmation");
  const followupLink = document.querySelector("#whatsapp-followup");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const lines = [
      "Hello Eduvora, I’d like to request a counselling session.",
      "",
      "Name: " + data.get("name"),
      "Phone / WhatsApp: " + data.get("phone"),
      "Email: " + data.get("email"),
      "Preferred session: " + data.get("session"),
      "Preferred date: " + data.get("date"),
      "Preferred time: " + data.get("time"),
      "My location: " + data.get("location"),
      "Study destination: " + (data.get("destination") || "Not sure yet"),
      "Study interest / course: " + (String(data.get("course") || "").trim() || "Not specified"),
      "Message: " + (String(data.get("message") || "").trim() || "None"),
    ];
    const url = "https://wa.me/919207396363?text=" + encodeURIComponent(lines.join("\n"));
    if (followupLink) followupLink.href = url;
    if (confirmation) {
      confirmation.hidden = false;
      confirmation.focus({ preventScroll: true });
    }
    // Visitor reviews the request and sends it in WhatsApp; no booking or payment is completed here.
    window.open(url, "_blank", "noopener,noreferrer");
  });

  const year = document.querySelector("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
