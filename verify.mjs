import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { usageProjectionDefinition, USAGE_PROJECTION_KEY } from './usage-projection.js';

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
        normalizeDateKey, localDateKey, normalizeModel, normalizeUsageEntries, aggregateUsage, usageOverview, formatUsagePercent, queryDateKey,
        changeCharacter, unwrapRemote, findProfileNamespace,
        normalizeAvatar, avatarFileError, avatarCrop, saveCharacterDraft,
        selectPanel, togglePanel, setPanelVisible, panelVisibility, MainPage,
        normalizeGallery, normalizeGalleryItem, galleryLayout, GALLERY_MAX,
        clampZoom, nextZoom, LIGHTBOX_MAX_ZOOM, LIGHTBOX_STEP,
        galleryFileError, galleryId, GALLERY_FILE_MAX_BYTES, GALLERY_TYPES,
        configure(data, ctx, prepared = true) {
          gameData = normalizeData(data); pluginCtx = ctx; profileForm = ctx?.configForms?.get(PROFILE_ENTRY_ID) || null;
          ready = prepared; disposed = false; baselines.clear(); knownSessionIds.clear(); catalogStarted = false;
          pendingTokens = new Map(); attributionFloors.clear(); attributedSnapshots.clear(); profileWritable = false; profileNamespace = null; lastSaved = '';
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
  byId: Object.fromEntries(rows.map(row => [row.id, { blank: row.blank === true, ...row.meta, projectionValues: { ...(row.usage ? { tokenUsage: row.usage } : {}), ...(row.model ? { modelSelection: row.model } : {}), ...(row.attributedSummary ? { [USAGE_PROJECTION_KEY]: row.attributedSummary } : {}) } }])),
  projectionsBySession: Object.fromEntries(rows.map(row => [row.id, { state: row.state || 'ready', values: { ...(row.usage ? { tokenUsage: row.usage } : {}), ...(row.model ? { modelSelection: row.model } : {}), ...(row.attributed ? { [USAGE_PROJECTION_KEY]: row.attributed } : {}) } }])),
});
const defaultData = () => ({ version: 5, character: { name: '青竹', gender: 'male', avatar: '', updatedAt: 0 }, legacyEarnedBySession: {}, usageRangesBySession: {}, usageFloorBySession: {}, usageLedgerBySession: {}, earnedBySession: {} });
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
  const moduleRequire = name => { assert.equal(name, 'react'); return ReactMock; };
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

// 面板渲染检查用的最小 React：只够把 MainPage 的 h() 树摊平，不做真实挂载。
const ReactMock = {
  Fragment: Symbol.for('react.fragment'),
  createElement(type, props, ...children) {
    return { type, props: props || {}, children: children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false && child !== true) };
  },
  useState(value) { return [typeof value === 'function' ? value() : value, () => {}]; },
  useEffect() {},
  useRef(value) { return { current: value === undefined ? null : value }; },
  useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot(); },
  useReducer(_reducer, initial) { return [initial, () => {}]; },
};
function renderTree(node) {
  if (node === null || node === undefined || node === false || node === true) return null;
  if (Array.isArray(node)) return node.map(renderTree).filter(Boolean);
  if (typeof node !== 'object') return { text: String(node) };
  const { type, props = {}, children = [] } = node;
  if (type === ReactMock.Fragment) return children.map(renderTree).filter(Boolean);
  if (typeof type === 'function') return renderTree(type(props));
  const rendered = { type, className: props.className || '', props, children: [] };
  if (type !== 'style' && type !== 'script') rendered.children = children.map(renderTree).filter(Boolean);
  return rendered;
}
function textOf(node) {
  if (!node) return '';
  if (node.text !== undefined) return node.text;
  return (node.children || []).map(textOf).join(' ');
}
function findAll(node, predicate, found = []) {
  if (!node) return found;
  if (Array.isArray(node)) { for (const child of node) findAll(child, predicate, found); return found; }
  if (predicate(node)) found.push(node);
  for (const child of node.children || []) findAll(child, predicate, found);
  return found;
}
function hasClass(node, name) { return String(node && node.className || '').split(/\s+/).includes(name); }

const checks = {};
assert.equal(pkg.version, '0.7.0');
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
assert.ok(source.includes("className: 'xiu-realm-head'"));
assert.ok(source.includes("className: 'xiu-btn xiu-stats-trigger'") && source.includes("'aria-haspopup': 'dialog'"));
assert.ok(source.includes('[statsOpen, setStatsOpen] = React.useState(false)'));
assert.ok(source.includes('h(UsageStatistics, { open: statsOpen, onClose: () => setStatsOpen(false) })'));
assert.ok(!source.includes('h(UsageStatistics, null)') && !source.includes('xiu-stats-card'));
assert.ok(source.includes("className: 'xiu-modal xiu-stats-modal'") && source.includes('backdrop-filter:blur(28px)'));
assert.ok(source.includes('background:linear-gradient(145deg,color-mix(in srgb,var(--dsw-alias-brand-primary)'));
assert.ok(source.includes("translate('lifetimeUsage')") && source.includes("translate('periodUsage')"));
assert.ok(source.includes("period === 'all' ? translate('datedUsageTotal')"));
assert.ok(source.includes("period === 'all' ? translate('datedUsageHint')"));
assert.ok(css.includes('.xiu-btn.xiu-stats-trigger{min-height:44px}') && css.includes('.xiu-stats-modal .xiu-stats-close{width:44px;min-height:44px}'));
assert.ok(source.includes("id: 'xiu-token-stats-dialog'") && source.includes('if (!props.open) return null;'));
assert.ok(source.includes("event.key === 'Escape'") && source.includes('previous?.focus?.()'));
assert.ok(source.includes("translate('lifetimeUsage')") && source.includes("translate('periodUsage')"));
assert.ok(source.includes('formatUsagePercent(item.percentage)') && source.includes('item.tokens / total * 100'));
checks.statisticsBehindRealmEntry = 'pass';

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
  assert.equal(saved.version, 5);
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
  assert.equal(migrated.version, 5);
  assert.ok(!('rewards' in migrated) && !('dailyDrops' in migrated));
  const clean = api.normalizeData({ ...old, earnedBySession: {}, creditedUsageBySession: {} });
  assert.deepEqual(Object.keys(clean).sort(), ['character', 'earnedBySession', 'legacyEarnedBySession', 'usageFloorBySession', 'usageLedgerBySession', 'usageRangesBySession', 'version'].sort());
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
  assert.equal(foundation.threshold, 100000);
  assert.equal(api.progressText(12500), '12,500 / 100,000', 'the panel prints the lifetime total against the absolute gate, never the 90M span');
  assert.equal(api.percentFor(12500), 12.5, 'the bar measures the lifetime total against the gate');
  assert.ok(!source.includes('progressText(view.totalTokens, true)'), 'progressText takes no compact flag');
  assert.ok(!source.includes("translate('remaining')") && !source.includes("translate('nextRealm')"), 'the remaining-tokens and next-realm lines are gone from the panel');
  assert.ok(source.includes("translate('thisRealm')"), 'the panel keeps the concrete reading under the progress bar');
  assert.ok(!source.includes('/ 10) / 10}%`'), 'no bare percentage readouts are left in the UI');
  assert.ok(source.includes("className: 'xiu-top xiu-top-title'"), 'the masthead sits centred at the top of the header');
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
  // 按截图重排后的面板：标题回到顶部中间，境界与用量进卡片，进度条下保留具体读数。
  const { api } = engine({ data: { ...defaultData(), character: { name: '白鹿', gender: 'female', avatar: '', gallery: [], updatedAt: 5 }, legacyEarnedBySession: { seed: 226828713 } } });
  const tree = renderTree(api.MainPage());
  const main = findAll(tree, node => hasClass(node, 'xiu-panel'))[0];
  assert.ok(main, 'the panel renders');
  const shell = findAll(main, node => hasClass(node, 'xiu-shell'))[0];
  assert.ok(shell, 'the shell grid renders');
  const header = shell.children.find(child => hasClass(child, 'xiu-top'));
  const hero = shell.children.find(child => hasClass(child, 'xiu-hero'));
  const gallery = shell.children.find(child => hasClass(child, 'xiu-gallery-card'));
  assert.ok(header && hero && gallery, 'header, hero card and gallery render in order');
  assert.ok(hasClass(header, 'xiu-top-title'), 'the masthead is the centred top row');
  const headerText = textOf(header);
  assert.ok(headerText.includes('修仙历世') && headerText.includes('从此刻起，字句皆为修行。'), 'title and tagline sit at the very top');
  assert.ok(!headerText.includes('合体') && !headerText.includes('用量'), 'the realm strip left the header');
  const heroText = textOf(hero);
  assert.ok(heroText.includes('白鹿'), 'the character name stays in the hero card');
  assert.ok(heroText.includes('合体'), 'the realm name moved into the hero card');
  assert.equal(findAll(hero, node => hasClass(node, 'xiu-btn') && textOf(node).includes('用量')).length, 1, 'the usage button follows the realm name in the card');
  assert.ok(heroText.includes('本境 226,828,713 / 1,000,000,000 token'), 'the concrete reading stays under the progress bar with a 1-led gate');
  assert.ok(!heroText.includes('还差') && !heroText.includes('下一境'), 'the remaining-tokens and next-realm lines stay removed');
  assert.ok(!heroText.includes('900,000,000'), 'no 900M span is printed anywhere in the card');
  const progress = findAll(hero, node => hasClass(node, 'xiu-progress'))[0];
  assert.ok(progress, 'the progress bar renders inside the hero card');
  assert.equal(progress.props['aria-valuenow'], 23, 'the bar measures 226,828,713 against the 1,000,000,000 gate');
  assert.equal(hero.children.indexOf(progress), hero.children.length - 2, 'the reading row closes the hero card under the bar');
  assert.ok(findAll(hero, node => hasClass(node, 'xiu-avatar')).length === 1 && findAll(hero, node => node.type === 'img').length === 0, 'with no upload the avatar falls back to the placeholder, never a bundled face');
  checks.panelLayoutMatchesReference = 'pass';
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
  assert.equal(saved.version, 5);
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
  assert.equal(migrated.version, 5); assert.ok(!('rewards' in migrated));
  const reloaded = engine({ storage, prepared: false });
  reloaded.api.applySessionList(listOf([{ id: 'live', usage: usage(900000) }])); await reloaded.api.hydrate();
  assert.equal(reloaded.api.snapshot.totalTokens, 1077, 'reload keeps progress and excludes offline historical usage');
  reloaded.api.applySessionList(listOf([{ id: 'live', usage: usage(900100) }]));
  assert.equal(reloaded.api.snapshot.totalTokens, 1177);
  checks.localV3MigrationAndHydrationRace = 'pass';
}
{
  const { api, storage } = engine();
  // 头像只认用户自己上传的那张：没有内置贴图，也没有每次加载的随机选取。
  assert.ok(!/PORTRAITS|portraitPools|portraitIndexFor|require\.asset/.test(source), 'no bundled or random portrait code remains');
  assert.ok(source.includes('const source = normalizeAvatar(props.customAvatar);'), 'the avatar renders only the uploaded image');
  assert.ok(!source.includes("translate('gender')"), 'the gender picker is gone from the editor');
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
  checks.uploadOnlyAvatarCropPersistenceReset = 'pass';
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
  assert.ok(source.includes("window.addEventListener('pointermove', move, { passive: false })"), 'the badge drag is tracked on the window so the pointer may leave the badge');
  assert.ok(source.includes("window.addEventListener('pointercancel', end)"), 'an interrupted touch settles the badge instead of freezing the drag');
  assert.ok(/\.xiu-widget\{[^}]*touch-action:none/.test(source), 'touch-action:none keeps the badge drag from turning into a page scroll');
  assert.ok(!/onPointerMove: moveDrag/.test(source), 'the badge no longer depends on pointer move events landing on itself');
  assert.ok(/\.xiu-overlay\{position:fixed/.test(source), 'the badge is fixed to the viewport so a zero-sized overlay host cannot pin it');
  assert.ok(source.includes('frame = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }'), 'a zero-sized overlay host falls back to the viewport');
  checks.widgetToggleReturnsToSession = 'pass';
}
{
  assert.equal(pkg.exports['./assets/*'], undefined, 'the package no longer exports portrait artwork');
  assert.ok(!(pkg.files || []).includes('lib/assets'), 'portrait files are not shipped');
  assert.ok(!source.includes('require.asset('), 'the Client never resolves bundled artwork');
  checks.noBundledPortraits = 'pass';
}
{
  const harness = engine();
  const pendingModel = harness.api.normalizeModel({ lastUsed: null, next: { provider: 'google', model: 'not-yet-used' } });
  assert.equal(pendingModel.provider, 'unknown'); assert.equal(pendingModel.model, 'unknown', 'the next model selection is not usage evidence');
  const dayOne = harness.api.localDateKey(Date.parse('2026-12-11T12:00:00+08:00'));
  const dayTwo = harness.api.localDateKey(Date.parse('2026-12-12T12:00:00+08:00'));
  const firstModel = { lastUsed: { provider: 'openai', model: 'gpt-5' } };
  const secondModel = { lastUsed: { provider: 'google', model: 'gemini-3-pro' } };
  harness.api.applySessionList(listOf([{ id: 'tracked', usage: usage(100), model: firstModel }], 'loading'));
  harness.api.applySessionList(listOf([{ id: 'tracked', usage: usage(150), model: firstModel }]));
  harness.setNow('2026-12-12T12:00:00+08:00');
  harness.api.applySessionList(listOf([{ id: 'tracked', usage: usage(225), model: secondModel }]));
  harness.api.applySessionList(listOf([{ id: 'tracked', usage: usage(225), model: firstModel }]));
  await harness.api.flush();
  const saved = harness.api.data;
  assert.equal(saved.earnedBySession.tracked, 125, 'model/date ledger keeps the same cultivation total');
  assert.equal(saved.usageLedgerBySession.tracked.length, 2, 'each newly observed range becomes one ledger entry');
  assert.equal(saved.usageLedgerBySession.tracked[0].observedAt, Date.parse('2026-12-11T12:00:00+08:00'));
  assert.equal(saved.usageLedgerBySession.tracked[1].observedAt, Date.parse('2026-12-12T12:00:00+08:00'));
  const dayOneStats = harness.api.aggregateUsage(saved, 'day', dayOne);
  const dayTwoStats = harness.api.aggregateUsage(saved, 'day', dayTwo);
  assert.equal(dayOneStats.total, 50); assert.equal(dayOneStats.models[0].provider, 'openai'); assert.equal(dayOneStats.models[0].model, 'gpt-5');
  assert.equal(dayTwoStats.total, 75); assert.equal(dayTwoStats.models[0].provider, 'google'); assert.equal(dayTwoStats.models[0].model, 'gemini-3-pro');
  const monthStats = harness.api.aggregateUsage(saved, 'month', dayOne);
  assert.equal(monthStats.total, 125); assert.equal(monthStats.days.map(item => item.tokens).sort((a, b) => a - b).join(','), '50,75');
  const yearStats = harness.api.aggregateUsage(saved, 'year', dayOne);
  assert.equal(yearStats.total, 125); assert.equal(yearStats.models.length, 2);
  const merged = harness.api.mergeData(saved, saved);
  assert.equal(harness.api.aggregateUsage(merged, 'month', dayOne).total, 125, 'merging the same ledger twice remains idempotent');
  checks.modelDailyMonthlyYearlyUsage = 'pass';
}


{
  const { api } = engine();
  assert.equal(api.normalizeDateKey('2024-02-29'), '2024-02-29');
  for (const date of ['2025-02-29', '2026-04-31', '2026-13-01', '2026-00-01', '0000-01-01', '2026-01-00', '2026-1-01']) assert.equal(api.normalizeDateKey(date), '');
  const entry = (from, to, date, provider, model, observedAt = 0) => ({ from, to, date, provider, model, observedAt });
  const entries = [entry(0, 10, '2025-12-31', 'one', 'same'), entry(10, 30, '2026-01-01', 'one', 'same'), entry(30, 60, '2026-12-31', 'two', 'same'), entry(60, 100, '2027-01-01', 'one', 'same')];
  const data = api.normalizeData({ ...defaultData(), usageRangesBySession: { scoped: [[0, 100]] }, usageLedgerBySession: { scoped: entries } });
  assert.equal(api.aggregateUsage(data, 'day', '2026-12-30').total, 0);
  assert.equal(api.aggregateUsage(data, 'month', '2026-12-01').total, 30);
  assert.equal(api.aggregateUsage(data, 'year', '2026-07-02').total, 50);
  assert.equal(api.aggregateUsage(data, 'all', '2026-07-02').total, 100);
  assert.equal(api.aggregateUsage(data, 'year', '2026-07-02').models.length, 2, 'identical model names from different providers remain distinguishable');
  const save = usageLedgerBySession => ({ ...defaultData(), usageRangesBySession: { scoped: [[0, 300]] }, usageLedgerBySession: { scoped: usageLedgerBySession } });
  const a = save([entry(0, 300, '2026-12-11', 'z', 'late')]);
  const b = save([entry(100, 200, '2026-12-11', 'a', 'earlier')]);
  const c = save([entry(50, 250, '2026-12-11', 'm', 'middle')]);
  const ledger = data => JSON.stringify(data.usageLedgerBySession);
  const ab = api.mergeData(a, b);
  assert.equal(ledger(ab), ledger(api.mergeData(b, a)), 'ledger merge is commutative');
  assert.equal(ledger(api.mergeData(ab, c)), ledger(api.mergeData(a, api.mergeData(b, c))), 'overlapping attribution stays associative after splitting intervals');
  assert.equal(api.aggregateUsage(api.mergeData(ab, c), 'all', '2026-12-11').total, 300, 'overlapping ranges count only once');
  const unknownSave = save([entry(0, 60, '2026-12-11', 'unknown', 'unknown', 100)]);
  const knownSave = save([entry(0, 60, '2026-12-12', 'openai', 'gpt-5', 200)]);
  const corrected = api.mergeData(unknownSave, knownSave);
  assert.equal(corrected.usageLedgerBySession.scoped.length, 1);
  assert.equal(corrected.usageLedgerBySession.scoped[0].model, 'gpt-5', 'known route evidence replaces unknown attribution');
  assert.equal(api.aggregateUsage(corrected, 'day', '2026-12-11').total, 0);
  assert.equal(api.aggregateUsage(corrected, 'day', '2026-12-12').total, 60);
  assert.equal(ledger(corrected), ledger(api.mergeData(knownSave, unknownSave)), 'known attribution correction is commutative');
  const dateConflict = api.normalizeUsageEntries([
    entry(0, 30, '2026-12-11', 'openai', 'gpt-5', 200),
    entry(0, 30, '2026-12-12', 'openai', 'gpt-5', 300),
  ]);
  assert.equal(dateConflict.length, 1);
  assert.equal(dateConflict[0].date, '2026-12-11', 'the earliest known observation wins when concurrent snapshots disagree on date');
  checks.unknownToKnownAndCrossDayCorrection = 'pass';
  checks.calendarBoundariesAndAssociativeLedger = 'pass';
}
{
  const storage = new Map();
  const pending = engine({ storage, prepared: false });
  pending.api.observeUsage('hydrating', usage(100));
  pending.api.observeUsage('hydrating', usage(125), { lastUsed: { provider: 'a', model: 'old' }, next: { provider: 'b', model: 'pending' } });
  pending.setNow('2026-12-12T12:00:00+08:00');
  pending.api.observeUsage('hydrating', usage(175), { lastUsed: { provider: 'b', model: 'new' } });
  await pending.api.hydrate();
  const ledger = pending.api.data.usageLedgerBySession.hydrating;
  assert.equal(ledger.length, 2, 'hydration buffers preserve separate dates and routes');
  assert.equal(ledger[0].model, 'old', 'unused pending model choices receive no usage');
  assert.equal(ledger[1].model, 'new');
  assert.equal(pending.api.aggregateUsage(pending.api.data, 'all', '2026-12-12').total, 75);
  const reloaded = engine({ storage, prepared: false });
  await reloaded.api.hydrate();
  assert.equal(JSON.stringify(reloaded.api.data.usageLedgerBySession), JSON.stringify(pending.api.data.usageLedgerBySession), 'new statistics survive reload');
  const v4 = { version: 4, character: { name: '留存', gender: 'female' }, legacyEarnedBySession: { deleted: 700 }, usageRangesBySession: { active: [[100, 300]] } };
  const migrated = reloaded.api.normalizeData(v4);
  assert.equal(reloaded.api.totalEarned(migrated), 900);
  assert.equal(reloaded.api.aggregateUsage(migrated, 'all', '2026-12-12').total, 0, 'v4 cultivation remains while dated usage starts empty');
  checks.statisticsHydrationReloadAndV4Migration = 'pass';
}
{
  const { api } = engine();
  const data = api.normalizeData({
    ...defaultData(),
    legacyEarnedBySession: { old: 400 },
    usageRangesBySession: { current: [[0, 600]] },
    usageLedgerBySession: { current: [{ from: 0, to: 600, date: '2026-12-12', provider: 'openai', model: 'gpt-5', observedAt: 200 }] },
  });
  const overview = api.usageOverview(data);
  assert.equal(overview.total, 1000);
  assert.equal(overview.recorded, 600);
  assert.equal(api.aggregateUsage(data, 'all', '2026-12-12').total, 600, 'dated ledger amount remains distinct from the preserved legacy total');
  assert.equal(overview.models.find(item => item.model === 'gpt-5').percentage, 60);
  assert.equal(overview.models.find(item => item.legacy).percentage, 40);
  assert.equal(api.formatUsagePercent(60), '60.0%');
  assert.equal(api.formatUsagePercent(.05), '<0.1%');
  assert.equal(api.queryDateKey('2026', 'year'), '2026-01-01');
  assert.equal(api.queryDateKey('2026-12', 'month'), '2026-12-01');
  assert.equal(api.queryDateKey('2026-02-30', 'day'), '');
  checks.allTimeTotalAndModelShares = 'pass';
}

{
  // 宿主投影：模型归属与用量在同一次发布里落下，客户端只做区间去重。
  const projection = usageProjectionDefinition;
  const t0 = Date.parse('2026-12-12T09:00:00+08:00');
  const day2 = t0 + 86400000;
  const stamp = (type, data, seq, time = t0) => ({ type, data, seq, time });
  const assistant = (turn, step, provider, model, tokens, seq, time = t0) => stamp('assistant/message', {
    turn, step,
    message: { role: 'assistant', source: { kind: 'model', provider, model }, content: [] },
    stream: [],
    usage: { inputTokens: tokens[0], outputTokens: tokens[1] },
  }, seq, time);
  const events = [
    stamp('step/start', { turn: 1, step: 1 }, 1),
    stamp('request/header', { header: { config: { provider: 'openai', model: 'gpt-5' } }, reason: 'initial' }, 2),
    assistant(1, 1, 'openai', 'gpt-5', [100, 20], 3),
    // 同一请求的纠正上报：整段替换，不重复累加
    assistant(1, 1, 'openai', 'gpt-5', [130, 25], 4, t0 + 1000),
    // 重试开启新计费段；请求头保留旧路由，但结算消息自带真实模型
    stamp('llm/retry-started', { turn: 1, step: 1 }, 5, t0 + 2000),
    assistant(1, 1, 'google', 'gemini-3-pro', [40, 10], 6, t0 + 3000),
    stamp('step/start', { turn: 1, step: 2 }, 7, t0 + 4000),
    stamp('request/header', { header: { config: { provider: 'google', model: 'gemini-3-pro' } }, reason: 'route-change' }, 8, t0 + 4000),
    assistant(1, 2, 'google', 'gemini-3-pro', [45, 5], 9, t0 + 5000),
    stamp('step/start', { turn: 2, step: 1 }, 10, day2),
    stamp('request/header', { header: { config: { provider: 'openai', model: 'gpt-5' } }, reason: 'route-change' }, 11, day2),
    assistant(2, 1, 'openai', 'gpt-5', [60, 15], 12, day2),
  ];
  let state = projection.init({}, 0);
  for (const event of events) state = projection.apply(state, event);
  const view = projection.wire.view(state);
  assert.equal(projection.wire.viewSchema.parse(view), view, 'the wire view passes its own schema');
  assert.equal(JSON.stringify(projection.stateSchema.parse(JSON.parse(JSON.stringify(state)))), JSON.stringify(JSON.parse(JSON.stringify(state))), 'persisted state replays through the state schema');
  // 与内置 tokenUsage 投影同一份事件必须给出同一总量，否则客户端基线会在两个来源间来回跳。
  const tokenMeterPath = path.join(dshRoot, 'node_modules/@deepseek-ai/dsh-token-meter/lib/types/usage-projection.js');
  const { tokenUsageProjectionDefinition } = await import(pathToFileURL(tokenMeterPath).href);
  let meterState = tokenUsageProjectionDefinition.init();
  for (const event of events) meterState = tokenUsageProjectionDefinition.apply(meterState, event);
  const meterBuckets = tokenUsageProjectionDefinition.wire.view(meterState);
  const meterTotal = meterBuckets.uncachedInputTokens + meterBuckets.outputTokens + meterBuckets.cacheReadTokens + meterBuckets.cacheWriteTokens;
  assert.equal(view.total, meterTotal, 'the attributed total matches the built-in tokenUsage total for the same log');
  const idle = projection.apply(state, stamp('turn/end', { turn: 2, reason: { kind: 'completed' } }, 13, day2));
  assert.equal(idle, state, 'unrelated events keep the same state reference so nothing downstream republishes');
  assert.equal(view.total, 330, 'the authoritative total equals the settled four-bucket usage sum');
  assert.deepEqual(view.segments.map(item => [item.from, item.to, item.provider, item.model]), [
    [0, 155, 'openai', 'gpt-5'],
    [155, 205, 'google', 'gemini-3-pro'],
    [205, 255, 'google', 'gemini-3-pro'],
    [255, 330, 'openai', 'gpt-5'],
  ], 'a correction replaces its own request range, a retry appends, and each segment carries its own route');

  const client = engine();
  client.setNow('2026-12-12T09:00:00+08:00');
  client.api.applySessionList(listOf([]));
  client.api.applySessionList(listOf([{ id: 'attributed', attributed: view }]));
  await client.api.flush();
  const saved = client.api.data;
  assert.equal(saved.earnedBySession.attributed, 330, 'the cultivated total follows the projection total once');
  assert.equal(saved.usageLedgerBySession.attributed.length, 4, 'every request segment lands with its own model and date');
  assert.equal(saved.usageLedgerBySession.attributed[0].provider, 'openai');
  assert.equal(saved.usageLedgerBySession.attributed[1].model, 'gemini-3-pro');
  assert.equal(saved.usageLedgerBySession.attributed[3].date, '2026-12-13', 'the second day keeps its own date key');
  const dayOne = client.api.aggregateUsage(saved, 'day', '2026-12-12');
  const dayTwo = client.api.aggregateUsage(saved, 'day', '2026-12-13');
  assert.equal(dayOne.total, 255);
  assert.equal(dayTwo.total, 75);
  assert.equal(dayOne.models.find(item => item.model === 'gemini-3-pro').tokens, 100);
  // 同一份快照重复投递（新对象）不得二次记账
  client.api.applySessionList(listOf([{ id: 'attributed', attributed: JSON.parse(JSON.stringify(view)) }]));
  await client.api.flush();
  assert.equal(client.api.data.earnedBySession.attributed, 330, 'a re-delivered snapshot stays idempotent');
  assert.equal(client.api.data.usageLedgerBySession.attributed.length, 4, 'a re-delivered snapshot adds no ledger row');
  checks.hostProjectionRequestAttribution = 'pass';
}
{
  // 存量会话不回填：已存在的累计位置只接受其后的新增归属。
  const projection = usageProjectionDefinition;
  const t0 = Date.parse('2026-12-12T09:00:00+08:00');
  const stamp = (type, data, seq, time = t0) => ({ type, data, seq, time });
  const assistant = (turn, step, provider, model, tokens, seq, time = t0) => stamp('assistant/message', {
    turn, step,
    message: { role: 'assistant', source: { kind: 'model', provider, model }, content: [] },
    stream: [],
    usage: { inputTokens: tokens[0], outputTokens: tokens[1] },
  }, seq, time);
  let state = projection.init({}, 0);
  for (const event of [
    stamp('step/start', { turn: 1, step: 1 }, 1),
    stamp('request/header', { header: { config: { provider: 'openai', model: 'gpt-5' } }, reason: 'initial' }, 2),
    assistant(1, 1, 'openai', 'gpt-5', [900, 100], 3),
    stamp('step/start', { turn: 2, step: 1 }, 4),
    assistant(2, 1, 'google', 'gemini-3-pro', [150, 50], 5),
  ]) state = projection.apply(state, event);
  const view = projection.wire.view(state);
  assert.equal(view.total, 1200);
  const cold = engine();
  cold.setNow('2026-12-12T09:00:00+08:00');
  // 首轮列表（尚未进入 ready 目录）里的存量会话只建立基线
  cold.api.applySessionList(listOf([{ id: 'cold', usage: usage(1000), model: { lastUsed: { provider: 'openai', model: 'gpt-4o' } } }]));
  cold.api.applySessionList(listOf([{ id: 'cold', usage: usage(1000), model: { lastUsed: { provider: 'openai', model: 'gpt-4o' } }, attributed: view }]));
  await cold.api.flush();
  const saved = cold.api.data;
  assert.equal(saved.earnedBySession.cold, 200, 'only usage above the recorded baseline is credited');
  assert.equal(saved.usageLedgerBySession.cold.length, 1, 'the historical segment receives no fabricated date or model');
  assert.equal(saved.usageLedgerBySession.cold[0].provider, 'google');
  assert.equal(saved.usageLedgerBySession.cold[0].from, 1000);
  assert.equal(saved.usageLedgerBySession.cold[0].to, 1200);
  checks.attributionNoBackfill = 'pass';
}
console.log(JSON.stringify({ version: pkg.version, checks, verification: 'Logic, Client manifest, and package checks only; connected running UI remains unverified.' }, null, 2));
