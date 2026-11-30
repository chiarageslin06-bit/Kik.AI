import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KIK_AI_SYSTEM_INSTRUCTION,
  OPENING_MESSAGE,
  PAGE_DEFINITIONS,
  buildChatHistoryContents,
  detectPreferredLanguage,
  filterExperiences,
  isValidLocale,
  isValidPageId,
} from './chiaraProfile';
import { TRANSLATIONS } from './translations';
import { parseChatMarkdown, parseInlineFormatting } from './chatFormatting';
import {
  base64Pcm16ToFloat32,
  computeAudioRms,
  computeWavStatsBase64,
  encodeWavBase64,
  float32ToPcm16Base64,
  resampleFloat32,
  selectBestSpeechVoice,
  speechLangToBcp47,
} from './audioUtils';

test('OPENING_MESSAGE contains required bilingual greeting and language prompt', () => {
  assert.ok(OPENING_MESSAGE.startsWith('Hello! Bonjour! I’m **Kik.AI**'));
  assert.ok(OPENING_MESSAGE.includes('English, French, or Spanish'));
});

test('English locale contains pure English without Franglish terms', () => {
  const enSerialized = JSON.stringify(TRANSLATIONS.en);
  const bannedFranglishTokens = [
    'Bénévole',
    'Année de Césure',
    'Déléguée',
    'Équitation',
    'Natation',
    'Randonnée',
    'Soutien Scolaire',
    'Janv.',
    'Fév.',
    'Avril',
    'Juil.',
    '1ère',
    'Terminale',
    'Classe Européenne',
  ];
  for (const token of bannedFranglishTokens) {
    assert.equal(
      enSerialized.includes(token),
      false,
      `English UI should not contain French token "${token}"`
    );
  }
});

test('All 3 locales (en, fr, es) are complete and contain updated biography facts', () => {
  for (const loc of ['en', 'fr', 'es'] as const) {
    const content = TRANSLATIONS[loc];
    assert.equal(content.experiences.length, 6);
    assert.equal(content.education.length, 4);
    assert.equal(content.qualities.length, 5);
    assert.equal(content.sports.length, 5);
    assert.equal(content.quickPrompts.length, 4);
    assert.ok(JSON.stringify(content).includes('Beautiful Days Events'));
    assert.ok(JSON.stringify(content).includes('LinkedIn'));
  }
  assert.ok(KIK_AI_SYSTEM_INSTRUCTION.includes('STRICT ZERO-FRANGLISH RULE'));
});

test('Page and locale identifiers validate cleanly', () => {
  assert.equal(PAGE_DEFINITIONS.length, 5);
  assert.equal(isValidPageId('sports'), true);
  assert.equal(isValidPageId('unknown-page'), false);
  assert.equal(isValidLocale('en'), true);
  assert.equal(isValidLocale('fr'), true);
  assert.equal(isValidLocale('es'), true);
  assert.equal(isValidLocale('de'), false);
});

test('filterExperiences filters accurately across categories', () => {
  const experiences = TRANSLATIONS.en.experiences;
  assert.equal(filterExperiences(experiences, 'all').length, experiences.length);
  assert.ok(filterExperiences(experiences, 'brand-media').some((e) => e.id === 'omd-agency'));
  assert.ok(filterExperiences(experiences, 'events-prod').some((e) => e.id === 'up-and-right'));
  assert.ok(filterExperiences(experiences, 'international').some((e) => e.id === 'gap-year'));
});

test('detectPreferredLanguage distinguishes English, French, and Spanish queries', () => {
  assert.equal(detectPreferredLanguage('Tell me about Renault 5 at OMD'), 'en');
  assert.equal(detectPreferredLanguage('Bonjour, parle-moi de son rôle de déléguée ?'), 'fr');
  assert.equal(detectPreferredLanguage('Hola, ¿qué deportes practica Chiara?'), 'es');
});

test('buildChatHistoryContents filters empty turns and preserves roles', () => {
  const contents = buildChatHistoryContents([
    { role: 'model', text: OPENING_MESSAGE },
    { role: 'user', text: '   ' },
    { role: 'user', text: 'What did she do at OMD?' },
  ]);
  assert.equal(contents.length, 2);
  assert.equal(contents[0].role, 'model');
  assert.equal(contents[1].parts[0].text, 'What did she do at OMD?');
});

test('parseChatMarkdown parses bold, italic, paragraphs, and bullet lists', () => {
  const sample = [
    'Chiara worked at **OMD Agency**.',
    '',
    '- Managed **Renault** and *Dacia* global campaigns',
    '- Supported PepsiCo France 360° strategies',
  ].join('\n');

  const blocks = parseChatMarkdown(sample);
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'list');

  const inline = parseInlineFormatting('Hello **Kik.AI** *(test)*');
  assert.deepEqual(inline, [
    { type: 'text', text: 'Hello ' },
    { type: 'bold', text: 'Kik.AI' },
    { type: 'text', text: ' ' },
    { type: 'italic', text: '(test)' },
  ]);
});

test('PCM16 base64 encode/decode roundtrips cleanly within 16-bit quantization tolerance', () => {
  const input = new Float32Array([0, 0.5, -0.5, 1, -1]);
  const b64 = float32ToPcm16Base64(input);
  const output = base64Pcm16ToFloat32(b64);

  assert.equal(output.length, input.length);
  for (let i = 0; i < input.length; i++) {
    assert.ok(Math.abs(output[i] - input[i]) < 0.001);
  }
  assert.ok(computeAudioRms(input) > 0.6);
  assert.equal(computeAudioRms(new Float32Array(0)), 0);
});

test('resampleFloat32 and encodeWavBase64 produce valid 16kHz RIFF WAV audio', () => {
  const input48k = new Float32Array(4800).fill(0.25);
  const resampled16k = resampleFloat32(input48k, 48000, 16000);
  assert.equal(resampled16k.length, 1600);
  assert.ok(Math.abs(resampled16k[100] - 0.25) < 0.001);

  const wavBase64 = encodeWavBase64(resampled16k, 16000);
  const bytes = Buffer.from(wavBase64, 'base64');
  assert.equal(bytes.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(bytes.subarray(8, 12).toString('ascii'), 'WAVE');
  assert.equal(bytes.readUInt32LE(24), 16000);
  assert.equal(bytes.length, 44 + 1600 * 2);
});

test('speechLangToBcp47 and selectBestSpeechVoice pick natural locale-matched voices', () => {
  assert.equal(speechLangToBcp47('en'), 'en-US');
  assert.equal(speechLangToBcp47('fr'), 'fr-FR');
  assert.equal(speechLangToBcp47('es'), 'es-ES');

  const voices = [
    { name: 'English Basic', lang: 'en-GB', localService: false, default: false },
    { name: 'Google US English', lang: 'en_US', localService: false, default: false },
    { name: 'Amélie Enhanced', lang: 'fr-CA', localService: true, default: false },
    { name: 'Google français', lang: 'fr-FR', localService: false, default: false },
    { name: 'Thomas', lang: 'fr-FR', localService: true, default: true },
  ];

  assert.equal(selectBestSpeechVoice(voices, 'en')?.name, 'Google US English');
  assert.equal(selectBestSpeechVoice(voices, 'fr')?.name, 'Thomas');
  assert.equal(selectBestSpeechVoice(voices, 'es'), null);
});

test('computeWavStatsBase64 distinguishes silent WAV clips from audible speech WAV clips', () => {
  const silentWav = encodeWavBase64(new Float32Array(1600), 16000);
  const silentStats = computeWavStatsBase64(silentWav);
  assert.equal(silentStats.sampleCount, 1600);
  assert.equal(silentStats.rms, 0);
  assert.equal(silentStats.peak, 0);

  const audible = new Float32Array(1600);
  for (let i = 0; i < audible.length; i++) {
    audible[i] = Math.sin(i * 0.1) * 0.35;
  }
  const audibleStats = computeWavStatsBase64(encodeWavBase64(audible, 16000));
  assert.equal(audibleStats.sampleCount, 1600);
  assert.ok(audibleStats.rms > 0.2);
  assert.ok(audibleStats.peak > 0.3);
});
