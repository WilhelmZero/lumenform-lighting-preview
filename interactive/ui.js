(() => {
  const header = document.querySelector('.site-header');
  const nav = header?.querySelector('.nav');
  if (header && nav) {
    nav.id = 'lw-main-nav';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'lw-nav-toggle';
    toggle.setAttribute('aria-controls', nav.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    toggle.innerHTML = '<span></span><span></span>';
    nav.before(toggle);
    header.classList.add('lw-nav-ready');
    const close = () => {
      header.classList.remove('lw-nav-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    };
    toggle.addEventListener('click', () => {
      const open = !header.classList.contains('lw-nav-open');
      header.classList.toggle('lw-nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    nav.addEventListener('click', event => {if (event.target.closest('a')) close();});
    document.addEventListener('keydown', event => {if (event.key === 'Escape') close();});
  }
  const directions = {'→':'right','↗':'diagonal','↓':'down','↑':'up','↔':'swap'};
  const nodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const value = node.nodeValue;
    const match = value.match(/[→↗↓↑↔]/);
    if (!match || node.parentElement?.closest('script,style,textarea')) continue;
    const control = node.parentElement?.closest('a,button');
    if (control) control.classList.add('lw-has-arrow', `lw-arrow-${directions[match[0]]}`);
    if (node.parentElement?.tagName === 'SPAN' && /^[\s→↗↓↑↔]+$/.test(value)) {
      node.parentElement.remove();
    } else {
      node.nodeValue = value.replace(/[→↗↓↑↔]/g, '').replace(/\s+$/, ' ');
    }
  }
  const motionAllowed = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionAllowed && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const light = document.createElement('span');
    light.className = 'lw-light-pointer';
    light.setAttribute('aria-hidden', 'true');
    document.body.append(light);
    let x = 0, y = 0, frame = 0;
    document.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      x = event.clientX; y = event.clientY;
      light.classList.add('is-visible');
      light.classList.toggle('is-interactive', !!event.target.closest('a,button,input,select,textarea,summary'));
      if (!frame) frame = requestAnimationFrame(() => {
        light.style.transform = `translate3d(${x - 40}px,${y - 40}px,0)`;
        frame = 0;
      });
    }, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => light.classList.remove('is-visible'));
    window.addEventListener('blur', () => light.classList.remove('is-visible'));
  }
  for (const card of document.querySelectorAll('.d-category-grid article')) {
    const links = Array.from(card.children).filter(child => child.tagName === 'A');
    if (links.length) {
      const actions = document.createElement('div');
      actions.className = 'lw-card-actions';
      links[0].before(actions);
      for (const link of links) actions.append(link);
    }
    if (!motionAllowed) continue;
    card.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--light-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--light-y', `${event.clientY - rect.top}px`);
    }, {passive:true});
  }

  const comparison = document.querySelector('.lw-lab-compare');
  if (comparison) {
    const range = comparison.querySelector('.lw-lab-range');
    const setSplit = value => {
      range.value = Math.max(0, Math.min(100, value));
      comparison.style.setProperty('--split', `${range.value}%`);
    };
    range.addEventListener('input', () => setSplit(range.value));
    comparison.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch') return;
      const box = comparison.getBoundingClientRect();
      setSplit(((event.clientX - box.left) / box.width) * 100);
    });
    setSplit(range.value);
    const caption = document.querySelector('.lw-lab-caption');
    if (caption) caption.textContent = 'Move your pointer to explore the light. Touch or arrow keys work too.';
  }

  const finder = document.querySelector('.lw-finder');
  if (finder) {
    const imageBase = window.LumewovenUI?.imageBase || 'assets/';
    const pageUrls = window.Lumewoven?.pages || {};
    const choices = {
      concealed: {name:'LED Strip',slug:'led-strip',image:'led-strip/application-a.webp',alt:'Concealed LED line in an architectural interior',reason:'A flexible starting point for integrated lines in coves, shelves and joinery.'},
      seamless: {name:'COB LED Strip',slug:'cob-led-strip',image:'cob-led-strip/application-a.webp',alt:'Continuous LED detail in an interior',reason:'A continuous-looking line suited to close-view architectural details.'},
      outline: {name:'LED Neon Flex',slug:'led-neon-flex',image:'led-neon-flex/application-a.webp',alt:'Visible neon outline in an architectural setting',reason:'A defined luminous line for visible curves, signage and façade features.'},
      backlit: {name:'LED Sheet',slug:'led-sheet',image:'led-sheet/application-hotel-onyx.webp',alt:'Backlit stone surface with LED sheet lighting',reason:'A broad lighting format for even illumination behind stone, panels and lightboxes.'}
    };
    const image = finder.querySelector('#lw-finder-image');
    const name = finder.querySelector('#lw-finder-name');
    const reason = finder.querySelector('#lw-finder-reason');
    const detail = finder.querySelector('#lw-finder-detail');
    const enquiry = finder.querySelector('#lw-finder-enquire');
    let selected = choices.concealed;
    finder.querySelectorAll('[data-lw-effect]').forEach(button => button.addEventListener('click', () => {
      selected = choices[button.dataset.lwEffect];
      finder.querySelectorAll('[data-lw-effect]').forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      image.src = imageBase + selected.image;
      image.alt = selected.alt;
      name.textContent = selected.name;
      reason.textContent = selected.reason;
      detail.href = pageUrls[selected.name] || selected.slug + '.html';
    }));
    enquiry.addEventListener('click', () => {
      const product = document.querySelector('#d-enquiry-form select[name="product"]');
      if (product) product.value = selected.name;
      const details = document.querySelector('#d-enquiry-form textarea[name="details"]');
      if (details && !details.value.trim()) details.value = `Application: ${finder.querySelector('[data-lw-effect].is-active strong').textContent.trim()}. Please advise on a suitable ${selected.name} option. `;
    });
    detail.href = pageUrls[selected.name] || selected.slug + '.html';
  }

  const form = document.querySelector('#d-enquiry-form');
  if (form) {
    const note = form.querySelector('.d-prototype-note');
    const status = form.querySelector('#d-form-status');
    const backend = window.LumewovenUI?.ajaxUrl && window.LumewovenUI?.nonce;
    if (note && backend) note.textContent = 'Your enquiry will be recorded for our team.';
    if (!form.querySelector('[name="website"]')) {
      const trap = document.createElement('input');
      trap.name = 'website';
      trap.tabIndex = -1;
      trap.autocomplete = 'off';
      trap.setAttribute('aria-hidden','true');
      trap.className = 'lw-honeypot';
      form.append(trap);
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const button = form.querySelector('[type="submit"]');
      const show = message => {status.hidden = false; status.textContent = message;};
      if (!backend) {
        const lines = ['LumeWoven product enquiry',`Name: ${values.get('name')}`,`Email: ${values.get('email')}`,`Company: ${values.get('company')}`,`Product: ${values.get('product')}`,`Quantity / size: ${values.get('quantity') || 'Not specified'}`,'',String(values.get('details') || '')];
        const draft = `mailto:sales1@lumewoven.com?subject=${encodeURIComponent('Product enquiry — ' + values.get('company'))}&body=${encodeURIComponent(lines.join('\n'))}`;
        show('Your email draft is ready. Please send it from your email app.');
        location.href = draft;
        return;
      }
      values.set('action','lw_send_enquiry');
      values.set('nonce',window.LumewovenUI.nonce);
      button.disabled = true;
      button.setAttribute('aria-busy','true');
      show('Sending your request…');
      try {
        const response = await fetch(window.LumewovenUI.ajaxUrl,{method:'POST',body:values,credentials:'same-origin'});
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.data?.message || 'Your request could not be sent.');
        form.reset();
        show('Thank you. Your project enquiry has been sent.');
      } catch (error) {
        show(`${error.message} Please email sales1@lumewoven.com directly.`);
      } finally {
        button.disabled = false;
        button.removeAttribute('aria-busy');
      }
    }, true);
  }
})();
