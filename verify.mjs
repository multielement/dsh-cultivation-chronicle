import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';

const root = path.dirname(fileURLToPath(import.meta.url));
const dshRoot = process.env.DSH_INSTALL_DIR || '/usr/local/lib/node_modules/@deepseek-ai/dsh';
const requireDsh = createRequire(path.join(dshRoot, 'package.json'));
const source = fs.readFileSync(path.join(root, 'client.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const PROFILE_NS = 'include:xiuxian-chronicle';
const CACHE_KEY = 'dsh.cultivation-chronicle.local-cache.v3';
const marker = "    return {\n      inject: ['slots', 'locale', 'layout', 'sessions', 'remote.settings', 'configForms'],";
assert.ok(source.includes(marker), 'test hook must track the active Client inject contract');
const testedSource = source.replace(marker, `    return {
      __test: {
        normalizeData, mergeData, totalEarned, realmFor, percentFor, progressText, widgetProgress, cumulativeGate,
        normalizeRanges, intervalLength, observeUsage, applySessionList, hydrate, persistNow,
        changeCharacter, unwrapRemote, findProfileNamespace, PORTRAITS, portraitPools,
        portraitIndexFor, normalizeAvatar, avatarFileError, avatarCrop, saveCharacterDraft,
        selectPanel, togglePanel, setPanelVisible, panelVisibility,
        normalizeGallery, normalizeGalleryItem, galleryLayout, GALLERY_MAX,
        clampZoom, nextZoom, LIGHTBOX_MAX_ZOOM, LIGHTBOX_STEP,
        galleryFileError, galleryId, GALLERY_FILE_MAX_BYTES, GALLERY_TYPES,
        configure(data, ctx, prepared = true) {
          gameData = normalizeData(data); pluginCtx = ctx; profileForm = ctx?.configForms?.get(PROFILE_ENTRY_ID) || null;
          ready = prepared; disposed = false; baselines.clear(); knownSessionIds.clear(); catalogStarted = false;
          pendingTokens = new Map(); profileWritable = false; profileNamespace = null; lastSaved = '';
          creditQueue = Promise.resolve(); saveQueue = Promise.resolve(); saveTimer = null;
          pendingCharacter = null; profileError = ''; cacheError = '';
          publish();
        },
        get data() { return clone(gameData); }, get snapshot() { return snapshot; },
        async flush() { await creditQueue; await saveQueue; },
      },
      inject: ['slots', 'locale', 'layout', 'sessions', 'remote.settings', 'configForms'],`);
const usage = (input, output = 0, read = 0, write = 0) => ({ uncachedInputTokens: input, outputTokens: output, cacheReadTokens: read, cacheWriteTokens: write });
const listOf = (rows, phase = 'ready') => ({
  phase,
  ids: rows.map(row => row.id),
  byId: Object.fromEntries(rows.map(row => [row.id, { blank: row.blank === true, ...row.meta, projectionValues: row.usage ? { tokenUsage: row.usage } : {} }])),
  projectionsBySession: Object.fromEntries(rows.map(row => [row.id, { state: row.state || 'ready', values: row.usage ? { tokenUsage: row.usage } : {} }])),
});
const defaultData = () => ({ version: 4, character: { name: '青竹', gender: 'male', avatar: '', updatedAt: 0 }, legacyEarnedBySession: {}, usageRangesBySession: {}, usageFloorBySession: {}, earnedBySession: {} });
function remoteView(response) { return response?.ok === true ? response.value : response; }
function engine({ data = defaultData(), remote = {}, prepared = true, storage = new Map(), writeFails = false, locks } = {}) {
  let definition, now = Date.parse('2026-12-11T12:00:00+08:00'), clock = 0, nextTimer = 0;
  const timers = new Map(), formListeners = new Set();
  let formSnapshot = { status: 'loading', value: null, revision: undefined, writable: false };
  const notifyForm = () => { for (const listener of [...formListeners]) listener(); };
  function updateFormFromResponse(response) {
    const view = remoteView(response);
    if (!view || typeof view !== 'object' || !Array.isArray(view.namespaces)) return;
    const row = view.namespaces.find(item => item.ns === PROFILE_NS) || view.namespaces.find(item => item.ns === 'xiuxian-chronicle');
    formSnapshot = row
      ? { status: 'ready', value: row.value || {}, revision: row.revision, writable: view.writable === true }
      : { status: 'unavailable', value: null, revision: undefined, writable: false };
    notifyForm();
  }
  const sourceSettings = remote.settings || {};
  const remoteSettings = {
    ...sourceSettings,
    async describe(...args) {
      if (typeof sourceSettings.describe !== 'function') return { writable: false, namespaces: [] };
      const response = await sourceSettings.describe(...args);
      updateFormFromResponse(response);
      return response;
    },
  };
  const form = {
    getSnapshot: () => formSnapshot,
    subscribe(listener) { formListeners.add(listener); return () => formListeners.delete(listener); },
    async mutate(ops) {
      if (!formSnapshot.writable) return false;
      const stateJson = ops?.find(op => op.op === 'set' && op.path?.[0] === 'stateJson')?.value;
      if (typeof stateJson !== 'string') return false;
      let response;
      if (typeof sourceSettings.mutate === 'function') {
        response = await sourceSettings.mutate(PROFILE_NS, ops, formSnapshot.revision);
        if (response?.ok === false) {
          if (response.error?.code === 'settings/conflict' && typeof remoteSettings.describe === 'function') await remoteSettings.describe();
          return false;
        }
      }
      const result = response?.ok === true ? response.value : response;
      formSnapshot = {
        ...formSnapshot,
        status: 'ready',
        value: { ...(formSnapshot.value || {}), stateJson },
        revision: result?.revision ?? ((formSnapshot.revision || 0) + 1),
      };
      notifyForm();
      return true;
    },
  };
  const timersApi = {
    setTimeout(fn, delay) { const id = ++nextTimer; timers.set(id, { at: clock + delay, fn }); return id; },
    clearTimeout(id) { timers.delete(id); },
  };
  class FakeDate extends Date { constructor(...args) { super(...(args.length ? args : [now])); } static now() { return now; } }
  vm.runInNewContext(testedSource, {
    window: { __ModuleLoader__: { load(value) { definition = value; } } },
    navigator: { locks }, console, Date: FakeDate, Math, Intl, Map, Set,
    setTimeout: timersApi.setTimeout, clearTimeout: timersApi.clearTimeout,
    localStorage: {
      getItem(key) { return storage.get(key) ?? null; },
      setItem(key, value) { if (writeFails) throw new Error('Quota exceeded'); storage.set(key, value); },
    },
  });
  const moduleRequire = name => { assert.equal(name, 'react'); return {}; };
  moduleRequire.asset = reference => reference;
  const definitionValue = definition.factory(moduleRequire), api = definitionValue.__test;
  const ctx = { remote: { settings: remoteSettings }, configForms: { get(name) { assert.equal(name, PROFILE_NS); return form; } } };
  api.configure(data, ctx, prepared);
  return {
    api, storage, form, timers,
    setNow(value) { now = Date.parse(value); },
    async advance(ms) {
      const end = clock + ms;
      for (;;) {
        const next = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        clock = next[1].at; timers.delete(next[0]); next[1].fn(); await Promise.resolve();
      }
      clock = end; await api.flush();
    },
  };
}

const checks = {};
assert.equal(pkg.version, '0.5.9');
assert.ok(requireDsh('semver').satisfies(JSON.parse(fs.readFileSync(path.join(dshRoot, 'package.json'), 'utf8')).version, pkg.engines.dsh));
assert.equal(requireDsh('js-yaml').load(fs.readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8'))[0].insert[0].name, pkg.name);
assert.equal(pkg.dsh.client.platform, 'web', 'Web is the GUI contract for Browser, Desktop and DSHA WebView');
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-settings'));
for (const dependency of pkg.dsh.client.inject) assert.ok(fs.existsSync(path.join(dshRoot, 'node_modules', dependency, 'package.json')));
for (const language of ['zh', 'en']) {
  const meta = JSON.parse(fs.readFileSync(path.join(root, 'locale', language + '.json'), 'utf8')).meta;
  assert.ok(meta.title && meta.description);
  assert.doesNotMatch(meta.description, /reward|discovery|daily limit|机缘|收藏|体质|法宝|技能|功法/i);
}
const css = source.slice(source.indexOf('const STYLE = `'), source.indexOf('`;', source.indexOf('const STYLE = `')));
assert.ok(!/#(?:[0-9a-f]{3,8})\b|rgba?\s*\(/i.test(css));
assert.ok(!/require\(['"]@deepseek-ai\/dsh-client/.test(source));
assert.ok(!/REWARD_|drawReward|advanceRewards|randomDropOffset|dayKey|rewardCycle|dailyDrops|gotReward|rewards|机缘|体质|法宝|技能|功法/.test(source));
assert.ok(!/sessions\.refresh\(|refreshProjections\(|refreshAllSessions|sessionCount|todayCount|每日最多|今日机缘|five per day/.test(source));
assert.ok(source.includes("className: 'xiu-realm-trigger', 'aria-expanded': open, 'aria-controls': 'xiu-realm-list'"));
assert.ok(!source.includes('xiu-chevron'), 'the chevron affordance is gone');
assert.ok(source.includes("className: 'xiu-card xiu-gallery-card'") && source.includes('galleryLayout(gallery.length)'));
assert.ok(source.includes("className: 'xiu-lightbox'") && source.includes('scale(${zoom})'), 'the gallery opens a zoomable full-size viewer');
assert.ok(!source.includes('encodeThumb'), 'gallery images are never re-encoded');
assert.ok(source.includes('indexedDB.open(') && source.includes('galleryPut(id, file)'), 'the original file goes into IndexedDB untouched');
assert.ok(source.includes('URL.createObjectURL(blob)'), 'rendering decodes the stored original bytes');
assert.ok(source.includes("className: 'xiu-gallery-open'"), 'every tile is a button that opens the viewer');
checks.manifestAndStaticUi = 'pass';

{
  const { api, storage } = engine();
  api.applySessionList(listOf([{ id: 'old', usage: usage(90000000) }, { id: 'empty', blank: true }]));
  assert.equal(api.snapshot.totalTokens, 0, 'old usage must not count');
  api.applySessionList(listOf([{ id: 'old', usage: usage(90000100, 20, 30, 40) }, { id: 'empty', usage: usage(100) }]));
  assert.equal(api.snapshot.totalTokens, 290, 'sum all new token buckets');
  api.applySessionList(listOf([{ id: 'old', usage: usage(90000100, 20, 30, 40) }, { id: 'empty', usage: usage(100) }]));
  assert.equal(api.snapshot.totalTokens, 290, 'duplicate reports must be idempotent');
  api.applySessionList(listOf([]));
  assert.equal(api.snapshot.totalTokens, 290, 'deleting all sessions must keep earned progress');
  api.applySessionList(listOf([{ id: 'old', usage: usage(10) }]));
  api.applySessionList(listOf([{ id: 'old', usage: usage(90000100, 20, 30, 40) }]));
  assert.equal(api.snapshot.totalTokens, 290, 'stale or corrected projections must not recount');
  const saved = JSON.parse(storage.get(CACHE_KEY));
  assert.equal(saved.version, 4);
  assert.equal(saved.earnedBySession.old, 190);
  checks.liveGrowthDeletionAndIdempotency = 'pass';
}
{
  const { api } = engine();
  api.applySessionList(listOf([{ id: 'existing', state: 'error' }]));
  api.applySessionList(listOf([{ id: 'existing', usage: usage(50000) }, { id: 'new', usage: usage(170) }]));
  assert.equal(api.snapshot.totalTokens, 170, 'first usage of newly catalogued session must count');
  api.applySessionList(listOf([{ id: 'existing', usage: usage(50020) }, { id: 'new', usage: usage(170) }, { id: 'child', usage: usage(40000), meta: { parentId: 'existing', origin: 'subagent' } }]));
  assert.equal(api.snapshot.totalTokens, 190, 'late child history must be baseline');
  api.applySessionList(listOf([{ id: 'child', usage: usage(40050), meta: { parentId: 'existing', origin: 'subagent' } }]));
  assert.equal(api.snapshot.totalTokens, 240);
  checks.newSessionAndColdChild = 'pass';
}
{
  const old = { version: 3, character: { name: '云舟', gender: 'female' }, earnedBySession: { old: 777 }, creditedUsageBySession: { old: 500 }, rewards: [{ name: 'legacy drop', category: '技能' }], dailyDrops: { '2026-12-11': 1 } };
  const { api } = engine();
  const migrated = api.normalizeData(old);
  assert.equal(api.totalEarned(migrated), 777, 'v3 earned cultivation survives migration');
  assert.equal(migrated.legacyEarnedBySession.old, 777);
  assert.equal(migrated.usageFloorBySession.old, 500);
  assert.equal(migrated.character.name, '云舟');
  assert.equal(migrated.character.gender, 'female');
  assert.equal(migrated.version, 4);
  assert.ok(!('rewards' in migrated) && !('dailyDrops' in migrated));
  const clean = api.normalizeData({ ...old, earnedBySession: {}, creditedUsageBySession: {} });
  assert.deepEqual(Object.keys(clean).sort(), ['character', 'earnedBySession', 'legacyEarnedBySession', 'usageFloorBySession', 'usageRangesBySession', 'version'].sort());
  checks.v3MigrationDropsRewardFieldsAndKeepsProgress = 'pass';
}
{
  const { api } = engine();
  const gates = [10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000, 100000000000];
  for (let index = 0; index < gates.length; index++) {
    assert.equal(api.realmFor(gates[index] - 1).index, index, `below boundary ${gates[index]}`);
    assert.equal(api.realmFor(gates[index]).index, index + 1, `at boundary ${gates[index]}`);
    assert.equal(gates[index + 1] === undefined ? 0 : gates[index + 1] / gates[index], gates[index + 1] === undefined ? 0 : 10);
  }
  const qi = api.realmFor(9999);
  assert.equal(qi.within, 9999); assert.equal(qi.requirement, 10000); assert.equal(api.percentFor(9999), 99.99);
  const foundation = api.realmFor(12500);
  assert.equal(foundation.name, '筑基'); assert.equal(foundation.within, 2500); assert.equal(foundation.requirement, 90000);
  assert.equal(api.progressText(12500), '2,500 / 90,000', 'the panel prints the interval inside the realm, not the lifetime total');
assert.ok(!source.includes('progressText(view.totalTokens, true)'), 'progressText takes no compact flag');
assert.ok(source.includes("translate('thisRealm')") && source.includes("translate('remaining')"), 'both clients label the numbers they print');
assert.ok(!source.includes('/ 10) / 10}%`'), 'no bare percentage readouts are left in the UI');
assert.equal(api.widgetProgress(173400000), '173.4M / 1B', 'the widget prints lifetime tokens against the next absolute gate');
assert.equal(api.widgetProgress(9999), '10K / 10K', 'below the first gate the badge still shows the target');
assert.equal(api.widgetProgress(0), '0 / 10K', 'the first gate is the target from zero');
assert.equal(api.widgetProgress(100000000000), '已至飞升', 'the badge falls back to the terminal label at the last realm');
assert.ok(source.includes('widgetProgress(view.totalTokens)'), 'both the badge label and its text use the same formatter');
assert.ok(!/xiu-widget-text[\s\S]{0,400}?realm\.within/.test(source), 'the badge no longer reads the realm interval');
  assert.ok(api.percentFor(99999) > 99.9 && api.percentFor(99999) < 100);
  assert.equal(api.cumulativeGate(1), 10000); assert.equal(api.cumulativeGate(8), 100000000000);
  assert.equal(api.realmFor(100000000000).name, '飞升');
  assert.equal(api.percentFor(100000000000), 100);
  checks.absoluteTenfoldThresholdsAndIntervalProgress = 'pass';
}
{
  const { api } = engine();
  const a = { ...defaultData(), usageRangesBySession: { same: [[100, 200]], gap: [[100, 200]] } };
  const b = { ...defaultData(), usageRangesBySession: { same: [[200, 300]], gap: [[250, 300]] } };
  const merged = api.mergeData(a, b);
  assert.equal(JSON.stringify(merged.usageRangesBySession.same), '[[100,300]]', 'adjacent client ranges merge without loss or duplication');
  assert.equal(merged.earnedBySession.same, 200);
  assert.equal(JSON.stringify(merged.usageRangesBySession.gap), '[[100,200],[250,300]]');
  assert.equal(merged.earnedBySession.gap, 150);
  checks.crossClientIntervalUnion = 'pass';
}
{
  let calls = 0, saved;
  const remote = { settings: {
    describe: async () => ({ ok: true, value: { writable: true, namespaces: [{ ns: PROFILE_NS, revision: 7, value: { stateJson: JSON.stringify(defaultData()) } }] } }),
    mutate: async (ns, ops, revision) => {
      calls++; assert.equal(ns, PROFILE_NS); assert.equal(revision, 7);
      saved = JSON.parse(ops[0].value); return { ok: true, value: { ns, revision: 8 } };
    },
  } };
  const { api, form } = engine({ remote, prepared: false });
  await api.hydrate();
  assert.equal(form.getSnapshot().status, 'ready');
  api.changeCharacter('听雪', 'female');
  await api.persistNow();
  assert.equal(calls, 1); assert.equal(saved.character.name, '听雪');
  assert.equal(saved.version, 4);
  checks.sharedConfigFormWriteAndCharacterPersistence = 'pass';
}
{
  let writes = 0;
  const readonly = engine({ prepared: false, remote: { settings: {
    describe: async () => ({ ok: true, value: { writable: false, namespaces: [{ ns: 'xiuxian-chronicle', revision: 0, value: { stateJson: JSON.stringify(defaultData()) } }] } }),
    mutate: async () => { writes++; },
  } } });
  await readonly.api.hydrate(); readonly.api.changeCharacter('留云', 'male'); await readonly.api.persistNow();
  assert.equal(writes, 0);
  const broken = engine({ prepared: false, writeFails: true }); await broken.api.hydrate();
  assert.match(broken.api.snapshot.cacheError, /Quota exceeded/);
  const rejected = engine({ prepared: false, remote: { settings: { describe: async () => ({ ok: false, error: { code: 'denied', message: 'No access' } }) } } });
  await rejected.api.hydrate(); assert.equal(rejected.api.snapshot.profileError, 'No access');
  checks.readOnlyProfileAndFailureFeedback = 'pass';
}
{
  let revision = 1, attempts = 0;
  const remote = { settings: {
    describe: async () => ({ ok: true, value: { writable: true, namespaces: [{ ns: PROFILE_NS, revision, value: { stateJson: JSON.stringify({ ...defaultData(), legacyEarnedBySession: { remote: 40 } }) } }] } }),
    mutate: async (_ns, _ops, expected) => {
      attempts++;
      if (attempts === 1) { revision = 2; return { ok: false, error: { code: 'settings/conflict', message: 'Conflict' } }; }
      assert.equal(expected, 2); return { ok: true, value: { revision: 3 } };
    },
  } };
  const { api } = engine({ prepared: false, remote }); await api.hydrate();
  api.applySessionList(listOf([{ id: 'a', blank: true }])); api.applySessionList(listOf([{ id: 'a', usage: usage(100) }]));
  await api.persistNow();
  assert.equal(attempts, 2); assert.equal(api.snapshot.totalTokens, 140);
  checks.configFormConflictRetryKeepsProgress = 'pass';
}
{
  const storage = new Map(); let lockTail = Promise.resolve();
  const locks = { request(_name, operation) { const next = lockTail.then(operation); lockTail = next.catch(() => {}); return next; } };
  const first = engine({ storage, locks }), second = engine({ storage, locks });
  for (const client of [first, second]) client.api.applySessionList(listOf([{ id: 'shared', usage: usage(1000) }]));
  for (const client of [first, second]) client.api.applySessionList(listOf([{ id: 'shared', usage: usage(1100) }]));
  await Promise.all([first.api.flush(), second.api.flush()]);
  assert.equal(JSON.parse(storage.get(CACHE_KEY)).earnedBySession.shared, 100, 'same range from two windows counts once');
  second.api.applySessionList(listOf([{ id: 'shared', usage: usage(1250) }]));
  await second.api.flush();
  first.api.applySessionList(listOf([{ id: 'shared', usage: usage(1200) }]));
  await first.api.flush();
  const saved = JSON.parse(storage.get(CACHE_KEY));
  assert.equal(saved.earnedBySession.shared, 250, 'overlapping ranges merge across windows');
  assert.deepEqual(saved.usageRangesBySession.shared, [[1000, 1250]]);
  checks.crossWindowV4CacheAndOverlappingUsage = 'pass';
}
{
  const storage = new Map();
  const v3 = { version: 3, character: { name: '旧档', gender: 'male' }, earnedBySession: { deleted: 777 }, rewards: [{ name: 'old' }], rewardCycle: { index: 2 }, dailyDrops: {} };
  storage.set(CACHE_KEY, JSON.stringify(v3));
  const first = engine({ storage, prepared: false });
  first.api.applySessionList(listOf([{ id: 'live', usage: usage(500000) }]));
  first.api.applySessionList(listOf([{ id: 'live', usage: usage(500300) }]));
  await first.api.hydrate();
  assert.equal(first.api.snapshot.totalTokens, 1077, 'v3 progress and usage observed during hydration are preserved');

  const migrated = JSON.parse(storage.get(CACHE_KEY));
  assert.equal(migrated.version, 4); assert.ok(!('rewards' in migrated));
  const reloaded = engine({ storage, prepared: false });
  reloaded.api.applySessionList(listOf([{ id: 'live', usage: usage(900000) }])); await reloaded.api.hydrate();
  assert.equal(reloaded.api.snapshot.totalTokens, 1077, 'reload keeps progress and excludes offline historical usage');
  reloaded.api.applySessionList(listOf([{ id: 'live', usage: usage(900100) }]));
  assert.equal(reloaded.api.snapshot.totalTokens, 1177);
  checks.localV3MigrationAndHydrationRace = 'pass';
}
{
  const { api, storage } = engine();
  for (const gender of ['male', 'female']) {
    assert.equal(api.portraitPools[gender].length, 10);
    const picked = new Set();
    for (let index = 0; index < 10; index++) {
      const at = api.portraitIndexFor(gender, () => (index + .5) / 10);
      assert.equal(api.PORTRAITS[at].female, gender === 'female'); picked.add(at);
    }
    assert.equal(picked.size, 10, 'each gender has ten distinct portraits');
  }
  const avatar = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==';
  const initial = { ...defaultData(), legacyEarnedBySession: { deleted: 123456 } };
  api.configure(initial, { remote: {}, configForms: { get() { return null; } } });
  assert.equal(api.normalizeAvatar(avatar), avatar);
  for (const rejected of ['https://example.com/avatar.png', 'javascript:alert(1)', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:text/html;base64,PHNjcmlwdD4=', avatar + ' '.repeat(240000)]) assert.equal(api.normalizeAvatar(rejected), '');
  assert.equal(api.avatarFileError({ type: 'image/jpeg', size: 8 * 1024 * 1024 }), '');
  assert.equal(api.avatarFileError({ type: 'image/webp', size: 8 * 1024 * 1024 + 1 }), 'avatarSizeError');
  assert.equal(api.avatarFileError({ type: 'image/gif', size: 100 }), 'avatarTypeError');
  assert.equal(api.avatarFileError({ type: 'image/png', size: 0 }), 'avatarReadError');
  assert.equal(api.avatarCrop(1000, 2000, 0).y, 0); assert.equal(api.avatarCrop(1000, 2000, 1).y, 1000);
  assert.equal(api.avatarCrop(2000, 1000, 1).x, 1000); assert.equal(api.avatarCrop(2000, 1000, -10).x, 0);
  api.changeCharacter('听月', 'female', avatar);
  assert.equal(JSON.parse(storage.get(CACHE_KEY)).character.avatar, avatar);
  assert.equal(api.totalEarned(api.data), 123456);
  const reloaded = engine({ storage, prepared: false }); await reloaded.api.hydrate();
  assert.equal(reloaded.api.data.character.avatar, avatar);
  reloaded.api.changeCharacter('听月', 'male'); assert.equal(reloaded.api.data.character.avatar, avatar);
  reloaded.api.changeCharacter('听月', 'male', '');
  const cleared = reloaded.api.data; assert.equal(cleared.character.avatar, '');
  assert.ok(cleared.character.updatedAt > 0);
  assert.equal(api.mergeData(api.data, cleared).character.avatar, '');
  assert.equal(api.mergeData(cleared, api.data).character.avatar, '');
  checks.genderPortraitPoolsAndAvatarCropPersistenceReset = 'pass';
}
{
  const avatar = 'data:image/webp;base64,UklGRg==';
  let stored = defaultData(), revision = 1;
  const remote = { settings: {
    describe: async () => ({ writable: true, namespaces: [{ ns: PROFILE_NS, revision, value: { stateJson: JSON.stringify(stored) } }] }),
    mutate: async (_ns, ops, expected) => { assert.equal(expected, revision); stored = JSON.parse(ops[0].value); return { revision: ++revision }; },
  } };
  const { api } = engine({ remote, prepared: false }); await api.hydrate();
  api.changeCharacter('长风', 'male', avatar); await api.persistNow();
  assert.equal(stored.character.avatar, avatar);
  api.changeCharacter('长风', 'male', ''); await api.persistNow();
  assert.equal(stored.character.avatar, '');
  checks.avatarProfileRoundTrip = 'pass';
}
{
  const avatar = 'data:image/webp;base64,UklGRg==';
  const initial = { ...defaultData(), character: { name: '原名', gender: 'male', avatar: '', updatedAt: 3 }, legacyEarnedBySession: { deleted: 999 } };
  const failed = engine({ data: initial, writeFails: true });
  assert.equal(await failed.api.saveCharacterDraft('新名', 'female', avatar), false);
  assert.equal(failed.api.data.character.name, '原名', 'failed save rolls back in-memory character');
  assert.equal(failed.api.data.character.avatar, ''); assert.equal(failed.api.totalEarned(failed.api.data), 999);
  let remoteSaved;
  const fallback = engine({ prepared: false, writeFails: true, remote: { settings: {
    describe: async () => ({ writable: true, namespaces: [{ ns: PROFILE_NS, revision: 1, value: { stateJson: JSON.stringify(initial) } }] }),
    mutate: async (_ns, ops) => { remoteSaved = JSON.parse(ops[0].value); return { revision: 2 }; },
  } } });
  await fallback.api.hydrate();
  assert.equal(await fallback.api.saveCharacterDraft('云游', 'female', avatar), true);
  assert.equal(remoteSaved.character.avatar, avatar, 'Host profile retains avatar when local storage is unavailable');
  checks.avatarSaveRollbackAndHostFallback = 'pass';
}
{
  const { api, storage } = engine();
  const image = 'data:image/webp;base64,UklGRg==';
  const other = 'data:image/png;base64,iVBORw0KGgo=';
  assert.equal(api.GALLERY_MAX, 12);
  assert.equal(JSON.stringify(api.normalizeGallery([image, 'javascript:alert(1)', 42, null, '', other])), JSON.stringify([image, other]), 'invalid gallery entries are dropped');
  assert.equal(api.normalizeGallery(Array.from({ length: 20 }, () => image)).length, api.GALLERY_MAX, 'the gallery is capped');
  assert.equal(api.normalizeGalleryItem('data:image/webp;base64,' + 'A'.repeat(5000000)), null, 'oversized inline entries are rejected');
  assert.ok(api.normalizeGalleryItem('data:image/webp;base64,' + 'A'.repeat(200000)), 'legacy inline images are still accepted');
  assert.equal(api.normalizeGallery('nope').length, 0);
  for (const count of [1, 2, 3, 4, 5, 6, 7, 9, 10, 12]) {
    const style = api.galleryLayout(count);
    const columns = Number(/repeat\((\d+)/.exec(style.gridTemplateColumns)[1]);
    const rows = Number(/repeat\((\d+)/.exec(style.gridTemplateRows)[1]);
    assert.equal(rows, Math.ceil(count / columns), 'rows are implied by the column tier');
    assert.ok(rows <= 3, 'gallery never needs more than three rows: ' + count);
  }
  api.changeCharacter('白鹿', 'female', '', [image, other]);
  assert.equal(JSON.stringify(api.data.character.gallery), JSON.stringify([image, other]));
  assert.equal(JSON.stringify(JSON.parse(storage.get(CACHE_KEY)).character.gallery), JSON.stringify([image, other]), 'the gallery is persisted with the character');
  const merged = api.mergeData({ version: 4, character: { name: '旧', gender: 'male', gallery: [], updatedAt: 1 } }, { version: 4, character: { name: '新', gender: 'female', gallery: [image], updatedAt: 9 } });
  assert.equal(JSON.stringify(merged.character.gallery), JSON.stringify([image]), 'the newer character carries its gallery through a merge');
  assert.equal(JSON.stringify(api.normalizeData({ version: 3, character: { name: '旧档', gender: 'male' } }).character.gallery), '[]', 'pre-gallery archives normalize to an empty list');
  const rollback = engine({ data: { ...defaultData(), character: { name: '原名', gender: 'male', avatar: '', gallery: [image], updatedAt: 3 } }, writeFails: true });
  assert.equal(await rollback.api.saveCharacterDraft('新名', 'female', '', [other]), false);
  assert.equal(JSON.stringify(rollback.api.data.character.gallery), JSON.stringify([image]), 'a failed save restores the previous gallery');
  assert.deepEqual(rollback.api.data.character.name, '原名');
  checks.realmTriggerAndGallery = 'pass';
}
{
  const { api } = engine();
  assert.equal(api.LIGHTBOX_MAX_ZOOM, 6); assert.equal(api.LIGHTBOX_STEP, 2);
  assert.equal(api.clampZoom(0.2), 1, 'zoom never drops below fit');
  assert.equal(api.clampZoom(1), 1);
  assert.equal(api.clampZoom(2.5), 2.5);
  assert.equal(api.clampZoom(99), 6, 'zoom is capped');
  assert.equal(api.clampZoom(Number.NaN), 1);
  assert.equal(api.clampZoom('3'), 3);
  assert.equal(api.nextZoom(1, 2), 2);
  assert.equal(api.nextZoom(2, 2), 4);
  assert.equal(api.nextZoom(4, 2), 6, 'stepping up stops at the cap');
  assert.equal(api.nextZoom(6, 2), 6);
  assert.equal(api.nextZoom(2, 0.5), 1);
  assert.equal(api.nextZoom(1, 0.5), 1, 'stepping down stops at fit');
  assert.equal(api.clampZoom(1.006), 1.01, 'zoom is rounded to two decimals');
  checks.lightboxZoom = 'pass';
}
{
  const { api } = engine();
  const id = api.galleryId();
  assert.match(id, /^[a-z0-9]+-[a-z0-9]+$/i, 'generated ids are IndexedDB safe');
  assert.notEqual(api.galleryId(), api.galleryId(), 'ids do not collide');
  const png = { type: 'image/png', size: 2048, name: 'shot.png' };
  assert.equal(api.galleryFileError(png), '', 'a normal photo is accepted');
  assert.equal(api.galleryFileError({ type: 'image/gif', size: 4096 }), '', 'gif passes through untouched');
  assert.equal(api.galleryFileError({ type: 'image/heic', size: 4096 }), 'galleryTypeError');
  assert.equal(api.galleryFileError({ type: 'image/png', size: api.GALLERY_FILE_MAX_BYTES + 1 }), 'gallerySizeError');
  assert.equal(api.galleryFileError({ type: 'image/png', size: 0 }), 'galleryReadError');
  assert.equal(api.GALLERY_FILE_MAX_BYTES, 24 * 1024 * 1024);
  assert.ok(api.GALLERY_TYPES.includes('image/png') && api.GALLERY_TYPES.includes('image/webp'));
  assert.equal(JSON.stringify(api.normalizeGallery([{ id, name: 'a.png' }, { id: 'bad id' }, 'x', 7])), JSON.stringify([{ id, name: 'a.png' }]), 'only id references survive normalization');
  assert.equal(api.normalizeGallery([{ id }])[0].name, '', 'a missing name degrades to an empty label');
  checks.galleryOriginalBytes = 'pass';
}
{
  const calls = [];
  const harness = engine();
  harness.api.configure(defaultData(), { layout: { selectPanel(id) { calls.push(id); } } });
  assert.equal(harness.api.panelVisibility.visible, false, 'the panel starts closed');
  harness.api.togglePanel();
  assert.deepEqual(calls, ['xiuxian-chronicle'], 'a closed widget opens the panel');
  harness.api.setPanelVisible(true);
  harness.api.togglePanel();
  assert.deepEqual(calls, ['xiuxian-chronicle', null], 'an open widget returns to the current Session through selectPanel(null)');
  assert.equal(harness.api.panelVisibility.visible, true, 'the toggle leaves the mount signal to the panel itself');
  const refused = engine(), refusedCalls = [];
  refused.api.configure(defaultData(), { layout: { selectPanel(id) { refusedCalls.push(id); if (id === null) throw new Error('unregistered panel'); } } });
  refused.api.setPanelVisible(true);
  refused.api.togglePanel();
  assert.deepEqual(refusedCalls, [null, 'xiuxian-chronicle'], 'a refused null keeps the panel reachable');
  const bare = engine();
  bare.api.configure(defaultData(), {});
  bare.api.togglePanel();
  assert.equal(bare.api.panelVisibility.visible, false, 'a missing layout must not flip the signal');
  checks.widgetToggleReturnsToSession = 'pass';
}
{
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/portraits/SOURCES.json'), 'utf8'));
  const { api } = engine(); const requireLocal = createRequire(path.join(root, 'package.json'));
  assert.equal(pkg.exports['./assets/*'], './lib/assets/*'); assert.equal(manifest.portraits.length, 20);
  assert.equal(new Set(manifest.portraits.map(item => item.sha256)).size, 20);
  for (const [index, item] of manifest.portraits.entries()) {
    const filename = path.basename(item.assetFile), bytes = fs.readFileSync(path.join(root, item.assetFile));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256);
    assert.ok(filename.endsWith('-' + createHash('sha1').update(bytes).digest('hex').slice(0, 12) + '.webp'));
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
    assert.equal(requireLocal.resolve(pkg.name + '/assets/portraits/' + filename), path.join(root, item.assetFile));
    assert.equal(api.PORTRAITS[index].src, item.assetURL); assert.equal(api.PORTRAITS[index].female, item.gender === 'female');
    assert.ok(['CC-BY-3.0', 'CC-BY-SA-3.0'].includes(item.license)); assert.ok(item.artist && item.sourceURL && item.attribution);
  }
  checks.portraitAssetsLicensesAndContentRevisions = 'pass';
}
console.log(JSON.stringify({ version: pkg.version, checks, verification: 'Logic, Client manifest, and package checks only; connected running UI remains unverified.' }, null, 2));
