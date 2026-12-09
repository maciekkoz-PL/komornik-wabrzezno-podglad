/**
 * Komornik Sądowy przy Sądzie Rejonowym w Wąbrzeźnie — Karolina Pokora-Urbańska
 * 1. Live office status in Europe/Warsaw timezone
 * 2. One-click clipboard copy with fallback & ARIA live toast confirmation
 * 3. Native <dialog> expandable Google Map modal with focus restoration
 * 4. Accessible mobile navigation drawer
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Live Office Status (Europe/Warsaw)
     Mon: 8:30–17:00 | Tue–Fri: 8:30–15:15 | Hidden when closed
     ------------------------------------------------------------------------ */
  function updateOfficeStatus() {
    const statusWrap = document.getElementById('office-status');
    const statusTextEl = document.getElementById('office-status-text');
    const statusDotEl = document.getElementById('office-status-dot');
    if (!statusWrap || !statusTextEl || !statusDotEl) return;

    try {
      const parts = new Intl.DateTimeFormat('pl-PL', {
        timeZone: 'Europe/Warsaw',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(new Date());

      const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      const day = (map.weekday || '').toLowerCase();
      const hour = parseInt(map.hour, 10);
      const minute = parseInt(map.minute, 10);
      const mins = hour * 60 + minute;

      let isOpen = false;
      let label = '';

      if (day.startsWith('pon')) {
        isOpen = mins >= 8 * 60 + 30 && mins < 17 * 60;
        if (isOpen) label = 'Kancelaria czynna dziś do 17:00';
      } else if (
        day.startsWith('wt') ||
        day.startsWith('śr') ||
        day.startsWith('czw') ||
        day.startsWith('pt')
      ) {
        isOpen = mins >= 8 * 60 + 30 && mins < 15 * 60 + 15;
        if (isOpen) label = 'Kancelaria czynna dziś do 15:15';
      }

      if (isOpen) {
        statusTextEl.textContent = label;
        statusDotEl.classList.add('status-dot--open');
        statusWrap.hidden = false;
      } else {
        statusWrap.hidden = true;
        statusTextEl.textContent = '';
      }
    } catch (_) {
      statusWrap.hidden = true;
      statusTextEl.textContent = '';
    }
  }

  /* ------------------------------------------------------------------------
     2. One-Click Clipboard Copy + ARIA Live Toast
     ------------------------------------------------------------------------ */
  function initCopyButtons() {
    const toast = document.getElementById('copy-toast');
    let toastTimer = null;

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.setAttribute('data-visible', 'true');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toast.setAttribute('data-visible', 'false');
      }, 2400);
    }

    document.querySelectorAll('[data-copy]').forEach((btn) => {
      const labelNode = btn.querySelector('.copy-btn__label');
      const originalText = labelNode ? labelNode.textContent : 'Kopiuj';

      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy') || '';
        const label = btn.getAttribute('data-copy-label') || 'Dane';

        let copied = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(value);
            copied = true;
          } catch (_) {
            copied = false;
          }
        }

        if (!copied) {
          try {
            const ta = document.createElement('textarea');
            ta.value = value;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            copied = document.execCommand('copy');
            document.body.removeChild(ta);
          } catch (_) {
            copied = false;
          }
        }

        if (copied) {
          btn.setAttribute('data-copied', 'true');
          if (labelNode) labelNode.textContent = 'Skopiowano';
          showToast('Skopiowano: ' + label);
          setTimeout(() => {
            btn.setAttribute('data-copied', 'false');
            if (labelNode) labelNode.textContent = originalText;
          }, 2200);
        } else {
          showToast('Nie udało się skopiować — zaznacz tekst ręcznie.');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Expandable Mini Google Map Modal (<dialog>)
     ------------------------------------------------------------------------ */
  function initMapModal() {
    const modal = document.getElementById('map-modal');
    const closeBtn = document.getElementById('close-map-modal');
    const triggers = Array.from(document.querySelectorAll('#open-map-modal, [data-open-map-modal]'));
    if (!modal || !closeBtn || !triggers.length) return;

    let lastTrigger = null;

    function restoreFocus() {
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    function openModal(trigger) {
      lastTrigger = trigger || document.activeElement;
      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
      closeBtn.focus();
    }

    function closeModal() {
      if (typeof modal.close === 'function' && modal.open) {
        modal.close();
      } else {
        modal.removeAttribute('open');
        restoreFocus();
      }
    }

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn));
    });
    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    modal.addEventListener('close', restoreFocus);
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const drawer = document.getElementById('nav-mobile');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('data-open', String(open));
    }

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!open);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.site-header')) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Crisp Mobile Touch & Finger-Press Feedback (.is-pressed)
     ------------------------------------------------------------------------ */
  function initTouchPressFeedback() {
    document.addEventListener('touchstart', () => {}, { passive: true });

    const selector = '.btn, .copy-btn, .topic-link, .faq-item__summary, .nav-cta, .nav-toggle, .nav-mobile a';
    let activeEl = null;
    let activePointerId = null;
    let releaseTimer = null;
    let startX = 0;
    let startY = 0;

    function clearAllPressed() {
      clearTimeout(releaseTimer);
      releaseTimer = null;
      activeEl = null;
      activePointerId = null;
      document.querySelectorAll('.is-pressed').forEach((node) => {
        node.classList.remove('is-pressed');
      });
    }

    document.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      const el = e.target.closest(selector);
      if (!el) return;
      clearAllPressed();
      activeEl = el;
      activePointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add('is-pressed');
    });

    document.addEventListener('pointermove', (e) => {
      if (!activeEl || e.pointerId !== activePointerId) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 14) {
        clearAllPressed();
      }
    });

    document.addEventListener('pointerup', (e) => {
      if (!activeEl || e.pointerId !== activePointerId) return;
      const target = activeEl;
      activeEl = null;
      activePointerId = null;
      clearTimeout(releaseTimer);
      releaseTimer = setTimeout(() => {
        target.classList.remove('is-pressed');
      }, 220);
    });

    document.addEventListener('pointercancel', clearAllPressed);
    window.addEventListener('pageshow', clearAllPressed);
    window.addEventListener('blur', clearAllPressed);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearAllPressed();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateOfficeStatus();
    setInterval(updateOfficeStatus, 60000);
    initCopyButtons();
    initMapModal();
    initMobileNav();
    initTouchPressFeedback();
  });
})();
