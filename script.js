// Campo estrelado retrofuturista em azul claro e creme
(function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let stars = [];
  const STAR_COUNT = 130;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.4,
      color: Math.random() > 0.35 ? '244, 235, 208' : '124, 198, 254',
      alpha: Math.random() * 0.65 + 0.2,
      speed: Math.random() * 0.015 + 0.005,
    }));
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      const twinkle = s.alpha + Math.sin(time * s.speed) * 0.2;
      ctx.fillStyle = `rgba(${s.color}, ${Math.max(0.1, twinkle)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
})();

// Busca e filtro no Catálogo de Planetas
(function initCatalogSearch() {
  const searchInput = document.getElementById('planet-search');
  const filterChips = document.querySelectorAll('.filter-chip');
  const cards = document.querySelectorAll('#catalog-grid .planet-card');
  const emptyMsg = document.getElementById('catalog-empty');

  if (!searchInput || !cards.length) return;

  let activeFilter = 'todos';

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const nameData = (card.dataset.name || '').toLowerCase();
      const typeData = card.dataset.type || '';
      const matchesSearch = !query || nameData.includes(query);
      const matchesType = activeFilter === 'todos' || typeData === activeFilter;

      const show = matchesSearch && matchesType;
      card.classList.toggle('hidden', !show);
      if (show) visibleCount += 1;
    });

    if (emptyMsg) {
      emptyMsg.classList.toggle('hidden', visibleCount > 0);
    }
  }

  searchInput.addEventListener('input', applyFilters);

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeFilter = chip.dataset.filter || 'todos';
      filterChips.forEach((c) => c.classList.toggle('active', c === chip));
      applyFilters();
    });
  });
})();

// Calculadora de Peso e Idade Planetária (todos os mundos)
(function initPlanetCalculator() {
  const weightInput = document.getElementById('earth-weight');
  const ageInput = document.getElementById('earth-age');

  if (!weightInput || !ageInput) return;

  const planets = {
    mercury: { gravity: 0.38, yearRatio: 0.2408, label: 'anos mercurianos' },
    venus: { gravity: 0.91, yearRatio: 0.6152, label: 'anos venusianos' },
    mars: { gravity: 0.38, yearRatio: 1.8808, label: 'anos marcianos' },
    jupiter: { gravity: 2.34, yearRatio: 11.862, label: 'anos jovianos' },
    saturn: { gravity: 1.07, yearRatio: 29.447, label: 'anos saturnianos' },
    uranus: { gravity: 0.89, yearRatio: 84.011, label: 'anos uranianos' },
    neptune: { gravity: 1.14, yearRatio: 164.79, label: 'anos netunianos' },
    pluto: { gravity: 0.06, yearRatio: 247.94, label: 'anos plutonianos' },
  };

  function formatPt(value, decimals = 1) {
    return value.toFixed(decimals).replace('.', ',');
  }

  function update() {
    const weight = Math.max(0, parseFloat(weightInput.value) || 0);
    const age = Math.max(0, parseFloat(ageInput.value) || 0);

    for (const [key, data] of Object.entries(planets)) {
      const wEl = document.getElementById(`res-${key}-weight`);
      const aEl = document.getElementById(`res-${key}-age`);
      if (wEl) wEl.textContent = `${formatPt(weight * data.gravity, 1)} kg`;
      if (aEl) {
        const planetAge = age / data.yearRatio;
        const decimals = planetAge < 1 ? 2 : 1;
        aEl.textContent = `${formatPt(planetAge, decimals)} ${data.label}`;
      }
    }
  }

  weightInput.addEventListener('input', update);
  ageInput.addEventListener('input', update);
  update();
})();
