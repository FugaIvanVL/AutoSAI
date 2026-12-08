(() => {
  /* ===== 1. Подстановка шапки и подвала ===== */
  const loadPart = async (url, targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    try {
      const res = await fetch(url, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      target.innerHTML = await res.text();
      const current = location.pathname.split("/").pop() || "index.html";
      target.querySelectorAll(".main-nav a, .mobile-nav a").forEach((a) => {
        const href = a.getAttribute("href") || "";
        if (href === current) a.setAttribute("aria-current", "page");
      });
    } catch (e) {
      console.warn("Не удалось загрузить", url, e);
    }
  };

  const initMenu = () => {
    const menuButton = document.querySelector(".menu-toggle");
    const mobileMenu = document.querySelector(".mobile-nav");
    if (!menuButton || !mobileMenu) return;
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
  };

  /* ===== 2. Год в подвале ===== */
  const initYear = () => {
    document.querySelectorAll("[data-year]").forEach((node) => {
      node.textContent = String(new Date().getFullYear());
    });
  };

  /* ===== 3. Форматирование рублей ===== */
  const formatRubles = (value) =>
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " ₽";

  /* ===== 4. Калькулятор ===== */
  const initCalculator = () => {
    const calculator = document.querySelector("#car-calculator");
    if (!calculator) return;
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
  };

  /* ===== 5. Форма заявки → WhatsApp ===== */
  const initRequestForm = () => {
    const requestForm = document.querySelector("[data-whatsapp-form]");
    if (!requestForm) return;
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
  };

  /* ===== 6. Плавный скролл к якорям ===== */
  const initSmoothScroll = () => {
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
  };

  /* ===== 7. Прорисовка вертикальных надписей-свитков ===== */
  const initScrollLabels = () => {
    const scrollLabels = document.querySelectorAll(".scroll-label");
    if (!scrollLabels.length) return;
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
  };

  /* ===== Запуск ===== */
  document.addEventListener("DOMContentLoaded", async () => {
    await Promise.all([
      loadPart("header.html", "site-header"),
      loadPart("footer.html", "site-footer")
    ]);
    initMenu();
    initYear();
    initCalculator();
    initRequestForm();
    initSmoothScroll();
    initScrollLabels();
  });
})();