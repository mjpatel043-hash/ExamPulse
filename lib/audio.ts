// Web Audio API Synthesizer & Speech Synthesis for Sprint Notes
// Completely offline, zero external audio files, works on mobile & desktop!

let audioCtx: AudioContext | null = null;
let isAudioMuted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

export function toggleAudioMute(): boolean {
  isAudioMuted = !isAudioMuted;
  if (typeof window !== "undefined") {
    localStorage.setItem("sprint_notes_muted", isAudioMuted ? "true" : "false");
  }
  return isAudioMuted;
}

export function getAudioMuted(): boolean {
  if (typeof window === "undefined") return false;
  return isAudioMuted || localStorage.getItem("sprint_notes_muted") === "true";
}

/**
 * 1. Rubber-Stamp Physical Thud Sound
 * Low-frequency resonant punch + paper impact slap
 */
export function playStampThud() {
  if (getAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Low punch oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.18);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.22);
  } catch (e) {
    console.debug("Audio play error", e);
  }
}

/**
 * 2. Correct Answer Cheerful Chime
 */
export function playCorrectChime() {
  if (getAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.3, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.08 + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.25);
    });
  } catch {}
}

/**
 * 3. Card Flip / Paper Slide Whoosh
 */
export function playCardSlide() {
  if (getAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.09);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {}
}

/**
 * 4. Clock Tick (Subtle mechanical click)
 */
export function playClockTick() {
  if (getAudioMuted()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.02);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  } catch {}
}

/**
 * 5. Teacher Speech Synthesis (Read Out Loud)
 * Splits long card text into sentence chunks to avoid Chrome's ~15s TTS cutoff bug.
 */
let activeSpeechSession = 0;

function splitSpeechChunks(text: string, maxLen = 170): string[] {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = "";

  for (const s of sentences) {
    if ((buffer + " " + s).trim().length <= maxLen) {
      buffer = (buffer + " " + s).trim();
    } else {
      if (buffer) chunks.push(buffer);
      if (s.length <= maxLen) {
        buffer = s;
      } else {
        // Split very long sentences on commas/spaces
        const words = s.split(/\s+/);
        let part = "";
        for (const w of words) {
          if ((part + " " + w).trim().length <= maxLen) {
            part = (part + " " + w).trim();
          } else {
            if (part) chunks.push(part);
            part = w;
          }
        }
        buffer = part;
      }
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

export function speakTopic(
  topicTitle: string,
  definition: string,
  rememberThis?: string,
  realityCheck?: string,
  onEnd?: () => void
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return false;
  }

  // Stop any active speech
  activeSpeechSession += 1;
  const sessionId = activeSpeechSession;
  window.speechSynthesis.cancel();

  const script = `${topicTitle}. Definition: ${definition}. ${
    rememberThis ? "Memory trick: " + rememberThis + "." : ""
  } ${realityCheck ? "Real-world reality check: " + realityCheck : ""}`;

  const chunks = splitSpeechChunks(script);
  if (chunks.length === 0) {
    onEnd?.();
    return false;
  }

  const voices = window.speechSynthesis.getVoices();
  const naturalVoice = voices.find(
    (v) =>
      v.lang.startsWith("en") &&
      (v.name.includes("Natural") || v.name.includes("Google") || v.name.includes("Samantha"))
  );

  let idx = 0;

  const speakNext = () => {
    if (sessionId !== activeSpeechSession) return;
    if (idx >= chunks.length) {
      onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = "en-US";
    if (naturalVoice) {
      utterance.voice = naturalVoice;
    }

    utterance.onend = () => {
      if (sessionId !== activeSpeechSession) return;
      idx += 1;
      speakNext();
    };
    utterance.onerror = () => {
      if (sessionId !== activeSpeechSession) return;
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  };

  speakNext();
  return true;
}

export function stopSpeaking() {
  activeSpeechSession += 1;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
