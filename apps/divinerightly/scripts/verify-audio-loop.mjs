#!/usr/bin/env node
/**
 * verify-audio-loop.mjs
 *
 * Regression test for Hafiz Memorization Studio looping and word-tap playback:
 * 1. Finite single-ayah loop (3x) repeats all 3 passes without re-tapping Play,
 *    keeping a single gesture-unlocked Audio element (never swapping preloadEl).
 * 2. Bilingual mode loop completes even when speechSynthesis never fires onend
 *    (simulating headless/Chromium/WebKit SpeechSynthesis hang).
 * 3. Range loop (2 verses x 2 passes) plays exact sequence [1, 2, 1, 2].
 * 4. Infinite loop repeats continuously until AudioEngine.stop() is called.
 * 5. Word-tap playback uses reciter-slice when timestamps exist and falls back
 *    honestly to Browser TTS when timestamps are absent.
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const htmlPath = path.resolve(process.cwd(), 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

// Extract Sanctuary.AudioEngine object literal from index.html
const startMarker = 'Sanctuary.AudioEngine = {';
const startIdx = html.indexOf(startMarker);
assert.ok(startIdx !== -1, 'Could not find Sanctuary.AudioEngine in index.html');
const endMarker = '/* ---------------------------------------------------------\n         9. Views';
const endIdx = html.indexOf(endMarker, startIdx);
assert.ok(endIdx !== -1, 'Could not find end of Sanctuary.AudioEngine');
const engineSource = html.slice(startIdx, endIdx).trim();

function createMockAudioClass(playLog, opts = {}) {
  let nextId = 1;
  return class MockAudio {
    constructor() {
      this._id = nextId++;
      this.src = '';
      this.preload = '';
      this.readyState = 0;
      this.duration = 4.0;
      this.currentTime = 0;
      this.playbackRate = 1;
      this.paused = true;
      this.onended = null;
      this.onerror = null;
      this.ontimeupdate = null;
      this.onloadedmetadata = null;
      this.oncanplaythrough = null;
    }
    load() {
      this.readyState = 4;
      if (this.onloadedmetadata) setTimeout(() => this.onloadedmetadata && this.onloadedmetadata(), 1);
      if (this.oncanplaythrough) setTimeout(() => this.oncanplaythrough && this.oncanplaythrough(), 1);
    }
    pause() {
      this.paused = true;
    }
    play() {
      // Simulate mobile browser autoplay rule: only audio element #1 is gesture-unlocked!
      if (opts.enforceSingleUnlockedElement && this._id !== 1) {
        return Promise.reject(new Error('NotAllowedError: play() failed on un-unlocked audio element'));
      }
      this.paused = false;
      this.readyState = 4;
      playLog.push({ id: this._id, src: this.src, startSec: this.currentTime });
      setTimeout(() => {
        if (this.paused) return;
        if (this.ontimeupdate) {
          this.currentTime = this.currentTime + 0.6;
          this.ontimeupdate();
        }
        if (!this.paused && this.onended) {
          this.paused = true;
          this.onended();
        }
      }, 2);
      return Promise.resolve();
    }
  };
}

function buildSandbox({ playLog, speechLog, hangSpeech = false, timestamps = null, enforceSingleUnlockedElement = true, voices = [] }) {
  const MockAudio = createMockAudioClass(playLog, { enforceSingleUnlockedElement });
  const toasts = [];
  const statusUpdates = [];
  const stubEl = () => ({
    textContent: '',
    value: '',
    style: { setProperty() {} },
    classList: { toggle() {}, add() {}, remove() {} },
    setAttribute() {}
  });
  const Sanctuary = {
    Config: {
      surahList: [[1, 'Al-Fatihah', 'الفاتحة', 7]]
    },
    SEED_DATA: { asma: [] },
    AppState: {
      activeTab: 'quran',
      activeVerseIdx: 0,
      quran: {
        surah: 1,
        subMode: 'memorize',
        hifzLoop: 3,
        hifzHideEn: false,
        data: {
          sourceMeta: 'Uthmani · Yusuf Ali (1934)',
          verses: [
            { num: 1, globalNum: 1, orig: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', en: 'In the name of Allah', words: [{ t: 'بِسْمِ' }, { t: 'ٱللَّهِ' }] },
            { num: 2, globalNum: 2, orig: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ', en: 'Praise be to Allah', words: [{ t: 'ٱلْحَمْدُ' }, { t: 'لِلَّهِ' }] }
          ]
        }
      },
      audio: {
        playing: false,
        mode: 'original',
        speed: 1,
        repeat: false,
        reciter: 'ar.alafasy',
        pauseMs: 5
      }
    },
    MorphStore: {
      async loadAudioTimestamps() {
        return timestamps ? { verses: timestamps } : null;
      }
    },
    SyncEngine: {
      activeWordIdx: 0,
      highlightVerse(idx) { Sanctuary.AppState.activeVerseIdx = idx; },
      highlightWord() {},
      startAudioSyncLoop() {},
      stopAudioSyncLoop() {},
      updateSyncBadge() {},
      getActiveVerseTimestamps(vidx) {
        if (!timestamps) return null;
        return timestamps[String(vidx + 1)] || null;
      }
    },
    Utils: {
      toast(msg) { toasts.push(msg); }
    }
  };

  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = 'en-US';
      this.rate = 1;
      this.onend = null;
      this.onerror = null;
    }
  }

  const windowObj = {
    speechSynthesis: {
      speaking: false,
      pending: false,
      cancel() { this.speaking = false; this.pending = false; },
      getVoices() { return voices; },
      speak(u) {
        speechLog.push({ text: u.text, lang: u.lang });
        if (hangSpeech) {
          // Simulate browser bug: speaking stays false and onend never fires
          this.speaking = false;
          this.pending = false;
          return;
        }
        this.speaking = true;
        setTimeout(() => {
          this.speaking = false;
          if (u.onend) u.onend();
        }, 2);
      }
    }
  };

  const ctx = vm.createContext({
    Sanctuary,
    Audio: MockAudio,
    SpeechSynthesisUtterance: MockUtterance,
    window: windowObj,
    document: {
      getElementById: () => stubEl(),
      querySelectorAll: (sel) => sel === '.word-play-status'
        ? [{ set textContent(v) { statusUpdates.push(v); } }]
        : []
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval
  });

  vm.runInContext(engineSource, ctx);
  // Speed up sleep for deterministic fast unit test
  Sanctuary.AudioEngine.sleep = () => Promise.resolve();

  return { Sanctuary, toasts, statusUpdates };
}

async function runTests() {
  // Test 1: Single-ayah 3x loop must play 3 times on audio element #1 without swapping
  {
    const playLog = [];
    const speechLog = [];
    const { Sanctuary, toasts } = buildSandbox({ playLog, speechLog, enforceSingleUnlockedElement: true });
    await Sanctuary.AudioEngine.playFrom(0, { type: 'ayah', fromIdx: 0, toIdx: 0, target: 3 });
    assert.equal(playLog.length, 3, `Expected 3 plays for 3x ayah loop, got ${playLog.length}`);
    assert.ok(playLog.every(p => p.id === 1), 'Must keep single gesture-unlocked Audio element (#1)');
    assert.ok(playLog.every(p => p.startSec === 0), 'Every repeat pass must restart at 0s');
    assert.ok(toasts.some(t => /Completed 3× loop/.test(t)), 'Should announce completion of 3x loop');
  }

  // Test 2: Bilingual mode loop with hanging speechSynthesis must NOT stall (completes all 3 passes)
  {
    const playLog = [];
    const speechLog = [];
    const { Sanctuary } = buildSandbox({ playLog, speechLog, hangSpeech: true, enforceSingleUnlockedElement: true });
    Sanctuary.AppState.audio.mode = 'bilingual';
    // Override setTimeout only for the 1400ms idle check? No — 1400ms x 3 is ~4.2s, or let it run with fast check:
    // Actually let's verify idle watchdog finishes in < 2s per pass (total ~4.5s) — wait, let's test 2x pass (~3s)
    await Sanctuary.AudioEngine.playFrom(0, { type: 'ayah', fromIdx: 0, toIdx: 0, target: 2 });
    assert.equal(playLog.length, 2, `Expected 2 passes even when speechSynthesis hangs, got ${playLog.length}`);
    assert.equal(speechLog.length, 2, 'Should attempt bilingual TTS each pass without hanging');
  }

  // Test 3: Range loop (verses 1-2, 2x) plays exact sequence [1, 2, 1, 2]
  {
    const playLog = [];
    const speechLog = [];
    const { Sanctuary } = buildSandbox({ playLog, speechLog, enforceSingleUnlockedElement: true });
    await Sanctuary.AudioEngine.playFrom(0, { type: 'range', fromIdx: 0, toIdx: 1, target: 2 });
    assert.equal(playLog.length, 4, `Expected 4 plays for 2-verse x 2 range loop, got ${playLog.length}`);
    assert.deepEqual(
      playLog.map(p => p.src.endsWith('/1.mp3') ? 1 : 2),
      [1, 2, 1, 2],
      'Range loop must play verses [1, 2, 1, 2]'
    );
  }

  // Test 4: Infinite loop repeats continuously until stop() is called
  {
    const playLog = [];
    const speechLog = [];
    const { Sanctuary } = buildSandbox({ playLog, speechLog, enforceSingleUnlockedElement: true });
    const origPlayReciter = Sanctuary.AudioEngine.playReciterAyah.bind(Sanctuary.AudioEngine);
    Sanctuary.AudioEngine.playReciterAyah = async (...args) => {
      const ok = await origPlayReciter(...args);
      if (playLog.length >= 4) Sanctuary.AudioEngine.stop();
      return ok;
    };
    await Sanctuary.AudioEngine.playFrom(0, { type: 'ayah', fromIdx: 0, toIdx: 0, target: Infinity });
    assert.equal(playLog.length, 4, `Expected infinite loop to run 4 passes before stop(), got ${playLog.length}`);
  }

  // Test 5: Word-tap playback uses reciter-slice when timestamps exist & falls back honestly to TTS when absent
  {
    const playLog = [];
    const speechLog = [];
    const { Sanctuary, statusUpdates } = buildSandbox({
      playLog,
      speechLog,
      timestamps: { '1': [[0, 1, 100, 620], [1, 2, 620, 1240]] }
    });
    await Sanctuary.AudioEngine.playWord(0, 1, 'ar', 3);
    assert.equal(playLog.length, 3, 'Timestamped 3x word repeat must play 3 reciter slices');
    assert.equal(speechLog.length, 0, 'Timestamped word playback should not invoke TTS when MP3 succeeds');
    assert.ok(statusUpdates.some(s => s.includes('Reciter slice (Word-synced)')), 'Must label timestamped playback honestly');

    // Without timestamps -> honest Browser TTS fallback
    const playLog2 = [];
    const speechLog2 = [];
    const { Sanctuary: S2, statusUpdates: status2 } = buildSandbox({ playLog: playLog2, speechLog: speechLog2, timestamps: null });
    await S2.AudioEngine.playWord(0, 0, 'ar', 2);
    assert.equal(playLog2.length, 0, 'Without timestamps, should not play full ayah MP3');
    assert.equal(speechLog2.length, 2, 'Without timestamps, 2x word repeat must speak word 2 times via TTS');
    assert.ok(status2.some(s => s.includes('Browser TTS (Estimated)')), 'Must label TTS fallback honestly');
  }

  // Test 6: Ranked TTS voice selection & per-language calm cadence
  {
    const mockVoices = [
      { name: 'eSpeak English', lang: 'en-US', default: true, localService: true },
      { name: 'Samantha (Compact)', lang: 'en-US', default: false, localService: true },
      { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', default: false, localService: false },
      { name: 'eSpeak Arabic', lang: 'ar-SA', default: true, localService: true },
      { name: 'Majed (Enhanced)', lang: 'ar-SA', default: false, localService: true },
      { name: 'Carmit', lang: 'he-IL', default: false, localService: true },
      { name: 'eSpeak Hebrew', lang: 'he-IL', default: true, localService: true }
    ];
    const playLog = [];
    const speechLog = [];
    const { Sanctuary } = buildSandbox({ playLog, speechLog, voices: mockVoices });
    // Test calm cadence defaults per language at 1.0x speed
    Sanctuary.AppState.audio.speed = 1;
    const arCad = Sanctuary.AudioEngine.getVoiceCadence('ar-SA');
    const enCad = Sanctuary.AudioEngine.getVoiceCadence('en-US');
    const heCad = Sanctuary.AudioEngine.getVoiceCadence('he-IL');
    const elCad = Sanctuary.AudioEngine.getVoiceCadence('el-GR');
    assert.ok(arCad.rate < 0.9 && arCad.rate >= 0.8, `Expected calm Arabic TTS rate ~0.86, got ${arCad.rate}`);
    assert.ok(enCad.rate <= 0.96 && enCad.rate >= 0.9, `Expected calm English TTS rate ~0.94, got ${enCad.rate}`);
    assert.ok(heCad.rate < 0.92 && elCad.rate <= 0.92, 'Expected calm Hebrew/Greek TTS cadence');

    assert.equal(
      Sanctuary.AudioEngine.selectBestVoice('en-US')?.name,
      'Microsoft Aria Online (Natural) - English (United States)',
      'Must prefer Natural/Online English voice over eSpeak/Compact'
    );
    assert.equal(
      Sanctuary.AudioEngine.selectBestVoice('ar-SA')?.name,
      'Majed (Enhanced)',
      'Must prefer Enhanced Arabic voice over eSpeak'
    );
    assert.equal(
      Sanctuary.AudioEngine.selectBestVoice('he-IL')?.name,
      'Carmit',
      'Must prefer Carmit over eSpeak Hebrew'
    );
    assert.equal(
      Sanctuary.AudioEngine.selectBestVoice('el-GR'),
      null,
      'Must return null cleanly when no Greek voice is installed'
    );
  }

  // Test 7: Media Session API metadata, playbackState, and lock-screen handlers
  {
    const handlers = {};
    const positionStates = [];
    const mockMediaSession = {
      metadata: null,
      playbackState: 'none',
      setActionHandler(action, fn) { handlers[action] = fn; },
      setPositionState(st) { positionStates.push(st); }
    };
    class MockMediaMetadata {
      constructor(init) { Object.assign(this, init); }
    }
    const playLog = [];
    const speechLog = [];
    const { Sanctuary } = buildSandbox({ playLog, speechLog });
    // Re-create a dedicated MediaSession-enabled sandbox cleanly
    const msCtx = vm.createContext({
      Sanctuary,
      Audio: createMockAudioClass(playLog, { enforceSingleUnlockedElement: true }),
      SpeechSynthesisUtterance: class { constructor(t) { this.text = t; this.lang = 'en-US'; this.rate = 1; } },
      window: { speechSynthesis: { cancel() {}, getVoices: () => [], speak() {} } },
      navigator: { mediaSession: mockMediaSession },
      MediaMetadata: MockMediaMetadata,
      document: {
        hidden: false,
        addEventListener() {},
        getElementById: () => ({ textContent: '', value: '', style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {} }),
        querySelectorAll: () => []
      },
      setTimeout, clearTimeout, setInterval, clearInterval
    });
    vm.runInContext(engineSource, msCtx);
    Sanctuary.AudioEngine.sleep = () => Promise.resolve();
    Sanctuary.AppState.audio.reciter = 'ar.abdurrahmaansudais';
    Sanctuary.AudioEngine.initMediaSession();
    for (const act of ['play', 'pause', 'stop', 'previoustrack', 'nexttrack', 'seekbackward', 'seekforward', 'seekto']) {
      assert.equal(typeof handlers[act], 'function', `Expected Media Session handler for ${act}`);
    }
    Sanctuary.AppState.audio.playing = true;
    Sanctuary.AudioEngine.updateMediaSession('playing');
    assert.equal(mockMediaSession.playbackState, 'playing');
    assert.equal(mockMediaSession.metadata.title, 'Al-Fatihah 1:1');
    assert.equal(mockMediaSession.metadata.artist, 'Sheikh Abdul Rahman As-Sudais');
    handlers.pause();
    assert.equal(Sanctuary.AppState.audio.playing, false, 'Lock-screen pause must stop playback');
    assert.equal(mockMediaSession.playbackState, 'paused', 'Lock-screen pause must set playbackState=paused');
    handlers.stop();
    assert.equal(mockMediaSession.playbackState, 'none', 'Lock-screen stop must set playbackState=none');
  }

  console.log('✓ Audio loop, voice ranking & Media Session regression suite passed (7/7 scenarios).');
}

runTests().catch(err => {
  console.error('✗ Audio loop regression failed:', err);
  process.exit(1);
});
