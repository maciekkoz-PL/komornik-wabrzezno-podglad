/**
 * Komornik Sądowy przy Sądzie Rejonowym w Wąbrzeźnie — Karolina Pokora-Urbańska
 * 1. Live office status in Europe/Warsaw timezone
 * 2. WAI-ARIA tabs + URL hash deep-linking + footer/in-page shortcut activation
 * 3. One-click clipboard copy with fallback & ARIA live toast confirmation
 * 4. Native <dialog> expandable Google Map modal with focus restoration
 * 5. Accessible mobile navigation drawer
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Live Office Status (Europe/Warsaw)
     Mon: 8:30–17:00 | Tue–Fri: 8:30–15:15 | Sat–Sun: Closed
     ------------------------------------------------------------------------ */
  function updateOfficeStatus() {
    const statusTextEl = document.getElementById('office-status-text');
    const statusDotEl = document.getElementById('office-status-dot');
    if (!statusTextEl || !statusDotEl) return;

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
      let label = 'Kancelaria nieczynna';

      if (day.startsWith('pon')) {
        isOpen = mins >= 8 * 60 + 30 && mins < 17 * 60;
        label = isOpen
          ? 'Kancelaria czynna dziś do 17:00'
          : 'Kancelaria nieczynna (poniedziałek: 8:30–17:00)';
      } else if (
        day.startsWith('wt') ||
        day.startsWith('śr') ||
        day.startsWith('czw') ||
        day.startsWith('pt')
      ) {
        isOpen = mins >= 8 * 60 + 30 && mins < 15 * 60 + 15;
        label = isOpen
          ? 'Kancelaria czynna dziś do 15:15'
          : 'Kancelaria nieczynna (wt.–pt.: 8:30–15:15)';
      } else {
        label = 'Kancelaria nieczynna w weekend (poniedziałek od 8:30)';
      }

      statusTextEl.textContent = label;
      statusDotEl.classList.toggle('status-dot--open', isOpen);
    } catch (_) {
      statusTextEl.textContent = 'Pon. 8:30–17:00, Wt.–Pt. 8:30–15:15';
    }
  }

  /* ------------------------------------------------------------------------
     2. Accessible WAI-ARIA Tabs + Hash & Anchor Synchronization
     ------------------------------------------------------------------------ */
  function initTabs() {
    const tablist = document.querySelector('[role="tablist"]');
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) =>
      document.getElementById(tab.getAttribute('aria-controls'))
    );

    function activateTab(tab, moveFocus, syncUrl) {
      tabs.forEach((t, idx) => {
        const selected = t === tab;
        t.setAttribute('aria-selected', String(selected));
        t.setAttribute('tabindex', selected ? '0' : '-1');
        if (panels[idx]) {
          panels[idx].hidden = !selected;
        }
      });
      if (syncUrl && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#' + tab.id);
      }
      if (moveFocus) {
        tab.focus();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateTab(tab, false, true);
      });

      tab.addEventListener('keydown', (e) => {
        let nextIndex = null;
        if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        if (e.key === 'ArrowLeft')
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') nextIndex = 0;
        if (e.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex], true, true);
        }
      });
    });

    // Activate corresponding tab when clicking header/footer links (#tab-*)
    document.querySelectorAll('a[href^="#tab-"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const targetId = link.getAttribute('href').slice(1);
        const matchingTab = tabs.find((t) => t.id === targetId);
        if (matchingTab) {
          e.preventDefault();
          activateTab(matchingTab, false, true);
          const section = document.getElementById('sprawy');
          if (section) section.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    function syncFromHash() {
      const hash = window.location.hash.replace('#', '');
      if (!hash) return;
      const matchingTab = tabs.find((t) => t.id === hash);
      if (matchingTab) {
        activateTab(matchingTab, false, false);
        const section = document.getElementById('sprawy');
        if (section) section.scrollIntoView();
      }
    }

    window.addEventListener('hashchange', syncFromHash);
    syncFromHash();
  }

  /* ------------------------------------------------------------------------
     3. One-Click Clipboard Copy + ARIA Live Toast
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
     4. Expandable Mini Google Map Modal (<dialog>)
     ------------------------------------------------------------------------ */
  function initMapModal() {
    const modal = document.getElementById('map-modal');
    const openBtn = document.getElementById('open-map-modal');
    const closeBtn = document.getElementById('close-map-modal');
    if (!modal || !openBtn || !closeBtn) return;

    function openModal() {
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
        openBtn.focus();
      }
    }

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    modal.addEventListener('close', () => {
      openBtn.focus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Mobile Navigation Drawer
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

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateOfficeStatus();
    initTabs();
    initCopyButtons();
    initMapModal();
    initMobileNav();
  });
})();
