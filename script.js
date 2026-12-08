(() => {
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
  }

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  const formatRubles = (value) =>
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) + " ₽";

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

      document.querySelector("#calc-total").textContent = formatRubles(total);
      document.querySelector("#result-car").textContent = formatRubles(car);
      document.querySelector("#result-delivery").textContent =
        delivery === null ? "Не указана" : formatRubles(delivery);
      document.querySelector("#result-fees").textContent =
        fees === null ? "Не указаны" : formatRubles(fees);
      document.querySelector("#calc-status").textContent = incomplete
        ? "Это сумма только известных расходов. Неуказанные расходы в итог не включены."
        : "Ориентир по введённым вами суммам. Точный расчёт уточните у менеджера.";
    });
  }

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

      if (!opened) {
        window.location.href = url;
      }
    });
  }
})();