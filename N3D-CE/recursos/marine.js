/* Reading conveniences only; no changes to data, scores, clouds or camera poses. */
(() => {
  'use strict';
  const scriptURL = document.currentScript?.src;
  const normalized = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function init() {
    const bar = document.querySelector('.book-language-switch');
    const main = document.getElementById('quarto-document-content');
    const app = document.getElementById('app');
    if (app) {
      document.body.classList.add('comparison-shell');
      function guide(id, title, nodes) {
        const items = nodes.filter(Boolean);
        if (!items.length || document.getElementById(id)) return;
        const details = document.createElement('details');
        details.id = id;
        details.className = 'viewer-guide';
        const summary = document.createElement('summary');
        summary.textContent = title; // The bilingual observer retains this Spanish source.
        details.append(summary);
        items[0].before(details);
        details.append(...items);
      }
      guide('viewer-reference-guide', 'Cómo leer esta comparación', [document.getElementById('gt-input-views-note')]);
      guide('viewer-display-guide', 'Protocolo y controles de visualización', [
        document.getElementById('cloud-notice'), document.getElementById('comparison-protocol'),
        document.querySelector('#clouds-panel > .help')
      ]);
    }
    if (!bar || bar.dataset.marineReady) return;
    bar.dataset.marineReady = 'true';
    bar.classList.add('marine-bar');
    const brand = document.createElement('a');
    brand.className = 'book-brand';
    brand.href = main ? '#resumen-ejecutivo' : new URL('../Bitacora.html', scriptURL).href;
    const name = document.createElement('strong');
    name.textContent = 'N3D–CE';
    const caption = document.createElement('span');
    brand.append(name, caption);
    bar.prepend(brand);
    let menu, trigger, input, empty, helper, label;
    const toc = main && document.getElementById('TOC');
    const entries = toc ? [...toc.querySelectorAll('a[href^="#"]')].map(a => ({ a, source: a.textContent.trim() })) : [];
    if (toc && entries.length) {
      menu = document.createElement('details');
      menu.className = 'book-contents';
      menu.id = 'book-contents';
      trigger = document.createElement('summary');
      trigger.id = 'book-contents-trigger';
      trigger.setAttribute('aria-controls', 'book-contents-panel');
      trigger.setAttribute('aria-expanded', 'false');
      const panel = document.createElement('div');
      panel.className = 'book-contents-panel';
      panel.id = 'book-contents-panel';
      label = document.createElement('label');
      label.className = 'contents-search-label';
      label.htmlFor = 'book-contents-search';
      input = document.createElement('input');
      input.id = 'book-contents-search';
      input.type = 'search';
      input.autocomplete = 'off';
      input.spellcheck = false;
      empty = document.createElement('p');
      empty.className = 'contents-empty';
      empty.hidden = true;
      empty.setAttribute('role', 'status');
      helper = document.createElement('p');
      helper.className = 'contents-keyboard';
      panel.append(label, input, toc, empty, helper);
      menu.append(trigger, panel);
      brand.after(menu);
      trigger.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          if (!event.repeat) menu.open = !menu.open;
        }
      });
      function filter() {
        const query = normalized(input.value.trim());
        let count = 0;
        for (const e of entries) {
          const show = !query || normalized(e.a.textContent).includes(query);
          e.a.closest('li').hidden = !show;
          count += show;
        }
        empty.hidden = count > 0;
      }
      input.addEventListener('input', filter);
      menu.addEventListener('toggle', () => {
        trigger.setAttribute('aria-expanded', String(menu.open));
        if (menu.open) { input.value = ''; filter(); input.focus({ preventScroll: true }); }
      });
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          const entry = entries.find(e => !e.a.closest('li').hidden);
          if (entry) { event.preventDefault(); entry.a.click(); }
        } else if (event.key === 'ArrowDown') {
          const entry = entries.find(e => !e.a.closest('li').hidden);
          if (entry) { event.preventDefault(); entry.a.focus(); }
        }
      });
      toc.addEventListener('click', event => {
        const link = event.target.closest('a[href^="#"]');
        if (!link) return;
        menu.open = false;
        // Existing notebook navigation reveals nested details and scrolls to the anchor.
        requestAnimationFrame(() => {
          const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
          const heading = target?.matches('h1,h2,h3') ? target : target?.querySelector('h2,h3');
          if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
        });
      });
      document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) { event.preventDefault(); menu.open = false; trigger.focus(); }
      });
    }
    const tools = document.createElement('nav');
    tools.className = 'book-tools';
    const toolLinks = [];
    for (const tab of ['clouds', 'metrics']) {
      const link = document.createElement('a');
      link.id = 'book-tool-' + tab;
      const destination = new URL('../reconstrucciones/interactivo/comparador.html', scriptURL);
      destination.searchParams.set('tab', tab);
      link.href = destination.href;
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if (main && window.BookComparators?.browse) {
          event.preventDefault();
          if (menu) menu.open = false;
          window.BookComparators.browse(tab);
        } else if (app) {
          event.preventDefault();
          document.getElementById('tab-' + tab)?.click();
          document.querySelector('.tabs')?.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
      tools.append(link);
      toolLinks.push({ link, tab });
    }
    (menu || brand).after(tools);
    let top;
    if (main) {
      top = document.createElement('button');
      top.type = 'button';
      top.className = 'book-back-top';
      top.hidden = true;
      top.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        brand.focus({ preventScroll: true });
      });
      document.body.append(top);
      let scheduled = false;
      window.addEventListener('scroll', () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => { top.hidden = window.scrollY < 650; scheduled = false; });
      }, { passive: true });
      document.documentElement.classList.add('marine-ready');
    }
    function translate() {
      const en = window.BookI18n?.language() === 'en';
      tools.setAttribute('aria-label', en ? 'Comparison tools' : 'Herramientas de comparación');
      for (const { link, tab } of toolLinks) {
        link.textContent = tab === 'clouds' ? (en ? '3D clouds' : 'Nubes 3D') : (en ? 'Metrics' : 'Métricas');
        link.title = tab === 'clouds' ? (en ? 'Open the point-cloud viewer' : 'Abrir el visor de nubes de puntos') : (en ? 'Open the metric comparator' : 'Abrir el comparador de métricas');
        const destination = new URL(link.href);
        destination.searchParams.set('lang', en ? 'en' : 'es');
        link.href = destination.href;
      }
      caption.textContent = en ? 'Research notebook' : 'Bitácora de investigación';
      brand.title = en ? 'Back to the notebook overview' : 'Volver al resumen de la bitácora';
      if (menu) {
        trigger.textContent = en ? 'Contents' : 'Contenido';
        label.textContent = en ? 'Find a section' : 'Buscar sección';
        input.placeholder = en ? 'Models, experiments, glossary…' : 'Modelos, experimentos, glosario…';
        empty.textContent = en ? 'No matching section.' : 'No hay secciones coincidentes.';
        helper.innerHTML = en ? '<kbd>Enter</kbd> Open section · <kbd>Esc</kbd> Close' : '<kbd>Enter</kbd> Abrir sección · <kbd>Esc</kbd> Cerrar';
        for (const { a, source } of entries) a.textContent = window.BookI18n?.text(source) || source;
      }
      if (top) { top.textContent = en ? '↑ Back to top' : '↑ Volver arriba'; top.setAttribute('aria-label', en ? 'Back to the start of the notebook' : 'Volver al inicio de la bitácora'); }
      const languageLabel = bar.querySelector('label[for="book-language"]');
      if (languageLabel) languageLabel.textContent = en ? 'Language' : 'Idioma';
    }
    translate();
    window.addEventListener('book-language-change', translate);
    if (app) document.documentElement.style.setProperty('--comparison-tabs-top', 'var(--bar-height)');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
