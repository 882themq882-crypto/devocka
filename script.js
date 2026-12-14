(() => {
  'use strict';

  const form = document.getElementById('answerForm');
  const field = document.getElementById('answer');
  const error = document.getElementById('error');
  const gate = document.getElementById('gate');
  const main = document.getElementById('main');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Access is granted only for the expected answer.
  let entering = false;
  function openSite() {
    gate.classList.add('hidden');
    main.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
    updateFriendshipCounter();
  }
  const questions = [
    { text: 'Как я тебя впервые назвал?', icon: '❤️', answers: ['девочка'] },
    { text: 'Наш общий любимый напиток?', icon: '☕', answers: ['кофе'] },
    { text: 'Самый вредный руководитель в РИК-ЮГ за всё время?', icon: '😄', answers: ['иа', 'ирина анатольевна'] }
  ];
  let step = 0;
  const icon = document.querySelector('.cup');
  const questionBox = document.getElementById('question');
  const stepsLabel = document.getElementById('steps');
  const submitButton = form.querySelector('button');
  icon.textContent = questions[0].icon;

  function showQuestion() {
    const item = questions[step];
    icon.textContent = item.icon;
    questionBox.textContent = item.text;
    stepsLabel.textContent = `вопрос ${step + 1} из ${questions.length}`;
    submitButton.textContent = step === questions.length - 1 ? 'Открыть нашу историю' : 'Дальше';
    field.value = '';
    field.focus();
    if (!reducedMotion && questionBox.animate) {
      [icon, stepsLabel, questionBox].forEach((element, i) => {
        element.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
          { duration: 550, delay: i * 90, easing: 'ease-out', fill: 'backwards' });
      });
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (entering) return;
    // Case, extra spaces and dots do not matter: "И.А." counts as "иа".
    const value = field.value.normalize('NFC').toLocaleLowerCase('ru-RU')
      .replace(/\./g, ' ').replace(/\s+/g, ' ').trim();
    const accepted = questions[step].answers;
    const correct = accepted.includes(value) || (accepted.includes('иа') && value === 'и а');
    if (correct) {
      error.textContent = '';
      if (step < questions.length - 1) {
        step += 1;
        showQuestion();
        return;
      }
      entering = true;
      field.blur();
      if (reducedMotion) { openSite(); return; }
      gate.classList.add('leaving');
      window.setTimeout(openSite, 700);
    } else {
      error.textContent = step === 0 && value === 'девушка'
        ? 'Не-а, не девушка 😉 Вспоминай!'
        : 'Кажется, ты немного забыла ❤️ Попробуй ещё раз';
      field.focus();
      field.select();
    }
  });

  // One-way reveal: once an element appears, it stays visible.
  // This avoids flicker when scrolling up and down.
  const revealObserver = ('IntersectionObserver' in window)
    ? new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' })
    : null;

  function observeReveals() {
    document.querySelectorAll('#main .reveal:not(.visible), #main .card:not(.visible)').forEach((element) => {
      if (reducedMotion || !revealObserver) element.classList.add('visible');
      else revealObserver.observe(element);
    });
  }

  // Stagger the cards without changing their content.
  document.querySelectorAll('.card-grid').forEach((grid) => {
    grid.querySelectorAll('.card').forEach((card, index) => {
      card.style.setProperty('--delay', `${index * 110}ms`);
    });
  });

  function updateFriendshipCounter() {
    const start = new Date(2025, 9, 20, 0, 0, 0);
    const now = new Date();
    if (now < start) return;

    let cursor = new Date(start);
    let years = 0;
    let months = 0;

    while (true) {
      const next = new Date(cursor);
      next.setFullYear(next.getFullYear() + 1);
      if (next <= now) { cursor = next; years += 1; } else break;
    }
    while (true) {
      const next = new Date(cursor);
      next.setMonth(next.getMonth() + 1);
      if (next <= now) { cursor = next; months += 1; } else break;
    }

    let remaining = Math.floor((now - cursor) / 1000);
    const days = Math.floor(remaining / 86400); remaining %= 86400;
    const hours = Math.floor(remaining / 3600); remaining %= 3600;
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    const values = { years, months, days, hours, minutes, seconds };
    Object.entries(values).forEach(([key, value]) => {
      const node = document.getElementById(key);
      if (node) node.textContent = String(value).padStart(2, '0');
    });
  }
  updateFriendshipCounter();
  window.setInterval(updateFriendshipCounter, 1000);

  let word = 0;
  document.querySelectorAll('#main h1, #main h2').forEach((title) => {
    word = 0;
    [...title.childNodes].filter((n) => n.nodeType === 3).forEach((node) => {
      node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
        if (!part.trim()) return document.createTextNode(part);
        const span = document.createElement('span');
        span.className = 'w';
        span.style.setProperty('--w', word++);
        span.textContent = part;
        return span;
      }));
    });
  });
  document.querySelectorAll('.media-tile').forEach((tile, i) => tile.style.setProperty('--i', Math.min(i, 6)));

  // Jar of wishes: edit the texts below. No repeats until all are taken out.
  const wishes = [
    'Пусть в 2027 году у тебя будет больше спокойных утр и меньше поводов для тревоги.',
    'Желаю, чтобы одна твоя заветная мечта сбылась именно в этом году.',
    'Пусть кофе всегда будет вкусным, а компания — приятной.',
    'Желаю крепкого здоровья тебе и всей твоей семье.',
    'Пусть твой труд ценят и он приносит хороший доход.',
    'Пусть будет много прогулок, после которых не хочется расходиться.',
    'Желаю людей рядом, с которыми можно быть собой.',
    'Пусть приятные неожиданности находят тебя чаще.',
    'Желаю путешествия, о котором будешь долго вспоминать.',
    'Пусть сил всегда хватает не только на дела, но и на себя.',
    'Улыбайся почаще — тебе это очень идёт.',
    'И пусть наша дружба в новом году станет только крепче.'
  ];
  let jarLeft = [];
  const jar = document.getElementById('jar');
  const note = document.getElementById('note');
  jar.addEventListener('click', () => {
    if (!jarLeft.length) jarLeft = [...wishes];
    note.textContent = jarLeft.splice(Math.floor(Math.random() * jarLeft.length), 1)[0];
    note.classList.add('open');
    document.getElementById('noteCount').textContent = jarLeft.length
      ? `осталось ${jarLeft.length} из ${wishes.length}`
      : 'все записки открыты — нажми, чтобы начать заново';
    jar.querySelectorAll('i').forEach((roll, i) => { roll.style.visibility = i < jarLeft.length ? '' : 'hidden'; });
    if (reducedMotion || !jar.animate) return;
    jar.animate([0, -5, 5, -3, 2, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })), { duration: 600 });
    note.animate([{ opacity: 0, transform: 'translateY(-60px) scale(.3) rotate(-10deg)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, delay: 200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  });

  // Gallery dialog and full-screen media viewer.
  const gallery = document.getElementById('galleryOverlay');
  const openGalleryButton = document.getElementById('openGallery');
  const closeGalleryButton = document.getElementById('closeGallery');
  const viewer = document.getElementById('viewer');
  const viewerContent = document.getElementById('viewerContent');
  const closeViewerButton = document.getElementById('closeViewer');
  let lastFocusedElement = null;

  function openGallery() {
    lastFocusedElement = document.activeElement;
    gallery.classList.add('open');
    gallery.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    closeGalleryButton.focus();
  }
  function closeGallery() {
    closeViewer();
    gallery.classList.remove('open');
    gallery.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('locked');
    if (lastFocusedElement) lastFocusedElement.focus();
  }
  const tiles = [...document.querySelectorAll('.media-tile')];
  let current = 0;

  // Size the print to the free space, keeping the original proportions.
  function fit() {
    const media = viewerContent.querySelector('img, video');
    if (!media) return;
    const w = media.naturalWidth || media.videoWidth;
    const h = media.naturalHeight || media.videoHeight;
    if (!w || !h) return;
    const low = window.innerHeight <= 520;
    const maxW = Math.min(window.innerWidth - (low ? 150 : 64), 1000);
    const maxH = window.innerHeight - (low ? 120 : 230);
    const k = Math.min(maxW / w, maxH / h, 1.6);
    media.style.width = `${Math.round(w * k)}px`;
    media.style.height = `${Math.round(h * k)}px`;
  }
  window.addEventListener('resize', fit);

  function openViewer(type, src, poster) {
    viewerContent.replaceChildren();
    const print = document.createElement('figure');
    print.className = `print ${type === 'video' ? 'print-video' : ''}`;
    const media = document.createElement(type === 'image' ? 'img' : 'video');
    if (type === 'image') {
      media.alt = tiles[current].querySelector('img').alt;
      media.addEventListener('load', fit);
    } else {
      media.controls = true;
      media.autoplay = true;
      media.playsInline = true;
      media.preload = 'metadata';
      if (poster) media.poster = poster;
      media.addEventListener('loadedmetadata', fit);
    }
    media.src = src;
    const caption = document.createElement('figcaption');
    caption.textContent = tiles[current].querySelector('.media-caption').textContent;
    print.append(media, caption);
    viewerContent.appendChild(print);
    if (type === 'video') {
      const playAttempt = media.play();
      if (playAttempt && typeof playAttempt.catch === 'function') playAttempt.catch(() => {});
    }
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.getElementById('viewerCount').textContent = `${current + 1} из ${tiles.length}`;
  }

  // direction: 0 = fly out of the tile, -1 / 1 = leaf to the neighbour.
  function show(index, direction) {
    closeViewer();
    current = (index + tiles.length) % tiles.length;
    const tile = tiles[current];
    openViewer(tile.dataset.type, tile.dataset.src, tile.dataset.poster || '');
    const print = viewerContent.firstElementChild;
    if (reducedMotion || !print.animate) return;
    let from = `translateX(${direction * 70}px) rotate(${direction * 3}deg)`;
    if (!direction) {
      const r = tile.getBoundingClientRect();
      const x = r.left + r.width / 2 - window.innerWidth / 2;
      const y = r.top + r.height / 2 - window.innerHeight / 2;
      from = `translate(${x}px, ${y}px) scale(.4) rotate(-6deg)`;
    }
    print.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }],
      { duration: direction ? 420 : 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function leaveViewer() {
    closeViewer();
    tiles[current].focus({ preventScroll: true });
    tiles[current].scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  function closeViewer() {
    const video = viewerContent.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    viewerContent.replaceChildren();
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
  }

  openGalleryButton.addEventListener('click', openGallery);
  closeGalleryButton.addEventListener('click', closeGallery);
  closeViewerButton.addEventListener('click', leaveViewer);
  document.getElementById('prevMedia').addEventListener('click', () => show(current - 1, -1));
  document.getElementById('nextMedia').addEventListener('click', () => show(current + 1, 1));
  let touch = null;
  viewer.addEventListener('touchstart', (event) => {
    // Swipes on the video stay with its own controls.
    touch = event.touches.length === 1 && event.target.tagName !== 'VIDEO' ? event.touches[0] : null;
  }, { passive: true });
  viewer.addEventListener('touchend', (event) => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current - Math.sign(dx), -Math.sign(dx));
  }, { passive: true });
  gallery.addEventListener('click', (event) => {
    if (event.target === gallery) closeGallery();
  });
  viewer.addEventListener('click', (event) => {
    if (event.target === viewer || event.target === viewerContent) leaveViewer();
  });
  document.getElementById('galleryGrid').addEventListener('click', (event) => {
    const tile = event.target.closest('.media-tile');
    if (!tile) return;
    show(tiles.indexOf(tile), 0);
    closeViewerButton.focus();
  });
  document.addEventListener('keydown', (event) => {
    if (viewer.classList.contains('open') && event.target.tagName !== 'VIDEO') {
      if (event.key === 'ArrowLeft') show(current - 1, -1);
      if (event.key === 'ArrowRight') show(current + 1, 1);
    }
    if (event.key === 'Escape') {
      if (viewer.classList.contains('open')) leaveViewer();
      else if (gallery.classList.contains('open')) closeGallery();
    }
  });

  observeReveals();
})();
