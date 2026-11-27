const stage = document.getElementById('labStage');
const model = document.getElementById('model');
const modelWrap = document.getElementById('modelWrap');
const zoomRange = document.getElementById('zoomRange');
const toast = document.getElementById('toast');
const video = document.getElementById('cameraFeed');
let stream = null;
let rotation = 0;
let zoom = 100;

const lessonData = {
  cell: {
    title: 'Exploring the Animal Cell',
    description: 'Discover how organelles work together to keep a cell alive.',
    category: 'CELL BIOLOGY',
    progress: 65
  },
  molecule: {
    title: 'Inside a Water Molecule',
    description: 'Explore polar bonds, atoms, and the shape of H₂O.',
    category: 'CHEMISTRY',
    progress: 48
  },
  circuit: {
    title: 'Building a Simple Circuit',
    description: 'See how current flows between each electronic component.',
    category: 'PHYSICS',
    progress: 52
  },
  ecosystem: {
    title: 'A Living Ecosystem',
    description: 'Observe the relationships that sustain life in a habitat.',
    category: 'ECOLOGY',
    progress: 71
  },
  geometry: {
    title: '3D Geometry Laboratory',
    description: 'Rotate solids and investigate angles, area, and Pythagorean relationships.',
    category: 'MATHEMATICS',
    progress: 57
  },
  titration: {
    title: 'Acid–Base Titration',
    description: 'Practise burette readings and identify the neutralisation endpoint safely.',
    category: 'CHEMISTRY PRACTICAL',
    progress: 44
  },
  astronomy: {
    title: 'Solar System Orbit Lab',
    description: 'Explore planetary scale, orbital paths, and gravity in virtual space.',
    category: 'ASTRONOMY',
    progress: 63
  },
  geography: {
    title: 'Earth Structure Laboratory',
    description: 'Inspect the crust, mantle, outer core, and inner core in three dimensions.',
    category: 'GEOGRAPHY',
    progress: 55
  }
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function setZoom(value) {
  zoom = Math.max(70, Math.min(130, Number(value)));
  zoomRange.value = zoom;
  modelWrap.style.setProperty('--zoom', zoom / 100);
}

function setRotation(value) {
  rotation = value;
  model.style.setProperty('--ry', `${rotation}deg`);
}

document.querySelectorAll('.model-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.model-card').forEach(item => item.classList.remove('active'));
    card.classList.add('active');

    const type = card.dataset.model;
    const visualType = {
      geometry: 'molecule',
      titration: 'molecule',
      astronomy: 'ecosystem',
      geography: 'ecosystem'
    }[type] || type;
    model.className = `model ${visualType}`;
    setRotation(0);
    setZoom(100);

    const data = lessonData[type];
    document.querySelector('.lesson-category').textContent = data.category;
    document.getElementById('lessonTitle').textContent = data.title;
    document.getElementById('lessonDescription').textContent = data.description;
    document.getElementById('progressText').textContent = `${data.progress}%`;
    document.getElementById('progressBar').style.width = `${data.progress}%`;
    showToast(`${card.querySelector('strong').textContent} loaded`);
  });
});

zoomRange.addEventListener('input', event => setZoom(event.target.value));
document.getElementById('zoomIn').addEventListener('click', () => setZoom(zoom + 10));
document.getElementById('zoomOut').addEventListener('click', () => setZoom(zoom - 10));
document.getElementById('rotateLeft').addEventListener('click', () => setRotation(rotation - 20));
document.getElementById('resetView').addEventListener('click', () => {
  setRotation(0);
  setZoom(100);
  model.style.setProperty('--rx', '0deg');
  showToast('View reset');
});

let dragStart = null;
modelWrap.addEventListener('pointerdown', event => {
  dragStart = { x: event.clientX, rotation };
  modelWrap.setPointerCapture(event.pointerId);
});
modelWrap.addEventListener('pointermove', event => {
  if (!dragStart) return;
  setRotation(dragStart.rotation + (event.clientX - dragStart.x) * 0.35);
  const tilt = Math.max(-12, Math.min(12, (dragStart.x - event.clientX) * 0.03));
  model.style.setProperty('--rx', `${tilt}deg`);
});
modelWrap.addEventListener('pointerup', () => { dragStart = null; });

const arToggle = document.getElementById('arToggle');
arToggle.addEventListener('click', () => {
  arToggle.classList.toggle('active');
  const visible = arToggle.classList.contains('active');
  modelWrap.style.opacity = visible ? '1' : '.18';
  document.getElementById('arLabel').textContent = visible ? 'AR Preview' : 'AR Hidden';
});

const cameraButton = document.getElementById('cameraButton');
cameraButton.addEventListener('click', async () => {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
    stage.classList.remove('camera-active');
    cameraButton.classList.remove('recording');
    showToast('Camera paused');
    return;
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false
    });
    video.srcObject = stream;
    stage.classList.add('camera-active');
    cameraButton.classList.add('recording');
    showToast('Camera activated — place the model on a surface');
  } catch (error) {
    showToast('Camera access unavailable. Showing AR preview instead.');
  }
});

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
    item.classList.add('active');
    if (item.dataset.page !== 'lab') showToast(`${item.querySelector('span').textContent} is ready to explore`);
  });
});

document.getElementById('continueButton').addEventListener('click', () => {
  const value = Math.min(100, Number(document.getElementById('progressText').textContent.replace('%', '')) + 8);
  document.getElementById('progressText').textContent = `${value}%`;
  document.getElementById('progressBar').style.width = `${value}%`;
  showToast('Progress saved');
});

document.getElementById('hintButton').addEventListener('click', () => {
  showToast('Hint: look for the nucleus near the center of the cell');
});

document.querySelector('.view-all').addEventListener('click', () => showToast('All 24 lab models are available'));

document.querySelectorAll('.subject-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.subject-chip').forEach(item => item.classList.remove('active'));
    chip.classList.add('active');
    const subject = chip.dataset.subject;
    document.querySelectorAll('.model-card').forEach(card => {
      card.classList.toggle('hidden-by-filter', subject !== 'all' && card.dataset.subject !== subject);
    });
  });
});

const vrOverlay = document.getElementById('vrOverlay');
const vrButton = document.getElementById('vrButton');

function enterVr() {
  stage.classList.add('vr-active');
  vrOverlay.classList.add('active');
  vrOverlay.setAttribute('aria-hidden', 'false');
  arToggle.classList.remove('active');
  modelWrap.style.opacity = '1';
  if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
  showToast('VR practical mode active');
}

function exitVr() {
  stage.classList.remove('vr-active');
  vrOverlay.classList.remove('active');
  vrOverlay.setAttribute('aria-hidden', 'true');
  arToggle.classList.add('active');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

vrButton.addEventListener('click', enterVr);
document.getElementById('exitVrButton').addEventListener('click', exitVr);
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement && stage.classList.contains('vr-active')) exitVr();
});

window.addEventListener('deviceorientation', event => {
  if (!stage.classList.contains('vr-active')) return;
  const yaw = Math.max(-18, Math.min(18, event.gamma || 0));
  const pitch = Math.max(-10, Math.min(10, event.beta ? event.beta - 45 : 0));
  model.style.setProperty('--ry', `${rotation + yaw}deg`);
  model.style.setProperty('--rx', `${pitch}deg`);
});
