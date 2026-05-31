/* ══════════════════════════════════════════
   MAMANFLIX — script.js
══════════════════════════════════════════ */

const TOTAL_SCENES = 16; // scènes 0 à 15

// ──────────────────────────────────────────
// Utilitaire : changer d'écran
// ──────────────────────────────────────────
function goToScreen(fromId, toId, delay = 0) {
  setTimeout(() => {
    const from = document.getElementById(fromId);
    const to   = document.getElementById(toId);
    if (from) { from.classList.remove('active'); from.classList.add('exit'); }
    if (to)   { to.classList.add('active'); }
    if (from) setTimeout(() => from.classList.remove('exit'), 1000);
  }, delay);
}

// ──────────────────────────────────────────
// ÉCRAN 1 : Intro → Profil (4s)
// ──────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  goToScreen('screen-netflix', 'screen-profile', 4000);
});

// ──────────────────────────────────────────
// ÉCRAN 2 : Clic profil → Accueil
// ──────────────────────────────────────────
document.getElementById('profile-btn').addEventListener('click', () => {
  goToScreen('screen-profile', 'screen-home');
});

// ──────────────────────────────────────────
// ÉCRAN 3 : Bouton Regarder → Film
// ──────────────────────────────────────────
document.getElementById('btn-play').addEventListener('click', startFilm);

document.querySelectorAll('.thumb-card').forEach(card => {
  card.addEventListener('click', startFilm);
});

// ──────────────────────────────────────────
// FILM — état courant
// ──────────────────────────────────────────
let currentScene = 0;

function startFilm() {
  currentScene = 0;
  goToScreen('screen-home', 'screen-film');
  setTimeout(() => {
    showScene(0);
    tryPlayMusic();
  }, 1000);
}

// ──────────────────────────────────────────
// Musique de fond
// ──────────────────────────────────────────
function tryPlayMusic() {
  const music = document.getElementById('bg-music');
  if (!music) return;
  music.volume = 0;
  music.play()
    .then(() => fadeInMusic(music))
    .catch(() => {
      document.addEventListener('click', () => {
        music.play().then(() => fadeInMusic(music)).catch(() => {});
      }, { once: true });
    });
}

function fadeInMusic(audio) {
  let vol = 0;
  const iv = setInterval(() => {
    vol = Math.min(vol + 0.015, 0.5);
    audio.volume = vol;
    if (vol >= 0.5) clearInterval(iv);
  }, 120);
}

// ──────────────────────────────────────────
// Afficher une scène
// ──────────────────────────────────────────
function showScene(index) {
  document.querySelectorAll('.scene').forEach(s => s.classList.remove('scene-active'));

  const scene = document.getElementById(`scene-${index}`);
  if (!scene) return;
  scene.classList.add('scene-active');

  // Barre de progression
  const pct = (index / (TOTAL_SCENES - 1)) * 100;
  document.getElementById('film-bar').style.width = pct + '%';

  // Auto-avance
  const type = scene.dataset.type;
  clearAutoAdvance();
  if (type === 'title') {
    autoAdvanceTimer = setTimeout(() => {
      if (currentScene < TOTAL_SCENES - 1) nextScene();
    }, 4500);
  } else if (type === 'photo') {
    autoAdvanceTimer = setTimeout(() => {
      if (currentScene < TOTAL_SCENES - 1) nextScene();
    }, 5500);
  }
  // type 'final' : pas d'auto-avance, on laisse la maman savourer 💕
}

// ──────────────────────────────────────────
// Auto-avance timer
// ──────────────────────────────────────────
let autoAdvanceTimer = null;
function clearAutoAdvance() {
  if (autoAdvanceTimer) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
}

// ──────────────────────────────────────────
// Navigation
// ──────────────────────────────────────────
function nextScene() {
  clearAutoAdvance();
  if (currentScene < TOTAL_SCENES - 1) {
    currentScene++;
    showScene(currentScene);
  }
}
function prevScene() {
  clearAutoAdvance();
  if (currentScene > 0) {
    currentScene--;
    showScene(currentScene);
  }
}

document.getElementById('film-next').addEventListener('click', nextScene);
document.getElementById('film-prev').addEventListener('click', prevScene);

// Clavier
document.addEventListener('keydown', e => {
  if (!document.getElementById('screen-film').classList.contains('active')) return;
  if (e.key === 'ArrowRight') nextScene();
  if (e.key === 'ArrowLeft')  prevScene();
});

// Swipe mobile
let touchStartX = 0;
document.getElementById('film-container').addEventListener('touchstart', e => {
  touchStartX = e.changedTouches[0].clientX;
});
document.getElementById('film-container').addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 50) {
    if (dx < 0) nextScene();
    else prevScene();
  }
});

// ──────────────────────────────────────────
// Bouton Replay
// ──────────────────────────────────────────
document.getElementById('btn-replay').addEventListener('click', () => {
  const music = document.getElementById('bg-music');
  if (music) { music.pause(); music.currentTime = 0; }
  goToScreen('screen-film', 'screen-netflix');
  setTimeout(() => goToScreen('screen-netflix', 'screen-profile', 4000), 200);
});