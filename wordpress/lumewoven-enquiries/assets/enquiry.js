(() => {
  const form = document.querySelector('#d-enquiry-form');
  if (!form || !window.LumeWovenEnquiry?.endpoint) return;
  const status = form.querySelector('#d-form-status');
  const button = form.querySelector('button[type="submit"]');
  const note = form.querySelector('.d-prototype-note');
  if (note) note.textContent = 'Your enquiry is recorded for our sales team. We use your details to respond.';
  const trap = document.createElement('input');
  trap.name = 'website';
  trap.type = 'text';
  trap.className = 'lw-honeypot';
  trap.autocomplete = 'off';
  trap.tabIndex = -1;
  trap.setAttribute('aria-hidden', 'true');
  form.append(trap);

  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    event.stopImmediatePropagation(); // Replace the parent theme's preview-only handler.
    if (sending || !form.reportValidity()) return;
    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    status.hidden = true;
    try {
      const response = await fetch(window.LumeWovenEnquiry.endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        credentials: 'same-origin',
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      });
      const result = await response.json();
      if (!response.ok || !result.received) throw new Error(result.message || 'Please try again or email sales1@lumewoven.com.');
      status.textContent = `Thank you. Your enquiry has been received. Reference #${result.reference}.`;
      status.hidden = false;
      form.reset();
    } catch (error) {
      status.textContent = error.message || 'Unable to submit. Please email sales1@lumewoven.com.';
      status.hidden = false;
    } finally {
      sending = false;
      button.disabled = false;
      button.textContent = 'Request a Quote →';
    }
  }, true);
})();
