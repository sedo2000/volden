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
const voiceToggle = document.getElementById("voiceToggle");
const voiceLabel = document.getElementById("voiceLabel");
const voiceSubLabel = document.getElementById("voiceSubLabel");
const voiceState = document.getElementById("voiceState");
const voiceStatus = document.getElementById("voiceStatus");
const voiceInstagramFallback = document.getElementById("voiceInstagramFallback");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const instagramUrl = "https://www.instagram.com/volden.iq/";
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let introDone = false;
let trackPlaying = false;
let introTimer;
let seeking = false;
let voiceRecognition = null;
let shouldListen = false;
let voiceStarting = false;
let recognitionActive = false;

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

async function playTrack() {
  audioStatus.textContent = "";
  try {
    const playback = track.play();
    if (playback && typeof playback.then === "function") await playback;
    updateMusicButton(true);
    return true;
  } catch (error) {
    updateMusicButton(false);
    audioStatus.textContent = error?.name === "NotAllowedError"
      ? "PRESS PLAY ONCE TO ENABLE AUDIO"
      : "TRACK UNAVAILABLE — CHECK YOUR CONNECTION";
    return false;
  }
}

function pauseTrack() {
  track.pause();
  updateMusicButton(false);
}

musicToggle.addEventListener("click", async () => {
  if (trackPlaying) pauseTrack();
  else await playTrack();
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

/* Voice commands use the browser's SpeechRecognition API. */
function setVoiceStatus(message, isError = false) {
  voiceStatus.textContent = message;
  voiceStatus.classList.toggle("is-error", isError);
  if (!isError) voiceInstagramFallback.hidden = true;
}

function updateVoiceButton(listening, message, isError = false) {
  voiceToggle.classList.toggle("is-listening", listening);
  voiceToggle.setAttribute("aria-pressed", String(listening));
  voiceToggle.setAttribute("aria-label", listening ? "Stop voice commands" : "Start voice commands");
  voiceLabel.textContent = listening ? "LISTENING" : "VOICE COMMANDS";
  voiceSubLabel.textContent = listening ? "أستمع الآن" : "أوامر صوتية";
  voiceState.textContent = listening ? "●" : "○";
  if (message) setVoiceStatus(message, isError);
}

function normalizeCommand(text) {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function openInstagramFromVoice() {
  let opened = null;
  try {
    opened = window.open(instagramUrl, "_blank");
    if (opened) opened.opener = null;
  } catch (error) {
    opened = null;
  }

  if (opened) {
    voiceInstagramFallback.hidden = true;
    setVoiceStatus("تم فتح إنستغرام.");
    return;
  }

  voiceInstagramFallback.hidden = false;
  setVoiceStatus("حجب المتصفح النافذة. اضغط OPEN INSTAGRAM للمتابعة.", true);
  voiceInstagramFallback.focus({ preventScroll: true });
}

async function handleVoiceCommand(text) {
  const command = normalizeCommand(text);
  if (!command) return;
  voiceInstagramFallback.hidden = true;

  const hasMusic = /اغني|موسيقي|music|song|track/.test(command);
  const hasInstagram = /انستا|انستغرام|انستجرام|instagram|insta/.test(command);
  const hasOpen = /افتح|فتح|open/.test(command);
  const hasStop = /ايقاف|اوقف|توقيف|stop|pause/.test(command);
  const hasPlay = /شغل|تشغيل|play/.test(command);

  if (hasInstagram && (hasOpen || /instagram|insta/.test(command))) {
    openInstagramFromVoice();
    return;
  }

  if (!hasMusic) {
    setVoiceStatus("لم أفهم الأمر. جرّب: شغل الأغنية، إيقاف الأغنية، أو افتح إنستغرام.", true);
    return;
  }

  if (/(^|\s)(لا|not)\s+(تشغل|شغل|play)/.test(command)) {
    setVoiceStatus("لم أنفذ الأمر.");
    return;
  }

  if (hasStop) {
    pauseTrack();
    setVoiceStatus("تم إيقاف الأغنية.");
    return;
  }

  if (hasPlay) {
    const played = await playTrack();
    setVoiceStatus(
      played ? "تم تشغيل الأغنية." : "تعذر التشغيل. اضغط PLAY TRACK مرة واحدة ثم حاول مجددًا.",
      !played,
    );
    return;
  }

  setVoiceStatus("لم أفهم الأمر. جرّب: شغل الأغنية، إيقاف الأغنية، أو افتح إنستغرام.", true);
}

function createVoiceRecognition() {
  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.lang = "ar-SA";
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    voiceStarting = false;
    recognitionActive = true;
    updateVoiceButton(true, "تحدث الآن… جرّب: شغل الأغنية");
  };

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .slice(event.resultIndex)
      .map((result) => result[0]?.transcript || "")
      .join(" ");
    if (transcript) {
      handleVoiceCommand(transcript).catch(() => {
        setVoiceStatus("تعذر تنفيذ الأمر. حاول مرة أخرى.", true);
      });
    }
  };

  recognition.onerror = (event) => {
    voiceStarting = false;
    if (event.error === "not-allowed" || event.error === "service-not-allowed") {
      shouldListen = false;
      updateVoiceButton(false, "يلزم السماح بالميكروفون لاستخدام الأوامر الصوتية.", true);
    } else if (event.error === "network") {
      shouldListen = false;
      updateVoiceButton(false, "التعرف على الكلام يحتاج اتصالًا بالإنترنت.", true);
    } else if (event.error === "no-speech") {
      setVoiceStatus("لم أسمع شيئًا. حاول مرة أخرى.", true);
    } else if (event.error !== "aborted") {
      setVoiceStatus("تعذر التعرف على الكلام. حاول مرة أخرى.", true);
    }
  };

  recognition.onend = () => {
    voiceStarting = false;
    recognitionActive = false;
    if (shouldListen) {
      updateVoiceButton(false, "إعادة التشغيل…");
      window.setTimeout(() => {
        if (shouldListen) startVoiceRecognition();
      }, 250);
    } else {
      updateVoiceButton(false);
    }
  };

  return recognition;
}

function startVoiceRecognition() {
  if (!SpeechRecognition) {
    updateVoiceButton(false, "Voice recognition is not supported in this browser. Try Chrome or Edge.", true);
    return;
  }
  if (!window.isSecureContext) {
    updateVoiceButton(false, "Voice commands require a secure HTTPS connection.", true);
    return;
  }
  if (voiceStarting || recognitionActive) return;

  if (!voiceRecognition) voiceRecognition = createVoiceRecognition();
  shouldListen = true;
  voiceStarting = true;
  try {
    voiceRecognition.start();
  } catch (error) {
    voiceStarting = false;
    shouldListen = false;
    updateVoiceButton(
      false,
      error?.name === "InvalidStateError" ? "الأوامر الصوتية تعمل بالفعل." : "تعذر تشغيل الميكروفون.",
      true,
    );
  }
}

function stopVoiceRecognition() {
  shouldListen = false;
  voiceStarting = false;
  if (voiceRecognition && recognitionActive) {
    try {
      voiceRecognition.stop();
    } catch (error) {
      // The recognition service may already have ended.
    }
  }
  recognitionActive = false;
  updateVoiceButton(false, "VOICE PAUSED · اضغط الميكروفون للتشغيل");
}

voiceToggle.addEventListener("click", () => {
  if (shouldListen) stopVoiceRecognition();
  else startVoiceRecognition();
});

document.addEventListener("pagehide", () => {
  shouldListen = false;
  if (voiceRecognition && recognitionActive) voiceRecognition.stop();
});

if (!SpeechRecognition) {
  voiceToggle.disabled = true;
  voiceSubLabel.textContent = "غير مدعوم";
  setVoiceStatus("Voice recognition is not supported in this browser. Try Chrome or Edge.", true);
}
