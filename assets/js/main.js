(function () {
  "use strict";

  const body = document.body;
  const header = document.getElementById("site-header");
  const progress = document.querySelector(".scroll-progress");
  const nav = document.getElementById("site-nav");
  const navToggle = document.querySelector(".nav-toggle");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header, progress, active nav, parallax ---------- */

  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  let ticking = false;

  function updateParallax() {
    if (reduceMotion || window.innerWidth < 761) {
      parallaxEls.forEach(function (el) {
        el.style.setProperty("--parallax", "0px");
      });
      return;
    }

    const viewport = window.innerHeight;
    parallaxEls.forEach(function (el) {
      const wrap = el.closest(".parallax-wrap") || el.parentElement;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > viewport + 120) return;
      const speed = parseFloat(el.dataset.parallax) || 14;
      const offset = ((rect.top + rect.height / 2 - viewport / 2) / viewport) * speed;
      el.style.setProperty("--parallax", (-offset).toFixed(2) + "px");
    });
  }

  function updateActiveNav() {
    if (!sections.length) return;
    const marker = window.scrollY + Math.min(180, window.innerHeight * 0.27);
    let currentId = "";

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) currentId = section.id;
    });

    navLinks.forEach(function (link) {
      const isCurrent = link.getAttribute("href") === "#" + currentId;
      if (isCurrent) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) {
      progress.style.transform = "scaleX(" + (scrollable > 0 ? Math.min(y / scrollable, 1) : 0) + ")";
    }

    updateActiveNav();
    updateParallax();
  }

  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        onScroll();
        ticking = false;
      });
    },
    { passive: true }
  );

  window.addEventListener("resize", function () {
    updateParallax();
    if (window.innerWidth > 980) closeMenu();
  });

  onScroll();

  /* ---------- Reveal on scroll ---------- */

  const revealEls = Array.from(document.querySelectorAll("[data-reveal], [data-stagger]"));

  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.from(group.children).forEach(function (child, index) {
      child.style.setProperty("--i", String(index));
    });
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Mobile menu ---------- */

  let lastFocused = null;

  function openMenu() {
    if (!nav || !navToggle) return;
    lastFocused = document.activeElement;
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Закрыть меню");
    body.classList.add("menu-open", "no-scroll");
    const firstLink = nav.querySelector(".nav__link");
    if (firstLink) window.setTimeout(function () { firstLink.focus(); }, 80);
  }

  function closeMenu(restoreFocus) {
    if (!nav || !navToggle) return;
    if (!nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
    body.classList.remove("menu-open", "no-scroll");
    if (restoreFocus && lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });
  }

  if (nav) {
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav && nav.classList.contains("is-open")) {
      closeMenu(true);
    }
  });

  /* ---------- Gallery ---------- */

  const gallery = document.getElementById("comfort-gallery");
  const galleryPrev = document.querySelector("[data-gallery-prev]");
  const galleryNext = document.querySelector("[data-gallery-next]");

  function galleryStep() {
    if (!gallery) return 320;
    const first = gallery.querySelector(".gallery__item");
    if (!first) return 320;
    const styles = window.getComputedStyle(gallery);
    const gap = parseFloat(styles.columnGap || styles.gap) || 16;
    return first.getBoundingClientRect().width + gap;
  }

  function updateGalleryButtons() {
    if (!gallery) return;
    if (galleryPrev) galleryPrev.disabled = gallery.scrollLeft <= 4;
    if (galleryNext) {
      galleryNext.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 4;
    }
  }

  if (gallery && galleryPrev && galleryNext) {
    galleryPrev.addEventListener("click", function () {
      gallery.scrollBy({ left: -galleryStep(), behavior: reduceMotion ? "auto" : "smooth" });
    });

    galleryNext.addEventListener("click", function () {
      gallery.scrollBy({ left: galleryStep(), behavior: reduceMotion ? "auto" : "smooth" });
    });

    gallery.addEventListener("scroll", updateGalleryButtons, { passive: true });

    gallery.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        galleryNext.click();
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        galleryPrev.click();
      }
    });

    if ("ResizeObserver" in window) {
      new ResizeObserver(updateGalleryButtons).observe(gallery);
    }
    window.setTimeout(updateGalleryButtons, 150);
  }

  /* ---------- Lightbox ---------- */

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxItems = Array.from(document.querySelectorAll(".gallery__item"));
  let lightboxIndex = 0;

  function showLightboxItem(index) {
    if (!lightboxItems.length || !lightbox) return;
    lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[lightboxIndex];
    const image = item.querySelector("img");
    if (lightboxImg) {
      lightboxImg.src = item.dataset.full || (image ? image.src : "");
      lightboxImg.alt = image ? image.alt : "";
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = item.dataset.caption || "";
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    showLightboxItem(index);
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
    body.classList.add("no-scroll");
  }

  function moveLightbox(direction) {
    showLightboxItem(lightboxIndex + direction);
  }

  lightboxItems.forEach(function (item, index) {
    item.addEventListener("click", function () {
      openLightbox(index);
    });
  });

  if (lightbox) {
    const closeBtn = lightbox.querySelector("[data-lightbox-close]");
    const prevBtn = lightbox.querySelector("[data-lightbox-prev]");
    const nextBtn = lightbox.querySelector("[data-lightbox-next]");

    if (closeBtn) closeBtn.addEventListener("click", function () { lightbox.close(); });
    if (prevBtn) prevBtn.addEventListener("click", function () { moveLightbox(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { moveLightbox(1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        moveLightbox(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveLightbox(-1);
      }
    });

    lightbox.addEventListener("close", function () {
      body.classList.remove("no-scroll");
      lightboxImg.removeAttribute("src");
    });
  }

  /* ---------- Privacy dialog ---------- */

  const privacyDialog = document.getElementById("privacy-dialog");
  const privacyOpeners = document.querySelectorAll("[data-open-privacy]");

  if (privacyDialog) {
    privacyOpeners.forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        if (typeof privacyDialog.showModal === "function") {
          privacyDialog.showModal();
        } else {
          privacyDialog.setAttribute("open", "");
        }
        body.classList.add("no-scroll");
      });
    });

    const privacyClose = privacyDialog.querySelector("[data-close-privacy]");
    if (privacyClose) {
      privacyClose.addEventListener("click", function () {
        privacyDialog.close();
      });
    }

    privacyDialog.addEventListener("click", function (event) {
      if (event.target === privacyDialog) privacyDialog.close();
    });

    privacyDialog.addEventListener("close", function () {
      body.classList.remove("no-scroll");
    });
  }

  /* ---------- Booking form ---------- */

  const form = document.getElementById("booking-form");
  const nameInput = document.getElementById("name");
  const phoneInput = document.getElementById("phone");
  const datesInput = document.getElementById("dates");
  const guestsInput = document.getElementById("guests");
  const commentInput = document.getElementById("comment");
  const transferInput = document.getElementById("transfer");
  const consentInput = document.getElementById("consent");
  const websiteInput = document.getElementById("website");
  const formSuccess = document.getElementById("form-success");
  const waFallback = document.getElementById("wa-fallback");
  const formError = document.getElementById('form-error');

  function setError(input, message) {
    if (!input) return;
    const error = document.getElementById(input.id + "-error");
    if (error) {
      error.textContent = message || "";
      error.classList.toggle("is-visible", Boolean(message));
    }
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  function formatPhone(value) {
    let digits = value.replace(/\D/g, "");
    if (!digits) return "";
    if (digits.charAt(0) === "8") digits = "7" + digits.slice(1);
    if (digits.charAt(0) !== "7") digits = "7" + digits;
    digits = digits.slice(0, 11);

    let result = "+7";
    if (digits.length > 1) result += " (" + digits.slice(1, 4);
    if (digits.length >= 4) result += ")";
    if (digits.length >= 5) result += " " + digits.slice(4, 7);
    if (digits.length >= 8) result += "-" + digits.slice(7, 9);
    if (digits.length >= 10) result += "-" + digits.slice(9, 11);
    return result;
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      const formatted = formatPhone(phoneInput.value);
      phoneInput.value = formatted;
      if (phoneInput.value) setError(phoneInput, "");
    });

    phoneInput.addEventListener("blur", function () {
      if (phoneInput.value && phoneInput.value.replace(/\D/g, "").length < 11) {
        setError(phoneInput, "Введите номер полностью — 10 цифр после +7.");
      }
    });
  }

  [nameInput, datesInput].forEach(function (input) {
    if (!input) return;
    input.addEventListener("input", function () {
      if (input.value.trim()) setError(input, "");
    });
  });

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      // collect values
      const nameValue = nameInput ? nameInput.value.trim() : "";
      const phoneDigits = phoneInput ? phoneInput.value.replace(/\D/g, "") : "";
      const datesValue = datesInput ? datesInput.value.trim() : "";
      const guestsValue = guestsInput ? guestsInput.value.trim() : "";
      const commentValue = commentInput ? commentInput.value.trim() : "";
      const transferValue = transferInput ? (transferInput.checked ? 'true' : 'false') : 'false';
      const consentChecked = consentInput ? consentInput.checked : false;
      const websiteValue = websiteInput ? websiteInput.value.trim() : '';

      let firstInvalid = null;

      // validation
      if (nameValue.length < 2) {
        setError(nameInput, "Напишите, как к вам обращаться.");
        firstInvalid = firstInvalid || nameInput;
      } else {
        setError(nameInput, "");
      }

      if (phoneDigits.length !== 11 || phoneDigits.charAt(0) !== "7") {
        setError(phoneInput, "Введите номер полностью — 10 цифр после +7.");
        firstInvalid = firstInvalid || phoneInput;
      } else {
        setError(phoneInput, "");
      }

      if (datesValue.length < 3) {
        setError(datesInput, "Укажите хотя бы месяц или примерные даты.");
        firstInvalid = firstInvalid || datesInput;
      } else {
        setError(datesInput, "");
      }

      if (guestsValue === '' || Number(guestsValue) < 1) {
        setError(guestsInput, "Укажите количество гостей.");
        firstInvalid = firstInvalid || guestsInput;
      } else {
        setError(guestsInput, "");
      }

      if (!consentChecked) {
        setError(consentInput, "Требуется согласие на обработку персональных данных.");
        firstInvalid = firstInvalid || consentInput;
      } else {
        setError(consentInput, "");
      }

      if (firstInvalid) {
        if (firstInvalid.focus) firstInvalid.focus();
        if (formSuccess) formSuccess.hidden = true;
        return;
      }

      // prepare payload for server
      const payloadObj = {
        name: nameValue,
        phone: phoneInput.value,
        dates: datesValue,
        guests: guestsValue,
        transfer: transferValue,
        comment: commentValue,
        page: location.pathname + location.hash,
        source: document.referrer || '',
        utm: '' ,
        website: websiteValue
      };

      // create URLSearchParams to avoid preflight
      const params = new URLSearchParams(payloadObj).toString();

      // UI: disable submit and show spinner
      const submitBtn = form.querySelector('button[type="submit"]');
      const origBtnHtml = submitBtn ? submitBtn.innerHTML : null;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn__spinner" aria-hidden="true"></span> Отправляем...';
      }

      // choose endpoint from config
      const endpoint = (window.SITE_CONFIG && window.SITE_CONFIG.leadEndpoint) ? window.SITE_CONFIG.leadEndpoint : '';

      function finishSuccess() {
        if (formSuccess) {
          formSuccess.hidden = false;
          if (formSuccess.querySelector('#form-success-title')) formSuccess.querySelector('#form-success-title').textContent = 'Заявка принята!';
          if (formSuccess.querySelector('#form-success-text')) formSuccess.querySelector('#form-success-text').textContent = 'Мы получили её и перезвоним в течение 15 минут.';
          formSuccess.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
        }
      }

      function finishError() {
        if (formError) formError.hidden = false;
        if (formSuccess) formSuccess.hidden = true;
      }

      // set wa fallback link regardless
      const waMessage = "Здравствуйте! Хочу забронировать номер в гостевом доме «У Антонины».\n\n" +
        "Имя: " + payloadObj.name + "\n" +
        "Телефон: " + payloadObj.phone + "\n" +
        "Даты: " + payloadObj.dates + "\n" +
        "Гостей: " + payloadObj.guests + "\n" +
        "Трансфер: " + (payloadObj.transfer === 'true' ? 'Да' : 'Нет') + "\n" +
        (payloadObj.comment ? ('Комментарий: ' + payloadObj.comment + "\n") : '');
      const waNum = (window.SITE_CONFIG && window.SITE_CONFIG.whatsappNumber) ? window.SITE_CONFIG.whatsappNumber : '79097588834';
      const waUrl = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(waMessage);
      if (waFallback) waFallback.href = waUrl;

      if (!endpoint) {
        // no endpoint configured — fallback to opening WhatsApp only
        window.open(waUrl, '_blank', 'noopener');
        finishSuccess();
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = origBtnHtml; }
        return;
      }

      // send to Apps Script endpoint
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      }).then(function (res) {
        return res.json().catch(function () { return { ok: false }; });
      }).then(function (json) {
        if (json && json.ok) {
          finishSuccess();
          // open WhatsApp as duplicate (optional)
          window.open(waUrl, '_blank', 'noopener');
        } else {
          finishError();
        }
      }).catch(function (err) {
        console.error('Lead submit error', err);
        finishError();
      }).finally(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = origBtnHtml; }
      });
    });
  }

  /* ---------- Misc ---------- */

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
