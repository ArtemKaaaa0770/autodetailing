/* =========================================================
   DetailPro — общий скрипт сайта
   Настройки, мессенджеры, бургер-меню, активная навигация,
   аккордеон FAQ, фильтр портфолио, лайтбокс.
   ========================================================= */
(() => {
  'use strict';

  /* ---------- 1. ЕДИНЫЕ НАСТРОЙКИ СТУДИИ ---------- */
  const CONTACTS = {
    studioName: 'DetailPro',
    city: 'Казань',
    telegramUsername: 'detailpro_kzn',          // без @
    whatsappPhone: '79000000000',               // только цифры, с кодом страны
    displayPhone: '+7 (900) 000-00-00',
    phoneHref: '+79000000000',
    address: 'г. Казань, ул. Примерная, 1, бокс 3',
    workHours: 'Пн–Сб: 09:00–20:00, Вс: выходной'
  };

  const DEFAULT_MESSAGE =
    'Здравствуйте! Хочу рассчитать стоимость детейлинга. Пришлю 2–3 фото автомобиля.';

  /* ---------- 2. АВТОПОДСТАНОВКА ТЕКСТА В МЕССЕНДЖЕРЫ ---------- */
  // Текст сообщения: если кнопка относится к услуге (data-service),
  // в сообщение подставляются название и цена; иначе — data-msg или текст по умолчанию.
  function buildMessage(el) {
    const service = el.dataset.service;
    const price = el.dataset.price;
    if (service) {
      const pricePart = price ? ` (${price})` : '';
      return `Здравствуйте! Хочу записаться на услугу «${service}»${pricePart}. Подскажите, пожалуйста, детали и ближайшее время.`;
    }
    return el.dataset.msg || DEFAULT_MESSAGE;
  }

  function buildHref(messenger, text) {
    const encoded = encodeURIComponent(text);
    switch (messenger) {
      case 'telegram':
        return `https://t.me/${CONTACTS.telegramUsername}?text=${encoded}`;
      case 'whatsapp':
        return `https://wa.me/${CONTACTS.whatsappPhone}?text=${encoded}`;
      case 'phone':
        return `tel:${CONTACTS.phoneHref}`;
      default:
        return '#';
    }
  }

  function initMessengerLinks() {
    document.querySelectorAll('[data-messenger]').forEach((el) => {
      const type = el.dataset.messenger;
      const text = buildMessage(el);
      el.setAttribute('href', buildHref(type, text));
      if (type !== 'phone') {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  /* ---------- 3. ПОДСТАНОВКА КОНТАКТОВ В РАЗМЕТКУ ---------- */
  function initContacts() {
    document.querySelectorAll('[data-contact]').forEach((el) => {
      const value = CONTACTS[el.dataset.contact];
      if (value !== undefined) el.textContent = value;
    });
    document.querySelectorAll('[data-tel]').forEach((el) => {
      el.setAttribute('href', `tel:${CONTACTS.phoneHref}`);
    });
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- 4. АКТИВНЫЙ ПУНКТ МЕНЮ ---------- */
  function initActiveNav() {
    const current = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav]').forEach((link) => {
      const target = (link.getAttribute('href') || '').split('#')[0].split('/').pop() || 'index.html';
      if (target === current) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- 5. БУРГЕР-МЕНЮ ---------- */
  function initBurger() {
    const btn = document.getElementById('burger');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const isHidden = menu.classList.toggle('hidden');
      const isOpen = !isHidden;
      btn.setAttribute('aria-expanded', String(isOpen));
      btn.classList.toggle('is-open', isOpen);
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.add('hidden');
        btn.setAttribute('aria-expanded', 'false');
        btn.classList.remove('is-open');
      });
    });
  }

  /* ---------- 6. АККОРДЕОН FAQ ---------- */
  function initAccordion() {
    document.querySelectorAll('[data-accordion]').forEach((acc) => {
      const buttons = acc.querySelectorAll('[data-acc-btn]');

      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const panel = btn.nextElementSibling;
          const icon = btn.querySelector('[data-acc-icon]');
          const wasOpen = btn.getAttribute('aria-expanded') === 'true';

          // Закрываем все пункты этого аккордеона
          buttons.forEach((b) => {
            b.setAttribute('aria-expanded', 'false');
            const p = b.nextElementSibling;
            p.style.maxHeight = null;
            const i = b.querySelector('[data-acc-icon]');
            if (i) i.classList.remove('rotate-45');
          });

          // Открываем выбранный, если он был закрыт
          if (!wasOpen) {
            btn.setAttribute('aria-expanded', 'true');
            panel.style.maxHeight = `${panel.scrollHeight}px`;
            if (icon) icon.classList.add('rotate-45');
          }
        });
      });
    });
  }

  /* ---------- 7. ФИЛЬТР ПОРТФОЛИО ---------- */
  function initPortfolioFilter() {
    const filters = document.querySelectorAll('[data-filter]');
    const items = document.querySelectorAll('[data-category]');
    if (!filters.length || !items.length) return;

    filters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.dataset.filter;

        filters.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        items.forEach((item) => {
          const show = value === 'all' || item.dataset.category === value;
          item.classList.toggle('hidden', !show);
        });
      });
    });
  }

  /* ---------- 8. ЛАЙТБОКС ---------- */
  function initLightbox() {
    const triggers = document.querySelectorAll('[data-lightbox]');
    if (!triggers.length) return;

    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Просмотр фото');
    box.innerHTML = `
      <button type="button" class="lb-close" aria-label="Закрыть">&times;</button>
      <button type="button" class="lb-nav lb-prev" aria-label="Предыдущее фото">&#10094;</button>
      <figure class="lb-figure">
        <img alt="" />
        <figcaption></figcaption>
      </figure>
      <button type="button" class="lb-nav lb-next" aria-label="Следующее фото">&#10095;</button>`;
    document.body.appendChild(box);

    const img = box.querySelector('img');
    const caption = box.querySelector('figcaption');
    let list = [];
    let index = 0;

    const visibleTriggers = () =>
      Array.from(document.querySelectorAll('[data-lightbox]')).filter((el) => !el.closest('.hidden'));

    function show(i) {
      index = (i + list.length) % list.length;
      const el = list[index];
      img.src = el.dataset.lightbox;
      img.alt = el.dataset.caption || '';
      caption.textContent = el.dataset.caption || '';
    }

    function open(el) {
      list = visibleTriggers();
      show(Math.max(0, list.indexOf(el)));
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    }

    function close() {
      box.classList.remove('open');
      document.body.style.overflow = '';
      img.removeAttribute('src');
    }

    triggers.forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        open(el);
      });
    });

    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', (e) => {
      e.stopPropagation();
      show(index - 1);
    });
    box.querySelector('.lb-next').addEventListener('click', (e) => {
      e.stopPropagation();
      show(index + 1);
    });
    box.addEventListener('click', (e) => {
      if (e.target === box || e.target.classList.contains('lb-figure')) close();
    });

    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
  }

  /* ---------- ЗАПУСК ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initContacts();
    initMessengerLinks();
    initActiveNav();
    initBurger();
    initAccordion();
    initPortfolioFilter();
    initLightbox();
  });

  // Фолбэк для фото: если файл не найден, убираем битый <img>, остаётся градиент фона
  document.addEventListener('error', (e) => {
    const el = e.target;
    if (el instanceof HTMLImageElement && el.dataset.fallback !== 'keep') {
      el.style.display = 'none';
    }
  }, true);

  // Экспорт настроек для отладки и повторного использования
  window.DetailPro = { CONTACTS };
})();
