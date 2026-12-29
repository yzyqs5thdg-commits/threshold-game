"use client";

/** Small sounds made on the spot: a glass tick, a knock, a stamp. Off until the visitor turns them on. */
let ctx: AudioContext | null = null;
let on = false;

export function setSound(next: boolean) {
  on = next;
  if (on) {
    ctx ??= new AudioContext();
    void ctx.resume();
    play("good");
  }
}

function tone(freq: number, length: number, gain: number, type: OscillatorType = "sine", drop = 1) {
  const now = ctx!.currentTime;
  const o = ctx!.createOscillator(), g = ctx!.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, now);
  o.frequency.exponentialRampToValueAtTime(freq * drop, now + length);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(gain, now + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, now + length);
  o.connect(g).connect(ctx!.destination);
  o.start(now);
  o.stop(now + length);
}

let step = 0;
export function play(what: "good" | "bad" | "stamp") {
  if (!on || !ctx) return;
  if (what === "good") {
    const f = [1318, 1568, 1760, 2093][step++ % 4];
    tone(f, 0.32, 0.035);
    tone(f * 2.76, 0.12, 0.012);
  } else if (what === "bad") {
    tone(196, 0.3, 0.12, "triangle", 0.7);
    tone(277, 0.22, 0.05, "triangle", 0.7);
  } else {
    tone(110, 0.38, 0.4, "sine", 0.4);
    tone(420, 0.06, 0.08, "triangle", 0.5);
  }
}
