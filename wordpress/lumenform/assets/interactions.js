const params = new URLSearchParams(location.search);
const theme = "d";


const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
}), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

let scrollScheduled = false;
function onScroll() {
  if (scrollScheduled) return;
  scrollScheduled = true;
  requestAnimationFrame(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    document.querySelector('.scroll-progress').style.width = `${(scrollY / max) * 100}%`;
    if (!reducedMotion) {
      const hero = document.querySelector('.hero');
      const progress = Math.min(1, scrollY / Math.max(1, hero.offsetHeight));
      hero.style.setProperty('--scroll-scale', `${progress * .11}`);
      const applicationStage = document.querySelector('.d-application-stage');
      if (applicationStage) {
        const bounds = applicationStage.getBoundingClientRect();
        const offset = Math.max(-22, Math.min(22, (innerHeight / 2 - bounds.top - bounds.height / 2) * .055));
        applicationStage.style.setProperty('--scene-offset', `${offset}px`);
      }
    }
    scrollScheduled = false;
  });
}
addEventListener('scroll', onScroll, {passive:true});
onScroll();

if (theme === 'e') {
  const hero = document.querySelector('.hero');
  const filters = {warm:'sepia(.15) saturate(1.12)',neutral:'saturate(.68) brightness(1.1) hue-rotate(7deg)',dynamic:'saturate(1.36) hue-rotate(172deg) contrast(1.04)'};
  document.querySelectorAll('[data-scene]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-scene]').forEach(b => b.classList.toggle('active', b === button));
    hero.style.setProperty('--scene-filter', filters[button.dataset.scene]);
  }));
  document.querySelectorAll('.compare-range').forEach(range => {
    const card = range.closest('.application');
    const update = () => card.style.setProperty('--split', `${range.value}%`);
    range.addEventListener('input', update);
    update();
  });
}

if (theme === 'f') {
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', event => {
    if (reducedMotion || event.pointerType === 'touch') return;
    const box = hero.getBoundingClientRect();
    hero.style.setProperty('--tilt-x', `${((event.clientY-box.top)/box.height-.5)*-2}deg`);
    hero.style.setProperty('--tilt-y', `${((event.clientX-box.left)/box.width-.5)*2}deg`);
  });
  hero.addEventListener('pointerleave', () => {hero.style.setProperty('--tilt-x','0deg');hero.style.setProperty('--tilt-y','0deg')});
  document.querySelector('#builder').addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const application = data.get('application');
    const chosen = data.get('family');
    const suggestions = {cove:'COB LED Strip',feature:'Neon Flex',surface:'Flexible Wall Washer',backlight:'LED Sheet',horticulture:'Grow Light'};
    const reasons = {cove:'A starting point for a smooth concealed line of light.',feature:'A starting point for a visible continuous light feature.',surface:'A starting point for lighting walls and architectural surfaces.',backlight:'A starting point for broad, even backlighting.',horticulture:'A starting point for a horticulture lighting project.'};
    const name = chosen === 'auto' ? suggestions[application] : chosen;
    document.querySelector('#result-name').textContent = name;
    const temperature = {unspecified:'color temperature to confirm',warm:'warm white',neutral:'neutral white',tunable:'tunable white',rgb:'color changing'}[data.get('temperature')];
    const environment = data.get('environment') === 'outdoor' ? 'outdoor or wet location' : 'indoor';
    const rationale = chosen === 'auto' ? reasons[application] : 'This is the product family you selected.';
    document.querySelector('#result-reason').textContent = `${rationale} Your brief: ${temperature}, ${environment}. Confirm exact specifications and suitability with product data.`;
    document.querySelector('#result').scrollIntoView({behavior: reducedMotion ? 'instant' : 'smooth'});
  });
}

if (theme === 'd') {
  const hero = document.querySelector('.hero');
  let lightFrame = 0;
  let lightX = 0;
  let lightY = 0;
  hero.addEventListener('pointermove', event => {
    if (reducedMotion || event.pointerType === 'touch') return;
    const bounds = hero.getBoundingClientRect();
    lightX = event.clientX - bounds.left;
    lightY = event.clientY - bounds.top;
    hero.classList.add('light-active');
    if (lightFrame) return;
    lightFrame = requestAnimationFrame(() => {
      hero.style.setProperty('--spot-x', `${lightX}px`);
      hero.style.setProperty('--spot-y', `${lightY}px`);
      lightFrame = 0;
    });
  });
  hero.addEventListener('pointerleave', () => hero.classList.remove('light-active'));
  const applicationScenes = {
    hospitality: {title:'Make every arrival<br>feel considered.',description:'Layered LED lighting gives hospitality interiors warmth, direction and a sense of welcome.',products:'COB LED Strip · LED Neon Flex'},
    retail: {title:'Make every detail<br>worth discovering.',description:'Integrated lines of light guide attention through display areas and showcase materials.',products:'LED Strip · LED Sheet'},
    exterior: {title:'Give architecture<br>a night-time identity.',description:'Linear light draws out façades, edges and entrances after dark.',products:'LED Neon Flex · LED Strip'}
  };
  document.querySelectorAll('[data-d-scene]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.dScene;
    document.querySelectorAll('[data-d-scene]').forEach(item => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    document.querySelectorAll('[data-d-image]').forEach(image => image.classList.toggle('active', image.dataset.dImage === key));
    document.querySelector('#applications-title').innerHTML = applicationScenes[key].title;
    document.querySelector('#d-app-description').textContent = applicationScenes[key].description;
    document.querySelector('#d-app-products').textContent = applicationScenes[key].products;
  }));
  document.querySelectorAll('.d-category-grid article').forEach(article => {
    const product = article.querySelector('h3').textContent;
    const productPages = window.Lumewoven.pages;
    const detailLink = document.createElement('a');
    detailLink.href = productPages[product];
    detailLink.textContent = `View ${product} →`;
    detailLink.className = 'd-detail-link';
    article.append(detailLink);
    const link = document.createElement('a');
    link.href = '#contact';
    link.textContent = 'Enquire about this →';
    link.addEventListener('click', () => {
      document.querySelector('#d-enquiry-form select[name="product"]').value = product;
      document.querySelector('#d-form-status').hidden = true;
    });
    article.append(link);
  });
  const requestedProduct = params.get('lf_product');
  const productSelect = document.querySelector('#d-enquiry-form select[name="product"]');
  if (requestedProduct && [...productSelect.options].some(option => option.value === requestedProduct)) {
    productSelect.value = requestedProduct;
    if (location.hash === '#contact') requestAnimationFrame(() => document.querySelector('#contact').scrollIntoView());
  }
}
