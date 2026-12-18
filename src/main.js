const intro = document.getElementById("intro");
const landing = document.getElementById("landing");
const world = document.getElementById("world");
const skipIntro = document.getElementById("skipIntro");
const enterSite = document.getElementById("enterSite");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const musicSubLabel = document.getElementById("musicSubLabel");
const musicState = document.getElementById("musicState");
const audioStatus = document.getElementById("audioStatus");
const track = document.getElementById("voldenTrack");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let introDone = false;
let trackPlaying = false;
let introTimer;

function finishIntro() {
  if (introDone) return;
  introDone = true;
  window.clearTimeout(introTimer);
  intro.classList.add("is-leaving");
  window.setTimeout(() => {
    intro.hidden = true;
    landing.hidden = false;
    landing.focus?.({ preventScroll: true });
  }, reducedMotion.matches ? 0 : 950);
}

if (reducedMotion.matches) {
  finishIntro();
} else {
  introTimer = window.setTimeout(finishIntro, 5800);
}
skipIntro.addEventListener("click", finishIntro);

enterSite.addEventListener("click", () => {
  landing.hidden = true;
  world.hidden = false;
});

const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

function updateMusicButton(playing) {
  trackPlaying = playing;
  musicToggle.classList.toggle("is-playing", playing);
  musicToggle.setAttribute("aria-pressed", String(playing));
  musicToggle.setAttribute("aria-label", playing ? "Pause VOLDEN track" : "Play VOLDEN track");
  musicLabel.textContent = playing ? "PAUSE TRACK" : "PLAY TRACK";
  musicSubLabel.textContent = playing ? "NOW PLAYING" : "SOUND OFF";
  musicState.textContent = playing ? "Ⅱ" : "＋";
}

musicToggle.addEventListener("click", async () => {
  audioStatus.textContent = "";
  if (trackPlaying) {
    track.pause();
    updateMusicButton(false);
    return;
  }
  try {
    const playback = track.play();
    if (playback && typeof playback.then === "function") await playback;
    updateMusicButton(true);
  } catch (error) {
    updateMusicButton(false);
    audioStatus.textContent = "TRACK UNAVAILABLE — CHECK YOUR CONNECTION";
  }
});

track.addEventListener("ended", () => updateMusicButton(false));
track.addEventListener("pause", () => {
  if (trackPlaying) updateMusicButton(false);
});
track.addEventListener("error", () => {
  updateMusicButton(false);
  audioStatus.textContent = "TRACK COULD NOT BE LOADED";
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && trackPlaying) {
    track.pause();
    updateMusicButton(false);
  }
});
