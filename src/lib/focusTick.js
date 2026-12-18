const buffers = new WeakMap();
const TICK_MS = 38;
const levels = [0.025, 0.021];

// A short damped mechanical tap. Filtered noise supplies the click without a sustained pitch.
export function makeFocusTick(sampleRate, alternate = 0) {
  const variant = alternate ? 1 : 0;
  const pcm = new Float32Array(Math.ceil(sampleRate * TICK_MS / 1000));
  const low = 1 - Math.exp(-2 * Math.PI * (variant ? 760 : 930) / sampleRate);
  const bass = 1 - Math.exp(-2 * Math.PI * 210 / sampleRate);
  let seed = variant ? 67749 : 73967;
  let highPart = 0, lowPart = 0, peak = 0;
  for (let i=0; i<pcm.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const white = seed / 2147483648 - 1;
    const t = i / sampleRate;
    highPart += low * (white - highPart);
    lowPart += bass * (white - lowPart);
    const noise = (highPart - lowPart) * Math.exp(-t / 0.004);
    const body = 0.12 * Math.sin(2 * Math.PI * (variant ? 315 : 385) * t) * Math.exp(-t / 0.005);
    const fade = Math.min(1, t / 0.0017, (pcm.length - 1 - i) / (sampleRate * 0.004));
    pcm[i] = (noise + body) * fade;
    peak = Math.max(peak, Math.abs(pcm[i]));
  }
  const gain = levels[variant] / (peak || 1);
  for(let i=0; i<pcm.length; i++) pcm[i] *= gain;
  return pcm;
}

export function playFocusTick(ctx, alternative) {
  if (ctx?.state !== 'running') return;
  let slots = buffers.get(ctx);
  if (!slots) { slots = []; buffers.set(ctx, slots); }
  const variant = alternative ? 1 : 0;
  if (!slots[variant]) {
    const pcm = makeFocusTick(ctx.sampleRate, variant);
    const buffer = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
    buffer.getChannelData(0).set(pcm);
    slots[variant] = buffer;
  }
  const source = ctx.createBufferSource();
  source.buffer = slots[variant];
  source.connect(ctx.destination);
  source.onended = () => source.disconnect();
  source.start();
}
