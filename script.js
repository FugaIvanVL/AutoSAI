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
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(value)) + " ₽";

  /* ===== 4. Форма заявки → WhatsApp / Telegram ===== */
  const initRequestForm = () => {
    const requestForm = document.querySelector("[data-whatsapp-form]");
    if (!requestForm) return;

    const buildMessage = () => {
      const name = requestForm.elements.name.value.trim();
      const car = requestForm.elements.car.value.trim();
      const country = requestForm.elements.country.value;
      const budget = requestForm.elements.budget.value.trim();

      if (!name || !car) {
        requestForm.reportValidity();
        return null;
      }

      const lines = [
        "Здравствуйте! Хочу обсудить привоз автомобиля с АвтоСАИ.",
        `Меня зовут: ${name}`,
        `Ищу: ${car}`,
        `Направление: ${country}`
      ];

      if (budget && Number(budget) >= 0) {
        lines.push(`Планируемый бюджет: ${formatRubles(Number(budget))}`);
      }

      return lines.join("\n");
    };

    const openMessenger = (type) => {
      const text = buildMessage();
      if (!text) return;

      const encoded = encodeURIComponent(text);
      let url = "";

      if (type === "whatsapp") {
        url = "https://wa.me/79940160746?text=" + encoded;
      } else if (type === "telegram") {
        url = "https://t.me/autosai25?text=" + encoded;
      }

      if (!url) return;

      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) window.location.href = url;
    };

    const waBtn = requestForm.querySelector('[data-send="whatsapp"]');
    const tgBtn = requestForm.querySelector('[data-send="telegram"]');

    if (waBtn) {
      waBtn.addEventListener("click", (e) => {
        e.preventDefault();
        openMessenger("whatsapp");
      });
    }

    if (tgBtn) {
      tgBtn.addEventListener("click", (e) => {
        e.preventDefault();
        openMessenger("telegram");
      });
    }
  };

  /* ===== 5. Плавный скролл к якорям ===== */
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

  /* ===== 6. Свитки ===== */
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

  /* ===== 7. Курсы ЦБ РФ через JSONP ===== */
  window.CBR_RATES = { JPY: null, CNY: null, USD: null, EUR: null, date: null };

  window.CBR_XML_Daily_Ru = function (data) {
    const valute = data.Valute;
    const getRate = (code) => {
      if (!valute[code]) return null;
      return valute[code].Value / valute[code].Nominal;
    };

    window.CBR_RATES.JPY = getRate("JPY");
    window.CBR_RATES.CNY = getRate("CNY");
    window.CBR_RATES.USD = getRate("USD");
    window.CBR_RATES.EUR = getRate("EUR");
    window.CBR_RATES.date = data.Date;

    const list = document.getElementById("cbr-rates-list");
    const dateNode = document.getElementById("cbr-date");

    if (list) {
      const fmt = (v) => (v ? v.toFixed(2) + " ₽" : "—");
      list.innerHTML = `
        <span><strong>¥1 (Йена):</strong> ${fmt(window.CBR_RATES.JPY)}</span>
        <span><strong>¥1 (Юань):</strong> ${fmt(window.CBR_RATES.CNY)}</span>
        <span><strong>$1:</strong> ${fmt(window.CBR_RATES.USD)}</span>
        <span><strong>€1:</strong> ${fmt(window.CBR_RATES.EUR)}</span>
      `;
    }

    if (dateNode) dateNode.textContent = "Дата ЦБ: " + data.Date;
  };

  const loadCbrRates = () => {
    const s = document.createElement("script");
    s.src = "https://www.cbr-xml-daily.ru/daily_jsonp.js";
    s.async = true;
    s.onerror = () => {
      const list = document.getElementById("cbr-rates-list");
      if (list) list.textContent = "Не удалось загрузить курсы ЦБ. Используются резервные значения.";
    };
    document.head.appendChild(s);
  };

  /* ===== 8. Калькулятор растаможки ===== */
  const initCarCalculator = () => {
    const form = document.querySelector("#car-calculator");
    if (!form) return;

    const COUNTRY_EXPENSES = {
      japan: { amount: 130000, currency: "JPY", label: "Расходы по Японии" },
      china: { amount: 8000, currency: "CNY", label: "Расходы по Китаю" }
    };

    const countrySelect = form.elements.country;
    const currencySelect = form.elements.currency;
    const expensesNode = document.getElementById("country-expenses");

    const updateCountryUi = () => {
      const country = countrySelect.value;
      const exp = COUNTRY_EXPENSES[country];
      if (!exp || !expensesNode) return;

      currencySelect.value = exp.currency;

      const fmt = new Intl.NumberFormat("ru-RU").format(exp.amount);
      if (country === "japan") {
        expensesNode.innerHTML = `${exp.label}: <strong>${fmt} йен</strong><span class="star">*</span>
          <small>* Усреднённая стоимость. Зависит от удалённости аукциона от порта.</small>`;
      } else {
        expensesNode.innerHTML = `${exp.label}: <strong>${fmt} юаней</strong>
          <small>Фиксированная стоимость по направлению.</small>`;
      }
    };

    countrySelect.addEventListener("change", updateCountryUi);
    updateCountryUi();

    const getRates = () => {
      if (window.CBR_RATES && window.CBR_RATES.JPY && window.CBR_RATES.CNY && window.CBR_RATES.EUR) {
        return {
          JPY: window.CBR_RATES.JPY,
          CNY: window.CBR_RATES.CNY,
          EUR: window.CBR_RATES.EUR
        };
      }
      return { JPY: 0.518, CNY: 11.50, EUR: 98.00 };
    };

    const calcDuty = (priceRub, age, volume, EUR) => {
      if (age === "3to5") {
        let rateEur = 0;
        if (volume <= 1000) rateEur = 1.5;
        else if (volume <= 1500) rateEur = 1.7;
        else if (volume <= 1800) rateEur = 2.5;
        else if (volume <= 2300) rateEur = 2.7;
        else if (volume <= 3000) rateEur = 3.0;
        else rateEur = 3.6;
        return rateEur * volume * EUR;
      }

      if (age === "over5") {
        let rateEur = 0;
        if (volume <= 1000) rateEur = 3.0;
        else if (volume <= 1500) rateEur = 3.2;
        else if (volume <= 1800) rateEur = 3.5;
        else if (volume <= 3000) rateEur = 4.8;
        else rateEur = 5.7;
        return rateEur * volume * EUR;
      }

      const priceEur = priceRub / EUR;
      let percent = 0, minRate = 0;
      if (priceEur <= 8500) { percent = 0.54; minRate = 2.5; }
      else if (priceEur <= 16700) { percent = 0.48; minRate = 3.5; }
      else if (priceEur <= 42300) { percent = 0.48; minRate = 5.5; }
      else if (priceEur <= 84500) { percent = 0.48; minRate = 7.5; }
      else if (priceEur <= 169000) { percent = 0.48; minRate = 15; }
      else { percent = 0.48; minRate = 20; }

      return Math.max(priceRub * percent, minRate * volume * EUR);
    };

    const calcUtil = (age, volume, power) => {
      const base = 20000;
      if (power <= 160 && volume <= 3000) {
        return age === "under3" ? base * 0.17 : base * 0.26;
      }
      if (volume <= 2000 && power <= 190) return 900000;
      if (volume <= 2000) return 1200000;
      if (volume <= 3000) return 1500000;
      return 2000000;
    };

    const calcFee = (priceRub) => {
      if (priceRub <= 200000) return 775;
      if (priceRub <= 450000) return 1550;
      if (priceRub <= 1200000) return 3100;
      if (priceRub <= 2700000) return 8530;
      if (priceRub <= 4200000) return 13541;
      if (priceRub <= 5500000) return 21344;
      if (priceRub <= 10000000) return 49240;
      return 49240;
    };

    const updateMessengerLinks = (data) => {
      const fmt = (v) => formatRubles(v);

      const ageText = {
        under3: "до 3 лет",
        "3to5": "от 3 до 5 лет",
        over5: "старше 5 лет"
      }[data.age] || "—";

      const countryText = {
        japan: "Япония",
        china: "Китай"
      }[data.country] || "—";

      const currencyText = data.currency === "JPY" ? "йен" : "юаней";

      const lines = [
        "Здравствуйте! Хочу уточнить расчёт стоимости привоза автомобиля с АвтоСАИ.",
        "",
        `Страна: ${countryText}`,
        `Стоимость автомобиля: ${data.price} ${currencyText} (${fmt(data.priceRub)})`,
        `Возраст: ${ageText}`,
        `Объём двигателя: ${data.volume} см³`,
        `Мощность: ${data.power} л.с.`,
        `Расходы по стране: ${fmt(data.countryExpRub)}`,
        `Пошлина: ${fmt(data.duty)}`,
        `Утильсбор: ${fmt(data.util)}`,
        `Таможенный сбор: ${fmt(data.fee)}`,
        data.delivery ? `Доставка: ${fmt(data.delivery)}` : "Доставка: не указана",
        "",
        `Ориентировочный итог: ${fmt(data.total)}`,
        "",
        "Прошу связаться со мной для уточнения."
      ];

      const text = encodeURIComponent(lines.join("\n"));

      const waBtn = document.getElementById("send-whatsapp");
      const tgBtn = document.getElementById("send-telegram");

      if (waBtn) waBtn.href = `https://wa.me/79940160746?text=${text}`;
      if (tgBtn) tgBtn.href = `https://t.me/autosai25?text=${text}`;
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const price = Number(form.elements.price.value);
      const currency = form.elements.currency.value;
      const age = form.elements.age.value;
      const volume = Number(form.elements.volume.value);
      const power = Number(form.elements.power.value);
      const delivery = form.elements.delivery.value === "" ? 0 : Number(form.elements.delivery.value);
      const country = form.elements.country.value;

      if (!price || !volume || !power) return;

      const rates = getRates();
      const exp = COUNTRY_EXPENSES[country];

      const countryExpRub = exp.amount * (rates[exp.currency] || 1);
      const rate = rates[currency] || 1;
      const priceRub = price * rate;
      const duty = calcDuty(priceRub, age, volume, rates.EUR);
      const util = calcUtil(age, volume, power);
      const fee = calcFee(priceRub);
      const total = priceRub + countryExpRub + duty + util + fee + delivery + 50000;

      document.querySelector("#calc-total").textContent = formatRubles(total);
      document.querySelector("#result-car").textContent = formatRubles(priceRub);
      document.querySelector("#result-country-exp").textContent = formatRubles(countryExpRub);
      document.querySelector("#result-duty").textContent = formatRubles(duty);
      document.querySelector("#result-util").textContent = formatRubles(util);
      document.querySelector("#result-fee").textContent = formatRubles(fee);
      document.querySelector("#result-delivery").textContent = delivery ? formatRubles(delivery) : "Не указана";
      document.querySelector("#calc-status").textContent =
        "Ориентир по введённым параметрам. Точный расчёт — у менеджера.";

      updateMessengerLinks({
        price, currency, age, volume, power, delivery, country,
        priceRub, countryExpRub, duty, util, fee, total
      });
    });
  };
  /* ===== 9. Снег на всех страницах ===== */
  const initSnow = () => {
    if (document.getElementById("snow-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "snow-canvas";
    canvas.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:9999;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let width, height;
    let particles = [];

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    const particleCount = 150;
    const colors = ["#ffffff", "#fdfaf1", "#e6e2d8"];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 1,
        speedY: Math.random() * 1 + 0.5,
        speedX: Math.random() * 1 - 0.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;
      }
      requestAnimationFrame(animate);
    };

    animate();
  };
  /* ===== Запуск ===== */
  const init = async () => {
    await Promise.all([
      loadPart("header.html", "site-header"),
      loadPart("footer.html", "site-footer")
    ]);

    initMenu();
    initYear();
    initRequestForm();
    initSmoothScroll();
    initScrollLabels();
    loadCbrRates();
    initCarCalculator();
    initSnow();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
    /* ===== 9. Снег на всех страницах ===== */
  const initSnow = () => {
    // Если канвас уже есть — не создаём второй
    if (document.getElementById("snow-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "snow-canvas";
    canvas.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; pointer-events:none; z-index:9999;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let width, height;
    let particles = [];

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    const particleCount = 150;
    const colors = ["#ffffff", "#fdfaf1", "#e6e2d8"];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 2 + 1,
        speedY: Math.random() * 1 + 0.5,
        speedX: Math.random() * 1 - 0.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;
      }
      requestAnimationFrame(animate);
    };

    animate();
  };
})();
