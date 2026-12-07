(() => {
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
})();
