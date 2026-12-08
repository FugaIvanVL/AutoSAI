(() => {
  /* ===== 1. Мобильное меню ===== */
  const menuButton = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector(".mobile-nav");

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("is-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Открыть меню");
      });
    });
    document.addEventListener("click", (event) => {
      if (!mobileMenu.classList.contains("is-open")) return;
      if (mobileMenu.contains(event.target) || menuButton.contains(event.target)) return;
      mobileMenu.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Открыть меню");
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!mobileMenu.classList.contains("is-open")) return;
      mobileMenu.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Открыть меню");
      menuButton.focus();
    });
  }

  /* ===== 2. Год в подвале ===== */
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  /* ===== 3. Форматирование рублей ===== */
  const formatRubles = (value) =>
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " ₽";

  /* ===== 4. Калькулятор ===== */
  const calculator = document.querySelector("#car-calculator");
  if (calculator) {
    calculator.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!calculator.reportValidity()) return;
      const carField = calculator.elements.car;
      const deliveryField = calculator.elements.delivery;
      const feesField = calculator.elements.fees;
      const car = Number(carField.value);
      const delivery = deliveryField.value === "" ? null : Number(deliveryField.value);
      const fees = feesField.value === "" ? null : Number(feesField.value);
      if (!Number.isFinite(car) || car < 0 ||
          (delivery !== null && (!Number.isFinite(delivery) || delivery < 0)) ||
          (fees !== null && (!Number.isFinite(fees) || fees < 0))) return;
      const total = car + (delivery ?? 0) + (fees ?? 0) + 50000;
      const incomplete = delivery === null || fees === null;
      const totalNode = document.querySelector("#calc-total");
      const carNode = document.querySelector("#result-car");
      const deliveryNode = document.querySelector("#result-delivery");
      const feesNode = document.querySelector("#result-fees");
      const statusNode = document.querySelector("#calc-status");
      if (totalNode) totalNode.textContent = formatRubles(total);
      if (carNode) carNode.textContent = formatRubles(car);
      if (deliveryNode) deliveryNode.textContent = delivery === null ? "Не указана" : formatRubles(delivery);
      if (feesNode) feesNode.textContent = fees === null ? "Не указаны" : formatRubles(fees);
      if (statusNode) statusNode.textContent = incomplete
        ? "Это сумма только известных расходов. Неуказанные расходы в итог не включены."
        : "Ориентир по введённым вами суммам. Точный расчёт уточните у менеджера.";
    });
  }

  /* ===== 5. Форма заявки → WhatsApp ===== */
  const requestForm = document.querySelector("[data-whatsapp-form]");
  if (requestForm) {
    requestForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requestForm.reportValidity()) return;
      const name = requestForm.elements.name.value.trim();
      const car = requestForm.elements.car.value.trim();
      const country = requestForm.elements.country.value;
      const budget = requestForm.elements.budget.value.trim();
      if (!name || !car) return;
      const lines = [
        "Здравствуйте! Хочу обсудить привоз автомобиля с АвтоСАИ.",
        `Меня зовут: ${name}`,
        `Ищу: ${car}`,
        `Направление: ${country}`
      ];
      if (budget && Number(budget) >= 0) {
        lines.push(`Планируемый бюджет: ${formatRubles(Number(budget))}`);
      }
      const url = "https://wa.me/79940160746?text=" + encodeURIComponent(lines.join("\n"));
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = url;
    });
  }

  /* ===== 6. Плавный скролл к якорям ===== */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href === "#" || href === "#main") return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      const header = document.querySelector(".site-header");
      const offset = header ? header.offsetHeight + 16 : 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
      history.replaceState(null, "", href);
    });
  });

  /* ===== 7. Анимация «кисть» для заголовков ===== */
  const brushTitles = document.querySelectorAll(".brush-title");
  if (brushTitles.length) {
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-painted");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -12% 0px", threshold: 0.2 });
      brushTitles.forEach((el) => io.observe(el));
    } else {
      brushTitles.forEach((el) => el.classList.add("is-painted"));
    }
  }

  /* ===== 8. Прорисовка вертикальных надписей-свитков ===== */
  const scrollLabels = document.querySelectorAll(".scroll-label");
  if (scrollLabels.length) {
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-drawn");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
      scrollLabels.forEach((el) => io.observe(el));
    } else {
      scrollLabels.forEach((el) => el.classList.add("is-drawn"));
    }
  }

  /* ===== 9. Переключатель темы Япония / Китай / Ночь ===== */
  const THEME_KEY = "autosai-theme";
  const themeButtons = document.querySelectorAll("[data-theme-set]");
  const validThemes = ["japan", "china", "night"];

  const applyTheme = (theme) => {
    if (!validThemes.includes(theme)) theme = "japan";
    document.body.setAttribute("data-theme", theme);
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeSet === theme));
    });
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  };

  if (themeButtons.length) {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(saved && validThemes.includes(saved) ? saved : "japan");
    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.dataset.themeSet));
    });
  } else if (!document.body.getAttribute("data-theme")) {
    document.body.setAttribute("data-theme", "japan");
  }
})();
