export function float32ToPcm16Base64(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);

  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    const int16 = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    view.setInt16(i * 2, Math.round(int16), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64Pcm16ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const byteLength = binary.length;
  const bytes = new Uint8Array(byteLength);
  for (let i = 0; i < byteLength; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  const sampleCount = Math.floor(byteLength / 2);
  const float32 = new Float32Array(new ArrayBuffer(sampleCount * 4));
  const view = new DataView(bytes.buffer);

  for (let i = 0; i < sampleCount; i++) {
    const int16 = view.getInt16(i * 2, true);
    float32[i] = int16 / 32768;
  }

  return float32;
}

export function computeAudioRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
}

export function resampleFloat32(
  samples: Float32Array,
  fromRate: number,
  toRate: number
): Float32Array<ArrayBuffer> {
  if (samples.length === 0 || fromRate <= 0 || toRate <= 0 || fromRate === toRate) {
    const copy = new Float32Array(new ArrayBuffer(samples.length * 4));
    copy.set(samples);
    return copy;
  }

  const ratio = fromRate / toRate;
  const outputLength = Math.max(1, Math.round(samples.length / ratio));
  const output = new Float32Array(new ArrayBuffer(outputLength * 4));

  for (let i = 0; i < outputLength; i++) {
    const srcIndex = i * ratio;
    const low = Math.floor(srcIndex);
    const high = Math.min(samples.length - 1, low + 1);
    const frac = srcIndex - low;
    output[i] = samples[low] * (1 - frac) + samples[high] * frac;
  }

  return output;
}

export function encodeWavBase64(
  samples: Float32Array,
  sampleRate = 16000
): string {
  const numSamples = samples.length;
  const dataByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, 1, true); // NumChannels = 1 (mono)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate = SampleRate * 1 * 16/8
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeAscii(36, 'data');
  view.setUint32(40, dataByteLength, true);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const int16 = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    view.setInt16(44 + i * 2, Math.round(int16), true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return buffer;
}

export type SpeechLang = 'en' | 'fr' | 'es';

export interface SpeechVoiceDescriptor {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

export function speechLangToBcp47(lang: SpeechLang): string {
  if (lang === 'fr') return 'fr-FR';
  if (lang === 'es') return 'es-ES';
  return 'en-US';
}

export function selectBestSpeechVoice<T extends SpeechVoiceDescriptor>(
  voices: readonly T[],
  lang: SpeechLang
): T | null {
  if (!voices || voices.length === 0) return null;
  const prefix = `${lang}-`;
  const exactTarget = speechLangToBcp47(lang).toLowerCase();

  const matching = voices.filter((v) => {
    const normalized = (v.lang || '').toLowerCase().replace('_', '-');
    return normalized === lang || normalized.startsWith(prefix);
  });

  if (matching.length === 0) return null;

  const score = (v: T): number => {
    let s = 0;
    const normalized = (v.lang || '').toLowerCase().replace('_', '-');
    const name = (v.name || '').toLowerCase();
    if (normalized === exactTarget) s += 20;
    if (v.localService) s += 10;
    if (
      name.includes('natural') ||
      name.includes('neural') ||
      name.includes('enhanced') ||
      name.includes('premium')
    ) {
      s += 15;
    }
    if (
      name.includes('google') ||
      name.includes('amélie') ||
      name.includes('amelie') ||
      name.includes('thomas') ||
      name.includes('samantha') ||
      name.includes('monica') ||
      name.includes('paul') ||
      name.includes('julie')
    ) {
      s += 8;
    }
    if (v.default) s += 3;
    return s;
  };

  return [...matching].sort((a, b) => score(b) - score(a))[0] ?? matching[0];
}

export function computeWavStatsBase64(wavBase64: string): {
  sampleCount: number;
  rms: number;
  peak: number;
} {
  try {
    const buffer = base64ToArrayBuffer(wavBase64);
    if (buffer.byteLength <= 44) {
      return { sampleCount: 0, rms: 0, peak: 0 };
    }
    const view = new DataView(buffer);
    const sampleCount = Math.floor((buffer.byteLength - 44) / 2);
    if (sampleCount <= 0) {
      return { sampleCount: 0, rms: 0, peak: 0 };
    }
    let sumSq = 0;
    let peak = 0;
    for (let i = 0; i < sampleCount; i++) {
      const sample = view.getInt16(44 + i * 2, true) / 32768;
      const abs = Math.abs(sample);
      if (abs > peak) peak = abs;
      sumSq += sample * sample;
    }
    return {
      sampleCount,
      rms: Math.sqrt(sumSq / sampleCount),
      peak,
    };
  } catch {
    return { sampleCount: 0, rms: 0, peak: 0 };
  }
}
