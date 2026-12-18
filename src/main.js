const intro = document.getElementById("intro");
const landing = document.getElementById("landing");
const world = document.getElementById("world");
const experience = document.querySelector(".experience");
const cinematicTransition = document.querySelector(".cinematic-transition");
const skipIntro = document.getElementById("skipIntro");
const enterSite = document.getElementById("enterSite");
const musicToggle = document.getElementById("musicToggle");
const musicLabel = document.getElementById("musicLabel");
const musicSubLabel = document.getElementById("musicSubLabel");
const musicState = document.getElementById("musicState");
const audioStatus = document.getElementById("audioStatus");
const track = document.getElementById("voldenTrack");
const musicSeek = document.getElementById("musicSeek");
const musicCurrentTime = document.getElementById("musicCurrentTime");
const musicDuration = document.getElementById("musicDuration");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let introDone = false;
let trackPlaying = false;
let introTimer;
let seeking = false;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return minutes + ":" + remainder;
}

function runCinematicTransition(callback) {
  if (reducedMotion.matches) {
    callback();
    return;
  }
  experience.classList.add("is-transitioning");
  cinematicTransition.classList.remove("is-active");
  void cinematicTransition.offsetWidth;
  cinematicTransition.classList.add("is-active");
  window.setTimeout(callback, 390);
  window.setTimeout(() => {
    cinematicTransition.classList.remove("is-active");
    experience.classList.remove("is-transitioning");
  }, 850);
}

function finishIntro() {
  if (introDone) return;
  introDone = true;
  window.clearTimeout(introTimer);
  intro.classList.add("is-leaving");
  window.setTimeout(() => {
    intro.hidden = true;
    runCinematicTransition(() => {
      landing.hidden = false;
    });
  }, reducedMotion.matches ? 0 : 700);
}

if (reducedMotion.matches) {
  finishIntro();
} else {
  introTimer = window.setTimeout(finishIntro, 5800);
}
skipIntro.addEventListener("click", finishIntro);

enterSite.addEventListener("click", () => {
  runCinematicTransition(() => {
    landing.hidden = true;
    world.hidden = false;
  });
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

function updateTimeline() {
  const duration = track.duration;
  if (Number.isFinite(duration) && duration > 0) {
    musicDuration.textContent = formatTime(duration);
    musicSeek.max = String(duration);
    if (!seeking) {
      musicSeek.value = String(track.currentTime);
      musicSeek.style.setProperty("--seek-progress", (track.currentTime / duration * 100) + "%");
    }
  } else {
    musicDuration.textContent = "0:00";
  }
  musicCurrentTime.textContent = formatTime(track.currentTime);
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

musicSeek.addEventListener("input", () => {
  seeking = true;
  const duration = track.duration;
  const value = Number(musicSeek.value);
  musicCurrentTime.textContent = formatTime(value);
  if (Number.isFinite(duration) && duration > 0) {
    musicSeek.style.setProperty("--seek-progress", (value / duration * 100) + "%");
  }
});
musicSeek.addEventListener("change", () => {
  if (Number.isFinite(track.duration)) track.currentTime = Number(musicSeek.value);
  seeking = false;
  updateTimeline();
});

track.addEventListener("loadedmetadata", updateTimeline);
track.addEventListener("durationchange", updateTimeline);
track.addEventListener("timeupdate", updateTimeline);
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
