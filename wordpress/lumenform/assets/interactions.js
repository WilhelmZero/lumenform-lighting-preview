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
  document.querySelector('#d-enquiry-form').addEventListener('submit', event => {
    event.preventDefault();
    const details = new FormData(event.currentTarget);
    const status = document.querySelector('#d-form-status');
    status.hidden = false;
    status.textContent = `Enquiry preview prepared for ${details.get('company')} (${details.get('product')}). No message was sent from this demo.`;
  });
  const descriptions = {'COB LED Strip':'Seamless illumination for clean architectural lines.','LED Neon Flex':'A luminous flexible form for visible features.','LED Strip':'Flexible illumination for general and decorative applications.'};
  const colors = {'COB LED Strip':'#ffbd71','LED Neon Flex':'#e8f0ff','LED Strip':'#ffd8a1'};
  let active = 'COB LED Strip';
  document.querySelectorAll('[data-product]').forEach(button => button.addEventListener('click', () => {
    active = button.dataset.product;
    document.querySelectorAll('[data-product]').forEach(b => b.classList.toggle('selected', b === button));
    document.querySelector('#product-description').textContent = descriptions[active];
    draw();
  }));
  const canvas = document.querySelector('#reel-canvas');
  if (canvas) {
  const context = canvas.getContext('2d');
  let rotX = -.22, rotY = -.65, dragging = false, lastX = 0, lastY = 0;
  function sizeCanvas() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth*dpr);
    canvas.height = Math.round(canvas.clientHeight*dpr);
    context.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function project(x,y,z) {
    const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
    const x1=x*cy+z*sy, z1=-x*sy+z*cy;
    const y2=y*cx-z1*sx, z2=y*sx+z1*cx;
    const scale=Math.min(canvas.clientWidth,canvas.clientHeight)*.255*4/(4-z2);
    return {x:canvas.clientWidth/2+x1*scale,y:canvas.clientHeight/2+y2*scale,z:z2,scale};
  }
  function poly(points,fill) {
    context.beginPath();context.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)context.lineTo(points[i].x,points[i].y);
    context.closePath();context.fillStyle=fill;context.fill();
  }
  function draw() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    context.clearRect(0,0,w,h);
    const faces=[],n=64,outer=1.3,inner=.66,zFront=.23,zBack=-.23;
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
      const pt=(r,t,z)=>project(Math.cos(t)*r,Math.sin(t)*r,z);
      const add=(v,fill)=>faces.push({v,depth:v.reduce((s,p)=>s+p.z,0)/v.length,fill});
      add([pt(outer,a,zBack),pt(outer,b,zBack),pt(inner,b,zBack),pt(inner,a,zBack)],'#101115');
      add([pt(outer,a,zFront),pt(outer,b,zFront),pt(inner,b,zFront),pt(inner,a,zFront)],i%8===0?'#252329':'#18171b');
      add([pt(outer,a,zBack),pt(outer,b,zBack),pt(outer,b,zFront),pt(outer,a,zFront)],'#292328');
      add([pt(inner,a,zBack),pt(inner,b,zBack),pt(inner,b,zFront),pt(inner,a,zFront)],'#0d0c10');
    }
    faces.sort((a,b)=>a.depth-b.depth).forEach(f=>poly(f.v,f.fill));
    const light=colors[active];
    context.save();context.shadowColor=light;context.shadowBlur=18;
    for(let i=0;i<40;i++){
      const a=i*2*Math.PI/40,p=project(Math.cos(a)*.99,Math.sin(a)*.99,.245);
      if(p.z<-.15)continue;
      context.beginPath();context.arc(p.x,p.y,Math.max(2,p.scale*.025),0,Math.PI*2);context.fillStyle=light;context.fill();
    }
    context.restore();
    const hub=project(0,0,.26);context.beginPath();context.arc(hub.x,hub.y,Math.min(w,h)*.055,0,Math.PI*2);context.fillStyle='#0b0b0d';context.fill();context.strokeStyle='#51484a';context.lineWidth=3;context.stroke();
  }
  canvas.addEventListener('pointerdown', e => {dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove', e => {if(!dragging)return;rotY+=(e.clientX-lastX)*.008;rotX=Math.max(-1.1,Math.min(1.1,rotX+(e.clientY-lastY)*.008));lastX=e.clientX;lastY=e.clientY;draw()});
  canvas.addEventListener('pointerup',()=>dragging=false);
  canvas.addEventListener('pointercancel',()=>dragging=false);
  addEventListener('resize',sizeCanvas);
  sizeCanvas();
  let lastScroll=scrollY;
  addEventListener('scroll',()=>{if(reducedMotion||dragging)return;const change=scrollY-lastScroll;lastScroll=scrollY;if(Math.abs(change)<150){rotY+=change*.0005;draw()}},{passive:true});
  }
}
