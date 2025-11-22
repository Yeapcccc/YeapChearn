document.addEventListener('DOMContentLoaded', function () {

  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(a => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });


  const form = document.getElementById('feedbackForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = form.elements['name'].value.trim();
      const email = form.elements['email'].value.trim();
      const species = form.elements['species'].value;
      const message = form.elements['message'].value.trim();
      if (!name || !email || !message) {
        alert('Please fill in name, email, and message.');
        return;
      }
      const entry = { name, email, species, message, ts: Date.now() };
      const key = 'aea_feedbacks';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.push(entry);
      localStorage.setItem(key, JSON.stringify(existing));

      const success = document.getElementById('feedbackSuccess');
      if (success) {
        success.textContent = 'Thanks! Your feedback was saved locally.';
        success.classList.add('success');
      } else {
        alert('Thanks! Your feedback was saved locally.');
      }
      form.reset();
    });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
      let targetRX = 0, targetRY = 0, targetTZ = 0;
      let curRX = 0, curRY = 0, curTZ = 0;
      let raf = null;

      const bounds = () => card.getBoundingClientRect();

      const apply = () => {
    
        curRX += (targetRX - curRX) * 0.12;
        curRY += (targetRY - curRY) * 0.12;
        curTZ += (targetTZ - curTZ) * 0.12;
        const t = `perspective(700px) rotateX(${curRX}deg) rotateY(${curRY}deg) translateZ(${curTZ}px)`;
        card.style.transform = t;
        raf = requestAnimationFrame(apply);
      };

      const onMove = (e) => {
        const r = bounds();
        const px = (e.clientX - r.left) / r.width; // 0..1
        const py = (e.clientY - r.top) / r.height; // 0..1
      
        targetRY = (px - 0.5) * 8; // -4..4 deg
        targetRX = (0.5 - py) * 5; // -2.5..2.5 deg
        targetTZ = 6; // subtle pop
        if (!raf) raf = requestAnimationFrame(apply);
      };

      const onEnter = () => {
        card.classList.add('is-hover');
        if (!raf) raf = requestAnimationFrame(apply);
      };

      const onLeave = () => {
        targetRX = 0; targetRY = 0; targetTZ = 0;
        card.classList.remove('is-hover');
        
        setTimeout(() => {
          if (raf) { cancelAnimationFrame(raf); raf = null; card.style.transform = ''; }
        }, 250);
      };

     
      const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
      if (!isTouch) {
        card.addEventListener('mousemove', onMove);
        card.addEventListener('mouseenter', onEnter);
        card.addEventListener('mouseleave', onLeave);
        // open modal on click or Enter/Space
        card.addEventListener('click', openCardModal);
        card.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            openCardModal();
          }
        });
      }
    });
  }

  // Floating action button (feedback quick link)
  const fab = document.createElement('a');
  fab.className = 'fab';
  fab.href = 'feedback.html';
  fab.innerHTML = 'Feedback';
  fab.setAttribute('aria-label', 'Open feedback form');
  document.body.appendChild(fab);

  // Modal logic: create on demand
  function openCardModal(e) {
    // card is event currentTarget if called from event, else `this` when bound
    const card = e && e.currentTarget ? e.currentTarget : this;
    if (!card) return;
    const img = card.querySelector('.card-img');
    const title = card.querySelector('.card-content h4')?.textContent || '';
    const paragraphs = Array.from(card.querySelectorAll('.card-content p')).map(p => p.outerHTML).join('');

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.tabIndex = -1;

    const modal = document.createElement('div');
    modal.className = 'modal';

    const closeBtn = document.createElement('button');
    closeBtn.className = 'close-btn';
    closeBtn.innerHTML = '✕';
    closeBtn.addEventListener('click', () => closeModal(backdrop));

    const modalImg = document.createElement('img');
    modalImg.className = 'modal-img';
    modalImg.src = img ? img.src : '';
    modalImg.alt = img ? img.alt : '';

    const body = document.createElement('div');
    body.className = 'modal-body';
    body.innerHTML = `<h3>${title}</h3>${paragraphs}`;

    modal.appendChild(closeBtn);
    modal.appendChild(modalImg);
    modal.appendChild(body);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    // close on backdrop click
    backdrop.addEventListener('click', (ev) => { if (ev.target === backdrop) closeModal(backdrop); });
    // close on ESC
    function onKey(e){ if(e.key === 'Escape') closeModal(backdrop); }
    document.addEventListener('keydown', onKey);

    function closeModal(node){
      document.removeEventListener('keydown', onKey);
      node.remove();
    }
  }
});
