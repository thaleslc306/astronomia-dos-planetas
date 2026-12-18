// Renderização 3D rápida e nítida com texturas de litografia retrofuturista (zero travamento no Chrome)
(function initThreePlanet() {
  const stageEl = document.getElementById('planet-hero-stage');
  const container = document.getElementById('planet-3d-mount');
  if (!stageEl || !container || typeof THREE === 'undefined') return;

  const planetType = container.dataset.planet || 'marte';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const camZ = planetType === 'saturno' ? 8.2 : planetType === 'urano' ? 6.6 : 3.5;
  camera.position.set(0, 0, camZ);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(560, 560);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Iluminação equilibrada para valorizar os detalhes pintados sem lado preto
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xffffff, 0.75);
  sunLight.position.set(4.5, 2.0, 3.2);
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0x7cc6fe, 0.35);
  rimLight.position.set(-4.0, -1.5, -2.5);
  scene.add(rimLight);

  const loader = new THREE.TextureLoader();
  const dataUrl = (window.PLANET_TEXTURES && window.PLANET_TEXTURES[planetType]) || '';
  const mapTexture = loader.load(dataUrl);
  mapTexture.colorSpace = THREE.SRGBColorSpace;
  mapTexture.wrapS = THREE.RepeatWrapping;
  mapTexture.wrapT = THREE.ClampToEdgeWrapping;
  mapTexture.anisotropy = 8;

  const geometry = new THREE.SphereGeometry(1, 96, 96);
  const material = new THREE.MeshStandardMaterial({
    map: mapTexture,
    roughness: planetType === 'terra' ? 0.55 : 0.78,
    metalness: 0.04,
  });

  const planetMesh = new THREE.Mesh(geometry, material);
  planetMesh.rotation.z = planetType === 'saturno' ? 0.24 : planetType === 'urano' ? 1.15 : 0.14;
  scene.add(planetMesh);

  // Anéis 3D de Saturno e Urano
  if (planetType === 'saturno' || planetType === 'urano') {
    const ringCanvas = document.createElement('canvas');
    ringCanvas.width = 512;
    ringCanvas.height = 32;
    const rctx = ringCanvas.getContext('2d');

    const grad = rctx.createLinearGradient(0, 0, 512, 0);
    if (planetType === 'saturno') {
      grad.addColorStop(0, 'rgba(124, 198, 254, 0)');
      grad.addColorStop(0.12, '#7cc6fe');
      grad.addColorStop(0.32, '#f4ebd0');
      grad.addColorStop(0.46, 'rgba(11, 16, 38, 0.15)');
      grad.addColorStop(0.56, '#f26b38');
      grad.addColorStop(0.76, '#f4ebd0');
      grad.addColorStop(0.88, '#7cc6fe');
      grad.addColorStop(1, 'rgba(244, 235, 208, 0)');
    } else {
      grad.addColorStop(0, 'rgba(124, 198, 254, 0)');
      grad.addColorStop(0.4, '#7cc6fe');
      grad.addColorStop(0.6, '#f4ebd0');
      grad.addColorStop(1, 'rgba(244, 235, 208, 0)');
    }
    rctx.fillStyle = grad;
    rctx.fillRect(0, 0, 512, 32);

    const innerR = planetType === 'saturno' ? 1.34 : 1.48;
    const outerR = planetType === 'saturno' ? 2.25 : 1.72;
    const ringGeo = new THREE.RingGeometry(innerR, outerR, 96);
    const pos = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const dist = Math.sqrt(vx * vx + vy * vy);
      const u = (dist - innerR) / (outerR - innerR);
      uv.setXY(i, u, 0.5);
    }

    const ringTex = new THREE.CanvasTexture(ringCanvas);
    ringTex.colorSpace = THREE.SRGBColorSpace;
    const ringMat = new THREE.MeshBasicMaterial({
      map: ringTex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: planetType === 'saturno' ? 0.92 : 0.72,
    });

    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    if (planetType === 'saturno') {
      ringMesh.rotation.x = Math.PI * 0.42;
      ringMesh.rotation.y = 0.22;
    } else {
      ringMesh.rotation.x = Math.PI * 0.14;
      ringMesh.rotation.y = 0.52;
    }
    scene.add(ringMesh);
  }

  // Marte gira um pouco mais rápido, todos da direita para a esquerda
  const spinSpeed = planetType === 'marte' ? 0.0074 : 0.0055;

  function animate() {
    planetMesh.rotation.y -= spinSpeed;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // Redução suave ao rolar a página
  function updateScrollScale() {
    const maxScroll = Math.max(window.innerHeight * 0.85, 420);
    const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    const isMobile = window.innerWidth <= 900;
    const minScale = isMobile ? 0.44 : 0.44;
    const scale = 1 - progress * (1 - minScale);

    const shiftX = isMobile ? 0 : -progress * 26;
    const shiftY = isMobile ? -progress * 10 : -progress * 4;

    stageEl.style.setProperty('--scroll-scale', scale.toFixed(3));
    stageEl.style.setProperty('--scroll-x', `${shiftX.toFixed(2)}vw`);
    stageEl.style.setProperty('--scroll-y', `${shiftY.toFixed(2)}vh`);
  }

  window.addEventListener('scroll', updateScrollScale, { passive: true });
  window.addEventListener('resize', updateScrollScale);
  updateScrollScale();
})();
