window.__ModuleLoader__.load({
  id: '@local/dsh-cultivation-chronicle',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const ENTRY_ID = 'xiuxian-chronicle';
    const PROFILE_ENTRY_ID = `include:${ENTRY_ID}`;
    const PANEL_ID = ENTRY_ID;
    const LOCALE_NS = 'cultivationChronicle';
    const CACHE_KEY = 'dsh.cultivation-chronicle.local-cache.v3';
    const LEGACY_CACHE_KEY = 'dsh.cultivation-chronicle.local-cache.v2';
    const REALMS = ['炼气', '筑基', '金丹', '元婴', '化神', '合体', '大乘', '渡劫', '飞升'];
    const GATES = [10000, 100000, 1000000, 10000000, 100000000, 1000000000, 10000000000, 100000000000];
    const STYLE = `
      .xiu-panel,.xiu-panel *,.xiu-modal-backdrop,.xiu-modal-backdrop *{box-sizing:border-box}.xiu-panel{min-width:0;min-height:0;height:100%;overflow:auto;overscroll-behavior:contain;padding:clamp(14px,3vw,28px);padding-bottom:max(20px,env(safe-area-inset-bottom,0px));color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);font:inherit}
      .xiu-shell{width:100%;max-width:820px;margin:auto;display:grid;gap:16px;grid-template-rows:auto auto minmax(132px,1fr);min-height:100%}.xiu-row,.xiu-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
      .xiu-title{font-size:22px;font-weight:750;letter-spacing:.08em}.xiu-sub,.xiu-muted{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65}.xiu-sub{margin-top:5px}
      .xiu-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:18px;padding:20px}
      .xiu-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1))}
      .xiu-person{display:flex;align-items:center;gap:16px;margin-bottom:20px}.xiu-avatar{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);padding:4px;cursor:pointer;line-height:0;border-radius:50%;flex:none}
      .xiu-name{font-size:20px;font-weight:750;letter-spacing:.06em;overflow-wrap:anywhere}.xiu-person-info{min-width:0;flex:1}
      .xiu-btn{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:8px 12px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);font:inherit;font-size:12px;cursor:pointer}
      .xiu-btn.primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);border-color:transparent}.xiu-btn:disabled{opacity:.55;cursor:wait}
      .xiu-btn:focus-visible,.xiu-avatar:focus-visible,.xiu-realm-trigger:focus-visible,.xiu-widget:focus-visible,.xiu-choice:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:3px}
      .xiu-realm-trigger{display:flex;align-items:center;gap:9px;cursor:pointer;width:fit-content;border:0;background:transparent;color:inherit;font:inherit;border-radius:8px;padding:3px 0;text-align:left}
      .xiu-realm-name{font-size:25px;font-weight:800;letter-spacing:.1em;border-bottom:1px dashed transparent;transition:border-color .15s}.xiu-realm-trigger:hover .xiu-realm-name,.xiu-realm-trigger[aria-expanded=true] .xiu-realm-name{border-bottom-color:var(--dsw-alias-border-l1)}
      .xiu-realm-list{list-style:none;padding:12px 0 0;margin:10px 0 14px;border-top:1px solid var(--dsw-alias-border-l1);display:grid;gap:5px}.xiu-realm-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 10px;border-radius:9px;font-size:12px}.xiu-realm-row.current{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary)}.xiu-realm-row.future{color:var(--dsw-alias-label-secondary)}
      .xiu-progress{height:6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;margin:14px 0 10px}.xiu-progress>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .3s ease}.xiu-num{font-variant-numeric:tabular-nums}.xiu-progress-label{font-size:13px;font-weight:600}
      .xiu-section-title{font-size:15px;font-weight:700;margin:0}
      .xiu-gallery-card{display:flex;flex-direction:column;gap:10px;min-height:0;padding:14px}
      .xiu-gallery-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
      .xiu-gallery-grid{flex:1;min-height:0;display:grid;gap:6px}
      .xiu-gallery-cell{position:relative;margin:0;min-width:0;min-height:0;border-radius:12px;overflow:hidden;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
      .xiu-gallery-cell img{display:block;width:100%;height:100%;object-fit:cover}
      .xiu-gallery-empty{flex:1;min-height:0;display:grid;place-items:center;border:1px dashed var(--dsw-alias-border-l1);border-radius:12px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1.7;cursor:pointer;padding:16px;text-align:center}
      .xiu-gallery-empty:hover{background:var(--dsw-alias-bg-layer-2);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
      .xiu-gallery-picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(56px,1fr));gap:6px;margin:8px 0 14px}
      .xiu-gallery-picks figure{position:relative;margin:0;aspect-ratio:1;min-width:0;border-radius:10px;overflow:hidden;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}
      .xiu-gallery-picks img{display:block;width:100%;height:100%;object-fit:cover}
      .xiu-gallery-remove{position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-overlay);background:color-mix(in srgb,var(--dsw-alias-bg-overlay) 88%,transparent);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}
      .xiu-gallery-skeleton{display:block;width:100%;height:100%;background:var(--dsw-alias-bg-layer-2)}
      .xiu-gallery-open{display:block;width:100%;height:100%;padding:0;border:0;background:transparent;cursor:zoom-in;line-height:0}
      .xiu-gallery-open:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-3px}
      .xiu-lightbox{position:fixed;inset:0;z-index:1200;display:grid;grid-template-rows:auto minmax(0,1fr);gap:8px;background:var(--dsw-alias-bg-base);background:color-mix(in srgb,var(--dsw-alias-bg-base) 94%,transparent);overscroll-behavior:contain;padding:max(10px,env(safe-area-inset-top,0px)) max(10px,env(safe-area-inset-right,0px)) max(10px,env(safe-area-inset-bottom,0px)) max(10px,env(safe-area-inset-left,0px))}
      .xiu-lightbox-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
      .xiu-lightbox-tools{display:flex;align-items:center;gap:6px;flex:none}
      .xiu-lightbox-count{font-size:12px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary)}
      .xiu-lightbox-stage{position:relative;display:grid;place-items:center;min-height:0;overflow:hidden;touch-action:none;overscroll-behavior:contain;cursor:grab;border-radius:14px}
      .xiu-lightbox-stage.dragging{cursor:grabbing}
      .xiu-lightbox-image{display:block;max-width:100%;max-height:100%;border-radius:12px;user-select:none;-webkit-user-drag:none;transform-origin:center center;will-change:transform}
      .xiu-lightbox-nav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-overlay);background:color-mix(in srgb,var(--dsw-alias-bg-overlay) 82%,transparent);color:var(--dsw-alias-label-primary);font:inherit;font-size:16px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}
      .xiu-lightbox-nav.prev{left:6px}.xiu-lightbox-nav.next{right:6px}
      .xiu-lightbox-nav:disabled{opacity:.35;cursor:default}

      .xiu-modal-backdrop{position:fixed;inset:0;z-index:1100;background:var(--dsw-alias-bg-base);background:color-mix(in srgb,var(--dsw-alias-bg-base) 70%,transparent);display:grid;place-items:center;overflow:auto;overscroll-behavior:contain;padding:16px;padding:max(12px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))}.xiu-modal{width:min(380px,100%);min-width:0;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);border-radius:20px;padding:22px}.xiu-input{width:100%;min-width:0;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:11px 12px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:16px;margin:6px 0 14px}.xiu-choices{display:flex;gap:8px;margin:8px 0 20px}.xiu-choice{flex:1;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:9px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}.xiu-choice[aria-pressed=true]{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}
      .xiu-file{width:100%;min-width:0}.xiu-overlay{-webkit-app-region:no-drag}.xiu-progress-label,.xiu-sub,.xiu-realm-row span{overflow-wrap:anywhere}
      @media(prefers-reduced-motion:reduce){.xiu-progress>i,.xiu-realm-name{transition:none}}
      @media(pointer:coarse){.xiu-btn,.xiu-choice,.xiu-widget,.xiu-file::file-selector-button{min-height:44px}.xiu-realm-trigger{min-height:44px}.xiu-crop input{min-height:36px}}
      @media(max-width:380px){.xiu-person{flex-wrap:wrap}.xiu-person-info{min-width:100px}.xiu-card{padding:12px}.xiu-panel{padding:12px}.xiu-title{font-size:20px}}
      @media(max-height:540px){.xiu-modal-backdrop{place-items:start center}.xiu-avatar-preview{padding:8px 0}.xiu-avatar-preview .xiu-avatar-image,.xiu-avatar-preview svg{width:80px;height:80px}}
      .xiu-overlay{position:absolute;z-index:80;top:max(var(--dsh-frame-overlay-top,12px),env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));pointer-events:none;max-width:min(148px,calc(100% - 24px))}.xiu-widget{box-sizing:border-box;pointer-events:auto;display:flex;align-items:center;gap:7px;padding:5px 9px 5px 5px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer;text-align:left;touch-action:none;user-select:none;max-width:100%;min-height:36px}.xiu-widget-text{min-width:0;display:grid;gap:1px}.xiu-widget-text strong{font-size:11px;line-height:1.2;font-weight:650}.xiu-widget-text small{font-size:9px;line-height:1.2;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);white-space:nowrap}.xiu-widget.returning .xiu-widget-text strong::after{content:' ↩';color:var(--dsw-alias-brand-primary);font-weight:700}
      .xiu-avatar-image{display:block;object-fit:cover;flex-shrink:0;border-radius:50%;background:var(--dsw-alias-bg-layer-2)}.xiu-avatar-preview{display:grid;justify-items:center;gap:12px;padding:20px 0 12px}.xiu-avatar-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:8px}.xiu-file{max-width:100%;font:inherit;font-size:12px}.xiu-file::file-selector-button{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:9px 12px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);font:inherit;cursor:pointer;margin-right:10px}.xiu-crop{display:grid;gap:6px;margin:12px 0}.xiu-crop input{width:100%;accent-color:var(--dsw-alias-brand-primary)}.xiu-avatar-status{min-height:20px;margin:8px 0 12px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}.xiu-avatar-status.error{color:var(--dsw-alias-state-error-primary)}
      @media(max-width:520px){.xiu-card{padding:16px}.xiu-person{gap:12px}.xiu-top{gap:8px}.xiu-realm-name{font-size:23px}.xiu-person .xiu-btn{margin-left:auto}.xiu-realm-row{padding:8px 4px}.xiu-realm-row span:last-child{text-align:right}.xiu-modal{padding:18px}}
    `;
    const ZH = {
      panel: '修仙历世', title: '修仙历世', tagline: '从此刻起，字句皆为修行。', progress: '当前境界进度', currentRealm: '当前境界', completedRealm: '已历',
      realmEntry: '升级累计需要', tokenUnit: 'token', noNext: '已至飞升', nextRealm: '下一境', editCharacter: '设定人物', gender: '性别',
      male: '男修', female: '女修', name: '道号', namePlaceholder: '给修士起一个道号', save: '保存', cancel: '取消',
      close: '关闭', openPanel: '打开修仙历世', backToSession: '返回当前会话', saving: '正在同步存档', appearanceNote: '默认头像按性别随机显示，也可上传自己的图片。保存后生效。', uploadAvatar: '上传头像',
      resetAvatar: '恢复随机头像', avatarHint: 'PNG、JPG、WebP，最大 8 MB；图片在本机裁剪压缩。', avatarCrop: '调整取景位置', avatarProcessing: '正在处理头像…', avatarReady: '自定义头像已就绪，保存后应用。', avatarTypeError: '请选择 PNG、JPG 或 WebP 图片。',
      avatarSizeError: '图片超过 8 MB，请换一张较小的图片。', avatarReadError: '图片读取失败，请换一张图片。', avatarDimensionsError: '图片像素过大，请使用不超过 4000 万像素的图片。', avatarSaveError: '存档未保存：本机空间或存储权限不足。头像草稿已保留，请重试保存。',
      gallery: '修行图录', galleryHint: '原图直传，不压缩不缩放，最多 12 张；图片存在本机，长按或点击查看大图。', galleryEmpty: '还没有图片，点这里添加。', galleryClear: '清空图录', galleryRemove: '删除这张图片', galleryLimit: '图录最多 12 张图片。', galleryProcessing: '正在读取图片…', galleryTypeError: '请选择 PNG、JPG、WebP、GIF、BMP 或 AVIF 图片。', gallerySizeError: '单张图片不能超过 24 MB。', galleryReadError: '图片读取失败，请换一张。', galleryStoreError: '本机存储写入失败，图片未能保存。', realmDetails: '查看境界详情', viewImage: '查看大图', zoomIn: '放大', zoomOut: '缩小', zoomReset: '复位缩放', prevImage: '上一张', nextImage: '下一张', viewerHint: '滚轮或双指缩放，拖动可平移，左右滑动切换图片。', toNext: '距', thisRealm: '本境', remaining: '还差',
    };
    const EN = {
      panel: 'Cultivation chronicle', title: 'Cultivation chronicle', tagline: 'Every new word begins another step.', progress: 'Current realm progress', currentRealm: 'Current realm', completedRealm: 'Passed',
      realmEntry: 'Cumulative cultivation required', tokenUnit: 'tokens', noNext: 'Ascension reached', nextRealm: 'Next realm', editCharacter: 'Edit character', gender: 'Gender',
      male: 'Male', female: 'Female', name: 'Name', namePlaceholder: 'Name your cultivator', save: 'Save', cancel: 'Cancel',
      close: 'Close', openPanel: 'Open cultivation chronicle', backToSession: 'Back to current chat', saving: 'Syncing your save', appearanceNote: 'Default portraits are random within your selected gender. Upload your own image and save to apply it.', uploadAvatar: 'Upload avatar',
      resetAvatar: 'Restore random avatar', avatarHint: 'PNG, JPG or WebP, up to 8 MB. Cropping and compression happen locally.', avatarCrop: 'Adjust crop position', avatarProcessing: 'Processing avatar…', avatarReady: 'Your custom avatar is ready. Save to apply it.', avatarTypeError: 'Choose a PNG, JPG or WebP image.',
      avatarSizeError: 'The image exceeds 8 MB. Choose a smaller image.', avatarReadError: 'The image could not be read. Choose another image.', avatarDimensionsError: 'Use an image with no more than 40 million pixels.', avatarSaveError: 'Save failed: local storage is full or unavailable. Your draft is kept; retry saving.',
      gallery: 'Gallery', galleryHint: 'Uploaded untouched: no compression, no downscaling, up to 12 images. Files stay on this device; tap a tile for the full-size viewer.', galleryEmpty: 'No images yet. Tap here to add one.', galleryClear: 'Clear gallery', galleryRemove: 'Remove this image', galleryLimit: 'The gallery holds at most 12 images.', galleryProcessing: 'Reading images…', galleryTypeError: 'Choose a PNG, JPG, WebP, GIF, BMP or AVIF image.', gallerySizeError: 'A single image cannot exceed 24 MB.', galleryReadError: 'That image could not be read. Choose another.', galleryStoreError: 'Local storage rejected the image; it was not saved.', realmDetails: 'View realm details', viewImage: 'View full size', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Reset zoom', prevImage: 'Previous image', nextImage: 'Next image', viewerHint: 'Pinch or scroll to zoom, drag to pan, swipe left or right to switch images.', toNext: 'next', thisRealm: 'This realm', remaining: 'Remaining',
    };
    let pluginCtx;
    let translate = key => ZH[key] || key;
    const subscribers = new Set();
    const baselines = new Map();
    const knownSessionIds = new Set();
    let catalogStarted = false;
    let gameData = makeDefaultData();
    let ready = false;
    let disposed = false;
    let profileNamespace = null;
    let profileForm = null;
    let profileWritable = false;
    let profileError = '';
    let cacheError = '';
    let pendingTokens = new Map();
    let pendingCharacter = null;
    let creditQueue = Promise.resolve();
    let saveQueue = Promise.resolve();
    let saveTimer = null;
    let lastSaved = '';
    let snapshot = makeSnapshot();

    function safeInt(value) { return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.min(Number.MAX_SAFE_INTEGER, Math.floor(value)) : 0; }
    function addSafe(a, b) { return Math.min(Number.MAX_SAFE_INTEGER, safeInt(a) + safeInt(b)); }
    function clone(value) { return JSON.parse(JSON.stringify(value)); }
    const AVATAR_MAX_FILE_BYTES = 8 * 1024 * 1024;
    const AVATAR_MAX_DATA_LENGTH = 240000;
    const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
    function normalizeAvatar(value) {
      return typeof value === 'string' && value.length <= AVATAR_MAX_DATA_LENGTH && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : '';
    }
    const GALLERY_MAX = 12;
    const LIGHTBOX_MAX_ZOOM = 6;
    const LIGHTBOX_STEP = 2;
    const GALLERY_FILE_MAX_BYTES = 24 * 1024 * 1024;
    const GALLERY_INLINE_MAX_LENGTH = 4000000;
    const GALLERY_ID = /^[a-z0-9]{1,8}-[a-z0-9]{4,16}$/i;
    const GALLERY_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp', 'image/avif'];
    // Entries are IndexedDB keys so the stored bytes stay the original file. Old saves that
    // kept a data URL inline still normalize and still render.
    function normalizeGalleryItem(value) {
      if (typeof value === 'string') return value.length <= GALLERY_INLINE_MAX_LENGTH && /^data:image\/(?:png|jpeg|webp|gif|bmp|avif);base64,[A-Za-z0-9+/]+={0,2}$/.test(value) ? value : null;
      if (value && typeof value === 'object' && typeof value.id === 'string' && GALLERY_ID.test(value.id)) return { id: value.id, name: typeof value.name === 'string' ? value.name.slice(0, 80) : '' };
      return null;
    }
    function normalizeGallery(value) {
      return (Array.isArray(value) ? value : []).map(normalizeGalleryItem).filter(Boolean).slice(0, GALLERY_MAX);
    }
    function galleryId() { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`; }
    function galleryFileError(file) {
      if (!file) return 'galleryTypeError';
      const mime = String(file.type || '').toLowerCase();
      if (mime && !GALLERY_TYPES.includes(mime) && !['image/jpg', 'image/pjpeg'].includes(mime)) return 'galleryTypeError';
      if (!Number.isFinite(file.size) || file.size <= 0) return 'galleryReadError';
      if (file.size > GALLERY_FILE_MAX_BYTES) return 'gallerySizeError';
      return '';
    }
    let galleryDbPromise = null;
    function galleryDb() {
      if (galleryDbPromise) return galleryDbPromise;
      galleryDbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') { reject(new Error('galleryStoreError')); return; }
        const request = indexedDB.open('dsh-cultivation-chronicle.gallery', 1);
        request.onupgradeneeded = () => { const store = request.result; if (!store.objectStoreNames.contains('images')) store.createObjectStore('images'); };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('galleryStoreError'));
        request.onblocked = () => reject(new Error('galleryStoreError'));
      }).catch(error => { galleryDbPromise = null; throw error; });
      return galleryDbPromise;
    }
    function galleryRun(mode, run) {
      return galleryDb().then(db => new Promise((resolve, reject) => {
        let request;
        try { const tx = db.transaction('images', mode); request = run(tx.objectStore('images')); }
        catch (error) { reject(error); return; }
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('galleryStoreError'));
      }));
    }
    const galleryPut = (id, blob) => galleryRun('readwrite', store => store.put(blob, id));
    const galleryGet = id => galleryRun('readonly', store => store.get(id));
    const galleryDelete = id => galleryRun('readwrite', store => store.delete(id)).catch(() => undefined);
    function avatarFileError(file) {
      if (!file) return 'avatarTypeError';
      if (file.size > AVATAR_MAX_FILE_BYTES) return 'avatarSizeError';
      if (!Number.isFinite(file.size) || file.size <= 0) return 'avatarReadError';
      const mime = String(file.type || '').toLowerCase();
      return AVATAR_TYPES.includes(mime) || ['', 'application/octet-stream', 'image/jpg', 'image/pjpeg'].includes(mime) ? '' : 'avatarTypeError';
    }
    function avatarMime(bytes) {
      if (bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((byte, index) => bytes[index] === byte)) return 'image/png';
      if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
      if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP') return 'image/webp';
      return '';
    }
    function readBlob(blob, mode, signal) {
      return new Promise((resolve, reject) => {
        if (signal?.aborted) { reject(new Error('avatarCancelled')); return; }
        if (typeof FileReader !== 'function') { reject(new Error('avatarReadError')); return; }
        const reader = new FileReader();
        const cleanup = () => { clearTimeout(timer); signal?.removeEventListener('abort', cancel); reader.onload = reader.onerror = reader.onabort = null; };
        const fail = code => { cleanup(); try { reader.abort(); } catch (_error) {} reject(new Error(code)); };
        const cancel = () => fail('avatarCancelled');
        const timer = setTimeout(() => fail('avatarReadError'), 15000);
        reader.onload = () => { const result = reader.result; cleanup(); resolve(result); };
        reader.onerror = () => fail('avatarReadError'); reader.onabort = cancel;
        signal?.addEventListener('abort', cancel, { once: true });
        try { if (mode === 'data') reader.readAsDataURL(blob); else reader.readAsArrayBuffer(blob); } catch (_error) { fail('avatarReadError'); }
      });
    }
    function releaseDecodedAvatar(decoded) { if (!decoded) return; decoded.image?.removeAttribute?.('src'); if (decoded.revoke && typeof URL?.revokeObjectURL === 'function') URL.revokeObjectURL(decoded.url); }
    function avatarCrop(width, height, position = .35) {
      const side = Math.min(width, height), offset = Math.min(1, Math.max(0, position));
      return { x: (width - side) * offset, y: (height - side) * offset, side };
    }
    async function decodeAvatarFile(file, signal) {
      const validation = avatarFileError(file);
      if (validation) throw new Error(validation);
      if (signal?.aborted) throw new Error('avatarCancelled');
      const bytes = new Uint8Array(await readBlob(file.slice(0, 16), 'buffer', signal));
      const mime = avatarMime(bytes); if (!mime) throw new Error('avatarTypeError');
      const blob = file.slice(0, file.size, mime);
      const revoke = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' && typeof URL.revokeObjectURL === 'function';
      const url = revoke ? URL.createObjectURL(blob) : await readBlob(blob, 'data', signal);
      let image;
      try {
        if (signal?.aborted) throw new Error('avatarCancelled');
        image = new Image(); image.decoding = 'async';
        await new Promise((resolve, reject) => {
          const cleanup = () => { clearTimeout(timer); image.onload = null; image.onerror = null; signal?.removeEventListener('abort', cancel); };
          const fail = code => { cleanup(); image.removeAttribute('src'); reject(new Error(code)); };
          const cancel = () => fail('avatarCancelled');
          const timer = setTimeout(() => fail('avatarReadError'), 15000);
          image.onload = () => { cleanup(); resolve(); }; image.onerror = () => fail('avatarReadError');
          signal?.addEventListener('abort', cancel, { once: true }); image.src = url;
        });
        if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 40000000) throw new Error('avatarDimensionsError');
        return { image, url, revoke };
      } catch (error) { releaseDecodedAvatar({ image, url, revoke }); throw error; }
    }
    function encodeAvatar(image, position = .35) {
      const canvas = document.createElement('canvas');
      try {
        for (const size of [512, 384, 256]) {
          canvas.width = size; canvas.height = size;
          const context = canvas.getContext('2d'); if (!context) throw new Error('avatarReadError');
          const crop = avatarCrop(image.naturalWidth, image.naturalHeight, position);
          context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high';
          context.drawImage(image, crop.x, crop.y, crop.side, crop.side, 0, 0, size, size);
          for (const quality of [.84, .64]) {
            try { const compressed = canvas.toDataURL('image/webp', quality); if (compressed.startsWith('data:image/webp;') && normalizeAvatar(compressed)) return compressed; } catch (_unsupportedWebP) {}
          }
          context.globalCompositeOperation = 'destination-over';
          context.fillStyle = '#ffffff'; context.fillRect(0, 0, size, size);
          for (const quality of [.84, .64, .42]) {
            const compressed = canvas.toDataURL('image/jpeg', quality); if (compressed.startsWith('data:image/jpeg;') && normalizeAvatar(compressed)) return compressed;
          }
        }
        throw new Error('avatarReadError');
      } finally { canvas.width = canvas.height = 0; }
    }
    function makeDefaultData() {
      return { version: 4, character: { name: '青竹', gender: 'male', avatar: '', gallery: [], updatedAt: 0 }, legacyEarnedBySession: {}, usageRangesBySession: {}, usageFloorBySession: {}, earnedBySession: {} };
    }
    function normalizeUsage(value) {
      if (!value || typeof value !== 'object' || !['uncachedInputTokens', 'outputTokens', 'cacheReadTokens', 'cacheWriteTokens'].some(key => typeof value[key] === 'number' && Number.isFinite(value[key]) && value[key] >= 0)) return null;
      return { uncachedInputTokens: safeInt(value.uncachedInputTokens), outputTokens: safeInt(value.outputTokens), cacheReadTokens: safeInt(value.cacheReadTokens), cacheWriteTokens: safeInt(value.cacheWriteTokens) };
    }
    function usageTotal(value) {
      const item = normalizeUsage(value);
      return item ? Object.values(item).reduce(addSafe, 0) : 0;
    }
    function intervalLength(ranges) { return normalizeRanges(ranges).reduce((sum, [from, to]) => addSafe(sum, to - from), 0); }
    function totalEarned(data) { return Object.values(data.earnedBySession || {}).reduce(addSafe, 0); }
    function normalizeRanges(ranges) {
      const result = [];
      for (const pair of (Array.isArray(ranges) ? ranges : []).filter(pair => Array.isArray(pair) && pair.length === 2).map(pair => [safeInt(pair[0]), safeInt(pair[1])]).filter(([from, to]) => to > from).sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
        const last = result[result.length - 1];
        if (last && pair[0] <= last[1]) last[1] = Math.max(last[1], pair[1]); else result.push(pair);
      }
      return result;
    }
    function normalizeData(value) {
      const fallback = makeDefaultData();
      if (!value || typeof value !== 'object') return fallback;
      const character = value.character && typeof value.character === 'object' ? value.character : fallback.character;
      const legacyEarnedBySession = Object.create(null), usageRangesBySession = Object.create(null), usageFloorBySession = Object.create(null), earnedBySession = Object.create(null);
      const rawLegacy = value.version >= 4 ? value.legacyEarnedBySession : value.earnedBySession;
      if ((value.version === 3 || value.version === 4) && rawLegacy && typeof rawLegacy === 'object') {
        for (const [id, amount] of Object.entries(rawLegacy)) if (id && safeInt(amount)) legacyEarnedBySession[id] = safeInt(amount);
      }
      const rawFloor = value.version >= 4 ? value.usageFloorBySession : value.creditedUsageBySession;
      if ((value.version === 3 || value.version === 4) && rawFloor && typeof rawFloor === 'object') for (const [id, amount] of Object.entries(rawFloor)) if (id) usageFloorBySession[id] = safeInt(amount);
      if (value.version === 4 && value.usageRangesBySession && typeof value.usageRangesBySession === 'object') {
        for (const [id, ranges] of Object.entries(value.usageRangesBySession)) if (id) {
          const floor = usageFloorBySession[id] || 0;
          usageRangesBySession[id] = normalizeRanges(ranges).map(([from, to]) => [Math.max(from, floor), to]).filter(([from, to]) => to > from);
        }
      }
      for (const id of new Set([...Object.keys(legacyEarnedBySession), ...Object.keys(usageRangesBySession)])) {
        const amount = addSafe(legacyEarnedBySession[id] || 0, intervalLength(usageRangesBySession[id]));
        if (amount) earnedBySession[id] = amount;
      }
      return { version: 4, character: { name: typeof character.name === 'string' && character.name.trim() ? character.name.trim().slice(0, 32) : '青竹', gender: character.gender === 'female' ? 'female' : 'male', avatar: normalizeAvatar(character.avatar), gallery: normalizeGallery(character.gallery), updatedAt: safeInt(character.updatedAt) }, legacyEarnedBySession, usageRangesBySession, usageFloorBySession, earnedBySession };
    }
    function mergeData(remote, local) {
      const left = normalizeData(remote), right = normalizeData(local);
      const legacyEarnedBySession = { ...left.legacyEarnedBySession };
      for (const [id, amount] of Object.entries(right.legacyEarnedBySession)) legacyEarnedBySession[id] = Math.max(legacyEarnedBySession[id] || 0, amount);
      const usageFloorBySession = { ...left.usageFloorBySession };
      for (const [id, amount] of Object.entries(right.usageFloorBySession)) usageFloorBySession[id] = Math.min(usageFloorBySession[id] ?? amount, amount);
      const usageRangesBySession = Object.create(null);
      for (const id of new Set([...Object.keys(left.usageRangesBySession), ...Object.keys(right.usageRangesBySession)])) {
        const floor = usageFloorBySession[id] || 0;
        usageRangesBySession[id] = normalizeRanges([...(left.usageRangesBySession[id] || []), ...(right.usageRangesBySession[id] || [])]).map(([from, to]) => [Math.max(from, floor), to]).filter(([from, to]) => to > from);
      }
      const earnedBySession = Object.create(null);
      for (const id of new Set([...Object.keys(legacyEarnedBySession), ...Object.keys(usageRangesBySession)])) {
        const amount = addSafe(legacyEarnedBySession[id] || 0, intervalLength(usageRangesBySession[id]));
        if (amount) earnedBySession[id] = amount;
      }
      const character = local && local.character && (right.character.updatedAt >= left.character.updatedAt) ? right.character : left.character;
      return { version: 4, character, legacyEarnedBySession, usageRangesBySession, usageFloorBySession, earnedBySession };
    }
    function makeSnapshot() { return { data: gameData, totalTokens: totalEarned(gameData), ready, profileError, cacheError }; }
    function publish() { snapshot = makeSnapshot(); for (const listener of [...subscribers]) listener(); }
    function subscribe(listener) { subscribers.add(listener); return () => subscribers.delete(listener); }
    function useGame() { return React.useSyncExternalStore(subscribe, () => snapshot, () => snapshot); }
    function readSharedCache() {
      try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
        if (cached && (cached.version === 3 || cached.version === 4)) gameData = mergeData(cached, gameData);
      } catch (_error) {}
    }
    function updateCache() {
      readSharedCache();
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(gameData)); cacheError = ''; return true; }
      catch (error) { cacheError = error instanceof Error ? error.message : String(error); return false; }
    }
    function unwrapRemote(result) {
      if (result && result.ok === false) {
        const error = new Error(result.error && result.error.message || 'Remote request failed');
        error.code = result.error && result.error.code;
        throw error;
      }
      return result && result.ok === true ? result.value : result;
    }
    function findProfileNamespace(response) {
      const rows = response && Array.isArray(response.namespaces) ? response.namespaces : [];
      return rows.find(row => row.ns === ENTRY_ID) || rows.find(row => row.ns === `include:${ENTRY_ID}`) || null;
    }
    async function readRemoteProfile() {
      const settings = pluginCtx && pluginCtx.remote && pluginCtx.remote.settings;
      if (!settings || typeof settings.describe !== 'function') return null;
      const response = unwrapRemote(await settings.describe());
      const row = findProfileNamespace(response);
      profileWritable = !!(response && response.writable && row);
      profileNamespace = row && row.ns;
      return row;
    }
    async function hydrate() {
      let cached = null;
      try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || localStorage.getItem(LEGACY_CACHE_KEY) || 'null'); } catch (_error) {}
      gameData = normalizeData(cached);
      publish();
      try {
        const row = await readRemoteProfile();
        if (disposed) return;
        if (row) {
          gameData = mergeData(row.value && row.value.stateJson ? JSON.parse(row.value.stateJson) : null, cached);
          profileError = '';
        } else { profileError = 'Profile Settings namespace unavailable'; }
      } catch (error) { if (disposed) return; profileError = error instanceof Error ? error.message : String(error); }
      if (pendingCharacter) { gameData.character = pendingCharacter; pendingCharacter = null; }
      ready = true;
      const accrued = pendingTokens;
      pendingTokens = new Map();
      if (accrued.size) await creditTokens(accrued);
      updateCache();
      publish();
      if (profileWritable) queuePersist();
    }
    async function persistNow() {
      if (!ready || disposed) return;
      await creditQueue;
      saveQueue = saveQueue.then(async () => {
        if (disposed || !profileWritable || !profileNamespace || !profileForm) return;
        publish();
        try {
          let serialized = JSON.stringify(gameData);
          if (serialized === lastSaved) { publish(); return { character: clone(gameData.character) }; }
          let accepted = await profileForm.mutate([{ op: 'set', path: ['stateJson'], value: serialized }]);
          if (!accepted && !disposed) {
            const latest = profileForm.getSnapshot();
            if (latest.status === 'ready' && typeof latest.value?.stateJson === 'string') {
              gameData = mergeData(JSON.parse(latest.value.stateJson), gameData);
              serialized = JSON.stringify(gameData);
              updateCache(); publish();
              accepted = await profileForm.mutate([{ op: 'set', path: ['stateJson'], value: serialized }]);
            }
          }
          if (!accepted) throw new Error('Profile rejected the save or is read-only');
          lastSaved = serialized;
          profileError = ''; publish();
          return { character: clone(gameData.character) };
        } catch (error) {
          profileError = error instanceof Error ? error.message : String(error); publish();
        }
      }).catch(error => { profileError = error instanceof Error ? error.message : String(error); publish(); });
      return saveQueue;
    }
    function queuePersist() {
      updateCache();
      if (!ready || disposed || !profileWritable) return;
      if (saveTimer !== null) return;
      saveTimer = setTimeout(() => { saveTimer = null; void persistNow(); }, 1000);
    }
    function changeCharacter(name, gender, customAvatar = gameData.character.avatar, gallery = gameData.character.gallery) {
      readSharedCache();
      const character = { name: (name || '').trim().slice(0, 32) || '青竹', gender: gender === 'female' ? 'female' : 'male', avatar: normalizeAvatar(customAvatar), gallery: normalizeGallery(gallery), updatedAt: Math.max(Date.now(), safeInt(gameData.character.updatedAt) + 1) };
      gameData = { ...gameData, character };
      if (!ready) pendingCharacter = character;
      queuePersist(); publish();
      return !cacheError;
    }
    async function saveCharacterDraft(name, gender, customAvatar, gallery) {
      readSharedCache();
      const previous = gameData.character;
      const localSaved = changeCharacter(name, gender, customAvatar, gallery);
      const attempted = gameData.character;
      if (localSaved) return true;
      if (profileWritable) {
        const confirmed = await persistNow();
        if (confirmed && JSON.stringify(confirmed.character) === JSON.stringify(attempted)) return true;
      }
      if (gameData.character.updatedAt === attempted.updatedAt) {
        gameData = { ...gameData, character: previous };
        if (!ready) pendingCharacter = previous;
        publish();
      }
      return false;
    }
    function realmFor(total) {
      const value = safeInt(total);
      let index = 0;
      while (index < GATES.length && value >= GATES[index]) index += 1;
      const previous = index === 0 ? 0 : GATES[index - 1];
      const threshold = index === GATES.length ? 0 : GATES[index];
      const requirement = threshold ? threshold - previous : 0;
      return { index, name: REALMS[index], within: index === GATES.length ? 0 : value - previous, requirement, threshold };
    }
    function cumulativeGate(index) { return index > 0 && index <= GATES.length ? GATES[index - 1] : 0; }
    function percentFor(total) { const realm = realmFor(total); return realm.requirement ? Math.min(100, Math.max(0, realm.within / realm.requirement * 100)) : 100; }
    // Fixed column tiers keep the tile grid inside the card: three rows at most, so the
    // gallery can never push past the bottom of the panel no matter how many images exist.
    function galleryLayout(count) {
      const columns = count <= 1 ? 1 : count === 2 ? 2 : count === 3 ? 3 : count === 4 ? 2 : count <= 9 ? 3 : 4;
      return { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${Math.ceil(count / columns)}, minmax(0, 1fr))` };
    }
    function clampZoom(value) {
      const zoom = Number(value);
      return Math.min(LIGHTBOX_MAX_ZOOM, Math.max(1, Math.round((Number.isFinite(zoom) ? zoom : 1) * 100) / 100));
    }
    function nextZoom(zoom, factor) { return clampZoom(zoom * factor); }
    function creditTokens(increments) {
      function commit() {
        if (disposed) return;
        readSharedCache();
        const next = clone(gameData);
        for (const [id, range] of increments) {
          const from = safeInt(range.from), to = safeInt(range.to);
          if (!id || to <= from) continue;
          const floor = next.usageFloorBySession[id] || 0;
          const ranges = normalizeRanges([...(next.usageRangesBySession[id] || []), [Math.max(from, floor), to]]);
          next.usageRangesBySession[id] = ranges;
          next.earnedBySession[id] = addSafe(next.legacyEarnedBySession[id] || 0, intervalLength(ranges));
        }
        gameData = normalizeData(next);
        queuePersist(); publish();
      }
      const locks = typeof navigator !== 'undefined' && navigator.locks;
      if (!locks || typeof locks.request !== 'function') { commit(); return Promise.resolve(); }
      creditQueue = creditQueue.then(() => locks.request(`${CACHE_KEY}.credit`, commit)).catch(() => { commit(); });
      return creditQueue;
    }
    function recordUsageRange(sessionId, from, to) {
      if (!ready) {
        const previous = pendingTokens.get(sessionId);
        pendingTokens.set(sessionId, { from: previous ? Math.min(previous.from, from) : from, to: Math.max(previous && previous.to || 0, to) });
      } else void creditTokens(new Map([[sessionId, { from, to }]]));
    }
    function observeUsage(sessionId, value) {
      if (disposed || typeof sessionId !== 'string' || !sessionId) return;
      const usage = normalizeUsage(value);
      if (!usage) return;
      const total = usageTotal(usage);
      if (!baselines.has(sessionId)) {
        const isLiveNewSession = catalogStarted && !knownSessionIds.has(sessionId);
        knownSessionIds.add(sessionId);
        baselines.set(sessionId, total);
        if (isLiveNewSession && total > 0) recordUsageRange(sessionId, 0, total);
        return;
      }
      const previous = baselines.get(sessionId);
      // A stale snapshot or corrected projection must not make the same tokens count twice.
      if (total <= previous) return;
      baselines.set(sessionId, total);
      recordUsageRange(sessionId, previous, total);
    }
    function applySessionList(list) {
      if (!list || disposed) return;
      // Consume delivered projections only. Existing cold sessions establish their own baseline.
      const ids = new Set([...(list.ids || []), ...Object.keys(list.byId || {}), ...Object.keys(list.projectionsBySession || {})]);
      for (const id of ids) {
        const projection = list.projectionsBySession && list.projectionsBySession[id];
        const summary = list.byId && list.byId[id];
        if (!knownSessionIds.has(id)) {
          if (catalogStarted && summary && !summary.parentId && summary.origin !== 'subagent' && !baselines.has(id)) baselines.set(id, 0);
          knownSessionIds.add(id);
        }
        const projected = projection && projection.values && projection.values.tokenUsage;
        const hinted = summary && summary.projectionValues && summary.projectionValues.tokenUsage;
        const value = normalizeUsage(projected) || normalizeUsage(hinted);
        if (value) observeUsage(id, value);
        else if (summary && summary.blank === true && !baselines.has(id)) baselines.set(id, 0);
      }
      if (list.phase === 'ready') catalogStarted = true;
    }
    function formatNumber(value) { return new Intl.NumberFormat('zh-CN').format(safeInt(value)); }
    function compactNumber(value) { return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(safeInt(value)); }
    // Both clients read the same interval: what this realm has earned against what it needs.
    // The absolute gate is shown separately so a 900M span is never mistaken for lifetime total.
    function progressText(total) {
      const realm = realmFor(total);
      return realm.requirement ? `${formatNumber(realm.within)} / ${formatNumber(realm.requirement)}` : translate('noNext');
    }
    // The compact badge answers a different question than the panel: how much has been earned
    // in total against the absolute gate of the next realm. Never the interval, never a percent.
    function widgetProgress(total) {
      const realm = realmFor(total);
      return realm.requirement ? `${compactNumber(total)} / ${compactNumber(realm.threshold)}` : translate('noNext');
    }
    // Choose artwork once per Client module; every rendered avatar shares it.
    const PORTRAITS = [
      { name: "黑发白领术师", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-01-dark-haired-mage-f47e874c76da.webp") },
      { name: "金发棕袍医者", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-02-blond-robed-healer-1d1d465866da.webp") },
      { name: "银发红衣行者", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-03-silver-haired-wanderer-548061356887.webp") },
      { name: "金发绿衣旅人", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-04-blond-traveler-3063a6fb932b.webp") },
      { name: "赤发锁甲卫士", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-05-red-haired-guard-21594ddbc346.webp") },
      { name: "银甲红发骑士", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-06-silver-armored-knight-d4d21bde3fee.webp") },
      { name: "棕发蓄须商人", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-07-bearded-merchant-5a2817ea0dd3.webp") },
      { name: "金甲老将", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-08-golden-armored-general-6114cd23e669.webp") },
      { name: "Trevor", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-09-trevor-fighter-cff6b8b7df70.webp") },
      { name: "戴帽围巾侠客", female: false, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/male-10-scarfed-bandit-6b4800662567.webp") },
      { name: "银发青衣术师", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-01-silver-haired-alchemist-3c0ac5556c02.webp") },
      { name: "黑发青领旅人", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-02-black-haired-traveler-c1b45ad88839.webp") },
      { name: "金发蓝衣侍者", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-03-blond-attendant-96632dfc8e03.webp") },
      { name: "金发花饰贵女", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-04-golden-haired-noble-b3781e8b5940.webp") },
      { name: "赤发精灵弓手", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-05-auburn-elf-archer-04793ace5043.webp") },
      { name: "浅发精灵游侠", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-06-blond-elf-ranger-d031a6272b30.webp") },
      { name: "红衣长发女侠", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-07-red-dressed-lady-222d47003a29.webp") },
      { name: "银发暗精灵", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-08-silver-haired-dark-elf-db764aed4803.webp") },
      { name: "橙发青衣术师", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-09-auburn-twin-ribbon-e49aa8cb536d.webp") },
      { name: "墨发披风游侠", female: true, src: require.asset("plugins/@local/dsh-cultivation-chronicle/assets/portraits/female-10-dark-haired-ranger-441c92170330.webp") },
    ];
    const portraitPools = {
      male: PORTRAITS.map((portrait, index) => portrait.female ? null : index).filter(index => index !== null),
      female: PORTRAITS.map((portrait, index) => portrait.female ? index : null).filter(index => index !== null),
    };
    function portraitIndexFor(gender, random = Math.random) {
      const pool = portraitPools[gender === 'female' ? 'female' : 'male'];
      return pool[Math.min(pool.length - 1, Math.floor(Math.max(0, random()) * pool.length))];
    }
    const activePortraitIndex = { male: portraitIndexFor('male'), female: portraitIndexFor('female') };
    function svgAvatar(_gender, size) {
      return h('svg', { viewBox: '0 0 100 100', width: size, height: size, 'aria-hidden': true, focusable: false, style: { display: 'block', borderRadius: '50%', background: 'var(--dsw-alias-bg-layer-2)', flexShrink: 0 } },
        h('circle', { cx: 68, cy: 28, r: 12, fill: 'var(--dsw-alias-brand-primary)', opacity: .2 }),
        h('path', { d: 'M0 78 24 43 43 65 65 30 100 81V100H0Z', fill: 'var(--dsw-alias-brand-primary)', opacity: .32 }),
        h('path', { d: 'M0 90 35 65 58 83 82 56 100 77V100H0Z', fill: 'var(--dsw-alias-brand-primary)', opacity: .55 }));
    }
    function Avatar(props) {
      const [failedSource, setFailedSource] = React.useState('');
      const selectedGender = props.gender === 'female' ? 'female' : 'male';
      const portrait = PORTRAITS[activePortraitIndex[selectedGender]];
      const source = normalizeAvatar(props.customAvatar) || portrait.src || '';
      if (!source || failedSource === source) return svgAvatar(selectedGender, props.size);
      return h('img', { className: 'xiu-avatar-image', src: source, alt: '', 'aria-hidden': true, width: props.size, height: props.size, decoding: 'async', draggable: false, onError: () => setFailedSource(source) });
    }
    function avatar(gender, size, customAvatar = '') { return h(Avatar, { gender, size, customAvatar }); }
    // The stored file is returned untouched: the <img> decodes the original bytes, so zooming
    // in the lightbox shows the real pixels of what the user picked.
    function useGalleryUrl(entry) {
      const inline = typeof entry === 'string' ? entry : '';
      const id = inline ? '' : (entry && entry.id) || '';
      const [url, setUrl] = React.useState(inline);
      React.useEffect(() => {
        if (!id) { setUrl(inline); return undefined; }
        let live = true, created = '';
        setUrl('');
        galleryGet(id).then(blob => {
          if (!live || !blob) return;
          created = URL.createObjectURL(blob);
          setUrl(created);
        }).catch(() => {});
        return () => { live = false; if (created) URL.revokeObjectURL(created); };
      }, [id]);
      return url;
    }
    function GalleryTile(props) {
      const url = useGalleryUrl(props.entry);
      if (!url) return h('span', { className: 'xiu-gallery-skeleton', 'aria-hidden': true });
      return h('img', { src: url, alt: (props.entry && props.entry.name) || props.alt || '', loading: props.eager ? 'eager' : 'lazy', decoding: 'async', draggable: false });
    }
    function styles() { return h('style', null, STYLE); }
    const panelVisibility = { visible: false, listeners: new Set() };
    function setPanelVisible(next) {
      if (panelVisibility.visible === next) return;
      panelVisibility.visible = next;
      for (const listener of panelVisibility.listeners) listener();
    }
    function usePanelVisible() {
      const [, bump] = React.useReducer(count => count + 1, 0);
      React.useEffect(() => { panelVisibility.listeners.add(bump); return () => { panelVisibility.listeners.delete(bump); }; }, []);
      return panelVisibility.visible;
    }
    function selectPanel() { if (pluginCtx && pluginCtx.layout) pluginCtx.layout.selectPanel(PANEL_ID); }
    // The widget is the only remaining navigation surface: inside the panel it returns to the
    // current Session, everywhere else it opens the panel. selectPanel(null) is the documented
    // way to show the Conversation without touching the Session selection.
    function togglePanel() {
      if (!pluginCtx || !pluginCtx.layout) return;
      if (!panelVisibility.visible) { selectPanel(); return; }
      try { pluginCtx.layout.selectPanel(null); } catch (_error) { selectPanel(); }
    }
    function SessionTracker(props) {
      const usage = props.useProjection('tokenUsage');
      const normalized = normalizeUsage(usage);
      // Baseline at the first rendered projection; do not wait for hydration or replay history.
      React.useEffect(() => { if (normalized) observeUsage(props.sessionId, normalized); }, [props.sessionId, normalized && normalized.uncachedInputTokens, normalized && normalized.outputTokens, normalized && normalized.cacheReadTokens, normalized && normalized.cacheWriteTokens]);
      const view = useGame();
      return h('button', { className: 'xiu-btn', type: 'button', title: translate('openPanel'), onClick: togglePanel, style: { padding: '4px 8px', fontSize: 11 } }, realmFor(view.totalTokens).name);
    }
    function clampWidgetPoint(point, frame, size, topInset) {
      const minY = Math.max(8, topInset || 0);
      return { x: Math.max(8, Math.min(point.x, Math.max(8, frame.width - size.width - 8))), y: Math.max(minY, Math.min(point.y, Math.max(minY, frame.height - size.height - 8))) };
    }
    function Overlay() {
      const view = useGame(), anchor = React.useRef(null), drag = React.useRef(null), dragged = React.useRef(false), pointRef = React.useRef(null);
      const [point, setPoint] = React.useState(null);
      const inPanel = usePanelVisible();
      const realm = realmFor(view.totalTokens), percent = percentFor(view.totalTokens);
      const positionKey = `${CACHE_KEY}.widget-position`;
      function geometry() {
        const element = anchor.current;
        if (!element || !element.parentElement) return null;
        const parent = element.closest('[data-shell-overlay]') || element.parentElement;
        return { element, parent, frame: parent.getBoundingClientRect(), size: element.getBoundingClientRect(), topInset: parseFloat(getComputedStyle(element).getPropertyValue('--dsh-frame-overlay-top')) || 12 };
      }
      function place(next, persist) {
        pointRef.current = next;
        setPoint(previous => previous && previous.x === next.x && previous.y === next.y ? previous : next);
        if (persist) try { localStorage.setItem(positionKey, JSON.stringify(next)); } catch (_error) {}
      }
      React.useEffect(() => {
        let frameId;
        function reconcile() {
          if (drag.current) return;
          const info = geometry(); if (!info || !info.frame.width || !info.frame.height) return;
          let preferred = pointRef.current;
          if (!preferred) try { preferred = JSON.parse(localStorage.getItem(positionKey) || 'null'); } catch (_error) {}
          if (!preferred || !Number.isFinite(preferred.x) || !Number.isFinite(preferred.y)) preferred = { x: info.frame.width - info.size.width - 12, y: info.topInset };
          place(clampWidgetPoint(preferred, info.frame, info.size, info.topInset), false);
        }
        function schedule() { cancelAnimationFrame(frameId); frameId = requestAnimationFrame(reconcile); }
        const info = geometry();
        const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
        if (info) { resize?.observe(info.parent); resize?.observe(info.element); }
        window.addEventListener('resize', schedule); reconcile();
        return () => { cancelAnimationFrame(frameId); resize?.disconnect(); window.removeEventListener('resize', schedule); };
      }, []);
      function startDrag(event) {
        if (event.button !== 0) return;
        const info = geometry(); if (!info) return;
        dragged.current = false;
        drag.current = { id: event.pointerId, clientX: event.clientX, clientY: event.clientY, x: info.size.left - info.frame.left, y: info.size.top - info.frame.top };
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      function moveDrag(event) {
        const current = drag.current; if (!current || current.id !== event.pointerId) return;
        const dx = event.clientX - current.clientX, dy = event.clientY - current.clientY;
        if (!dragged.current && Math.hypot(dx, dy) < 6) return;
        dragged.current = true;
        const info = geometry(); if (info) place(clampWidgetPoint({ x: current.x + dx, y: current.y + dy }, info.frame, info.size, info.topInset), false);
      }
      function endDrag(event) {
        if (!drag.current || drag.current.id !== event.pointerId) return;
        drag.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
        if (dragged.current && pointRef.current) place(pointRef.current, true);
      }
      return h(React.Fragment, null, styles(),
        h('div', { className: 'xiu-overlay', ref: anchor, style: point ? { left: point.x, top: point.y, right: 'auto' } : undefined },
          h('button', { className: `xiu-widget${inPanel ? ' returning' : ''}`, type: 'button', 'data-mobile-nav-dragging': '', onPointerDown: startDrag, onPointerMove: moveDrag, onPointerUp: endDrag, onPointerCancel: endDrag, onClick: () => { if (!dragged.current) togglePanel(); dragged.current = false; }, title: `${view.data.character.name} · ${translate(inPanel ? 'backToSession' : 'openPanel')}`, 'aria-label': `${translate(inPanel ? 'backToSession' : 'openPanel')} · ${realm.name} · ${widgetProgress(view.totalTokens)}` },
            avatar(view.data.character.gender, 24, view.data.character.avatar), h('span', { className: 'xiu-widget-text' }, h('strong', null, realm.name), h('small', null, widgetProgress(view.totalTokens))))),
      );
    }
    function CharacterEditor(props) {
      const view = useGame();
      const [name, setName] = React.useState(view.data.character.name), [gender, setGender] = React.useState(view.data.character.gender);
      const [customAvatar, setCustomAvatar] = React.useState(view.data.character.avatar), [position, setPosition] = React.useState(.35), [processing, setProcessing] = React.useState(false), [saving, setSaving] = React.useState(false), [error, setError] = React.useState('');
      const [gallery, setGallery] = React.useState(() => normalizeGallery(view.data.character.gallery)), [galleryBusy, setGalleryBusy] = React.useState(false);
      const root = React.useRef(null), nameInput = React.useRef(null), fileInput = React.useRef(null), galleryInput = React.useRef(null), original = React.useRef(null), pendingDecode = React.useRef(null), savePending = React.useRef(false), requestId = React.useRef(0);
      function requestClose() { if (!savePending.current) props.onClose(); }
      function releaseOriginal() { if (original.current) { URL.revokeObjectURL(original.current.url); original.current = null; } }
      function cancelDecode() { pendingDecode.current?.abort(); pendingDecode.current = null; }
      React.useEffect(() => {
        const previous = document.activeElement;
        function keyDown(event) {
          if (event.key === 'Escape') { event.preventDefault(); requestClose(); }
          if (event.key !== 'Tab' || !root.current) return;
          const controls = [...root.current.querySelectorAll('button,input')].filter(element => !element.disabled && element.type !== 'hidden');
          const first = controls[0], last = controls[controls.length - 1];
          if (!root.current.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first)?.focus(); }
          else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        }
        window.addEventListener('keydown', keyDown); nameInput.current?.focus();
        return () => { requestId.current += 1; cancelDecode(); releaseOriginal(); window.removeEventListener('keydown', keyDown); previous?.focus?.(); };
      }, []);
      async function upload(event) {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        const id = ++requestId.current;
        cancelDecode(); const controller = new AbortController(); pendingDecode.current = controller;
        setError(''); setProcessing(true);
        try {
          const decoded = await decodeAvatarFile(file, controller.signal);
          if (id !== requestId.current) { URL.revokeObjectURL(decoded.url); return; }
          let compressed;
          try { compressed = encodeAvatar(decoded.image); }
          catch (failure) { URL.revokeObjectURL(decoded.url); throw failure; }
          releaseOriginal(); original.current = decoded;
          setPosition(.35); setCustomAvatar(compressed);
        } catch (failure) { if (id === requestId.current) setError(['avatarTypeError', 'avatarSizeError', 'avatarReadError', 'avatarDimensionsError'].includes(failure.message) ? failure.message : 'avatarReadError'); }
        finally { if (id === requestId.current) { pendingDecode.current = null; setProcessing(false); } }
      }
      async function addImages(event) {
        const files = [...(event.target.files || [])];
        event.target.value = '';
        if (!files.length) return;
        const room = GALLERY_MAX - gallery.length;
        if (room <= 0) { setError('galleryLimit'); return; }
        const take = files.slice(0, room), added = [];
        setError(''); setGalleryBusy(true);
        try {
          for (const file of take) {
            const problem = galleryFileError(file);
            if (problem) { setError(problem); continue; }
            const id = galleryId();
            try { await galleryPut(id, file); added.push({ id, name: String(file.name || '').slice(0, 80) }); }
            catch (_failure) { setError('galleryStoreError'); }
          }
        } finally { setGalleryBusy(false); }
        if (added.length) setGallery(list => [...list, ...added].slice(0, GALLERY_MAX));
        if (files.length > take.length) setError('galleryLimit');
      }
      function dropImage(index) {
        const entry = gallery[index];
        if (entry && typeof entry === 'object' && entry.id) void galleryDelete(entry.id);
        setGallery(list => list.filter((_, position) => position !== index));
      }
      function clearGallery() {
        for (const entry of gallery) if (entry && typeof entry === 'object' && entry.id) void galleryDelete(entry.id);
        setGallery([]); galleryInput.current?.focus();
      }
      function crop(value) {
        setPosition(value);
        if (!original.current) return;
        try { setCustomAvatar(encodeAvatar(original.current.image, value)); setError(''); }
        catch (_failure) { setError('avatarReadError'); }
      }
      function resetAvatar() { requestId.current += 1; cancelDecode(); releaseOriginal(); setCustomAvatar(''); setError(''); setProcessing(false); fileInput.current?.focus(); }
      async function save(event) {
        event.preventDefault(); if (processing || saving || galleryBusy) return;
        savePending.current = true; setSaving(true);
        const id = requestId.current;
        const saved = await saveCharacterDraft(name, gender, customAvatar, gallery);
        if (id !== requestId.current) return;
        savePending.current = false; setSaving(false);
        if (saved) props.onClose(); else setError('avatarSaveError');
      }
      return h('div', { className: 'xiu-modal-backdrop', onMouseDown: event => { if (event.target === event.currentTarget) requestClose(); } },
        h('section', { className: 'xiu-modal', role: 'dialog', 'aria-modal': true, 'aria-label': translate('editCharacter'), ref: root },
          h('div', { className: 'xiu-row' }, h('h2', { className: 'xiu-section-title' }, translate('editCharacter')), h('button', { type: 'button', className: 'xiu-btn', onClick: requestClose, disabled: saving, 'aria-label': translate('close') }, '×')),
          h('div', { className: 'xiu-avatar-preview' }, avatar(gender, 128, customAvatar)),
          h('p', { className: 'xiu-muted', style: { textAlign: 'center', margin: '0 0 14px' } }, translate('appearanceNote')),
          h('form', { onSubmit: event => { void save(event); } },
            h('label', { className: 'xiu-muted', htmlFor: 'xiu-avatar-file' }, translate('uploadAvatar')),
            h('div', { className: 'xiu-avatar-actions', style: { justifyContent: 'flex-start', marginTop: 8 } },
              h('input', { ref: fileInput, id: 'xiu-avatar-file', className: 'xiu-file', type: 'file', accept: AVATAR_TYPES.join(','), disabled: saving, onChange: event => { void upload(event); }, 'aria-describedby': 'xiu-avatar-hint xiu-avatar-status' }),
              customAvatar || processing ? h('button', { type: 'button', className: 'xiu-btn', onClick: resetAvatar, disabled: saving }, translate('resetAvatar')) : null),
            h('p', { id: 'xiu-avatar-hint', className: 'xiu-muted', style: { margin: '0 0 8px' } }, translate('avatarHint')),
            original.current ? h('label', { className: 'xiu-crop xiu-muted' }, translate('avatarCrop'), h('input', { type: 'range', min: 0, max: 100, step: 1, value: Math.round(position * 100), disabled: processing || saving, 'aria-label': translate('avatarCrop'), onChange: event => crop(Number(event.target.value) / 100) })) : null,
            h('p', { id: 'xiu-avatar-status', className: `xiu-avatar-status${error ? ' error' : ''}`, role: error ? 'alert' : 'status', 'aria-live': 'polite' }, error ? translate(error) : processing ? translate('avatarProcessing') : galleryBusy ? translate('galleryProcessing') : saving ? translate('saving') : customAvatar ? translate('avatarReady') : ''),
            h('fieldset', { style: { border: 0, borderTop: '1px solid var(--dsw-alias-border-l1)', padding: '14px 0 0', margin: '0 0 16px', minWidth: 0 } },
              h('legend', { className: 'xiu-muted' }, `${translate('gallery')} · ${gallery.length}/${GALLERY_MAX}`),
              h('div', { className: 'xiu-avatar-actions', style: { justifyContent: 'flex-start', margin: '8px 0 0' } },
                h('input', { ref: galleryInput, id: 'xiu-gallery-file', className: 'xiu-file', type: 'file', accept: GALLERY_TYPES.join(','), multiple: true, disabled: saving || galleryBusy, onChange: event => { void addImages(event); } }),
                gallery.length ? h('button', { type: 'button', className: 'xiu-btn', onClick: clearGallery, disabled: saving || galleryBusy }, translate('galleryClear')) : null),
              h('p', { className: 'xiu-muted', style: { margin: '8px 0 0' } }, translate('galleryHint')),
              gallery.length ? h('div', { className: 'xiu-gallery-picks', style: { margin: '8px 0 0' } }, ...gallery.map((entry, index) => h('figure', { key: (entry && entry.id) || index },
                h(GalleryTile, { entry }),
                h('button', { type: 'button', className: 'xiu-gallery-remove', onClick: () => dropImage(index), disabled: saving, 'aria-label': translate('galleryRemove') }, '×')))) : null),
            h('fieldset', { style: { border: 0, padding: 0, margin: '0 0 14px' } }, h('legend', { className: 'xiu-muted' }, translate('gender')), h('div', { className: 'xiu-choices', role: 'group', 'aria-label': translate('gender') }, ...[['male', translate('male')], ['female', translate('female')]].map(([value, label]) => h('button', { type: 'button', key: value, className: 'xiu-choice', 'aria-pressed': gender === value, disabled: saving, onClick: () => setGender(value) }, label)))),
            h('label', { className: 'xiu-muted', htmlFor: 'xiu-character-name' }, translate('name')),
            h('input', { id: 'xiu-character-name', ref: nameInput, className: 'xiu-input', value: name, maxLength: 32, disabled: saving, placeholder: translate('namePlaceholder'), onChange: event => setName(event.target.value) }),
            h('div', { className: 'xiu-row', style: { justifyContent: 'flex-end' } }, h('button', { type: 'button', className: 'xiu-btn', onClick: requestClose, disabled: saving }, translate('cancel')), h('button', { type: 'submit', className: 'xiu-btn primary', disabled: processing || saving || galleryBusy }, translate('save'))))),
      );
    }
    function RealmDetails(props) {
      const current = realmFor(props.total), [open, setOpen] = React.useState(false);
      return h('div', { className: 'xiu-realms' },
        h('button', { type: 'button', className: 'xiu-realm-trigger', 'aria-expanded': open, 'aria-controls': 'xiu-realm-list', title: translate('realmDetails'), onClick: () => setOpen(value => !value) },
          h('span', { className: 'xiu-realm-name' }, current.name)),
        open ? h('ol', { id: 'xiu-realm-list', className: 'xiu-realm-list' }, ...REALMS.map((name, index) => h('li', { key: name, className: `xiu-realm-row ${index === current.index ? 'current' : index > current.index ? 'future' : ''}`, 'aria-current': index === current.index ? 'step' : undefined },
          h('span', null, `${index < current.index ? '✓' : String(index + 1).padStart(2, '0')} · ${name}`),
          h('span', null, index === current.index ? translate('currentRealm') : (index < current.index ? translate('completedRealm') : `${translate('realmEntry')} ${formatNumber(cumulativeGate(index))} ${translate('tokenUnit')}`))))) : null,
      );
    }
    function Lightbox(props) {
      const images = props.images;
      const [index, setIndex] = React.useState(() => Math.min(Math.max(0, props.index), images.length - 1));
      const [zoom, setZoom] = React.useState(1), [offset, setOffset] = React.useState({ x: 0, y: 0 }), [dragging, setDragging] = React.useState(false);
      const stage = React.useRef(null), closeRef = React.useRef(null), pointers = React.useRef(new Map()), drag = React.useRef(null), pinch = React.useRef(null), moved = React.useRef(false), zoomRef = React.useRef(1);
      zoomRef.current = zoom;
      const src = useGalleryUrl(images[index]);
      function reset() { setZoom(1); setOffset({ x: 0, y: 0 }); }
      function zoomTo(value) { const next = clampZoom(value); setZoom(next); if (next === 1) setOffset({ x: 0, y: 0 }); }
      function step(delta) { moved.current = false; setIndex(value => (value + delta + images.length) % images.length); reset(); }
      function localLimit(next) {
        const box = stage.current && typeof stage.current.getBoundingClientRect === 'function' ? stage.current.getBoundingClientRect() : null;
        const limitX = box ? Math.max(0, box.width * (zoom - 1) / 2) : 0, limitY = box ? Math.max(0, box.height * (zoom - 1) / 2) : 0;
        return { x: Math.min(limitX, Math.max(-limitX, next.x)), y: Math.min(limitY, Math.max(-limitY, next.y)) };
      }
      React.useEffect(() => {
        const previous = document.activeElement;
        function keyDown(event) {
          if (event.key === 'Escape') { event.preventDefault(); props.onClose(); return; }
          if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); return; }
          if (event.key === 'ArrowRight') { event.preventDefault(); step(1); return; }
          if (event.key === '+' || event.key === '=') { event.preventDefault(); zoomTo(nextZoom(zoomRef.current, LIGHTBOX_STEP)); return; }
          if (event.key === '-' || event.key === '_') { event.preventDefault(); zoomTo(nextZoom(zoomRef.current, 1 / LIGHTBOX_STEP)); return; }
          if (event.key === '0') { event.preventDefault(); reset(); }
        }
        window.addEventListener('keydown', keyDown);
        closeRef.current?.focus?.();
        return () => { window.removeEventListener('keydown', keyDown); previous?.focus?.(); };
      }, []);
      function onPointerDown(event) {
        try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch (_error) {}
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.current.size === 2) {
          const [first, second] = [...pointers.current.values()];
          pinch.current = { distance: Math.hypot(first.x - second.x, first.y - second.y), zoom };
          drag.current = null; moved.current = true;
        } else if (pointers.current.size === 1) {
          drag.current = { x: event.clientX, y: event.clientY, origin: offset };
          moved.current = false; setDragging(true);
        }
      }
      function onPointerMove(event) {
        if (!pointers.current.has(event.pointerId)) return;
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.current.size >= 2 && pinch.current) {
          const [first, second] = [...pointers.current.values()];
          const distance = Math.hypot(first.x - second.x, first.y - second.y);
          if (pinch.current.distance > 0) setZoom(clampZoom(pinch.current.zoom * distance / pinch.current.distance));
          return;
        }
        const start = drag.current;
        if (!start) return;
        const dx = event.clientX - start.x, dy = event.clientY - start.y;
        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved.current = true;
        if (zoom > 1) setOffset(localLimit({ x: start.origin.x + dx, y: start.origin.y + dy }));
      }
      function onPointerUp(event) {
        pointers.current.delete(event.pointerId);
        const start = drag.current;
        if (pointers.current.size < 2) pinch.current = null;
        if (pointers.current.size === 0) {
          setDragging(false);
          if (start && zoom <= 1 && moved.current) {
            const dx = event.clientX - start.x;
            if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
          }
          drag.current = null;
          if (zoom <= 1) setOffset({ x: 0, y: 0 });
        }
      }
      function onWheel(event) {
        event.preventDefault();
        zoomTo(nextZoom(zoom, event.deltaY < 0 ? 1.15 : 1 / 1.15));
      }
      function onStageClick(event) {
        if (moved.current) { moved.current = false; return; }
        if (event.target === stage.current) props.onClose();
      }
      return h('div', { className: 'xiu-lightbox', role: 'dialog', 'aria-modal': true, 'aria-label': translate('viewImage') },
        h('div', { className: 'xiu-lightbox-bar' },
          h('span', { className: 'xiu-lightbox-count' }, `${index + 1} / ${images.length}`),
          h('div', { className: 'xiu-lightbox-tools' },
            h('button', { type: 'button', className: 'xiu-btn', onClick: () => zoomTo(nextZoom(zoom, 1 / LIGHTBOX_STEP)), disabled: zoom <= 1, 'aria-label': translate('zoomOut') }, '−'),
            h('button', { type: 'button', className: 'xiu-btn xiu-num', onClick: reset, 'aria-label': translate('zoomReset') }, `${Math.round(zoom * 100)}%`),
            h('button', { type: 'button', className: 'xiu-btn', onClick: () => zoomTo(nextZoom(zoom, LIGHTBOX_STEP)), disabled: zoom >= LIGHTBOX_MAX_ZOOM, 'aria-label': translate('zoomIn') }, '+'),
            h('button', { type: 'button', className: 'xiu-btn', ref: closeRef, onClick: props.onClose, 'aria-label': translate('close') }, '×'))),
        h('div', { className: `xiu-lightbox-stage${dragging ? ' dragging' : ''}`, ref: stage, onClick: onStageClick, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onWheel, onDoubleClick: () => zoomTo(zoom > 1 ? 1 : LIGHTBOX_STEP) },
          src ? h('img', { className: 'xiu-lightbox-image', src, alt: '', draggable: false, style: { transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`, cursor: zoom > 1 ? 'grab' : 'zoom-in' } }) : null,
          images.length > 1 ? h('button', { type: 'button', className: 'xiu-lightbox-nav prev', onClick: event => { event.stopPropagation(); step(-1); }, onPointerDown: event => event.stopPropagation(), 'aria-label': translate('prevImage') }, '‹') : null,
          images.length > 1 ? h('button', { type: 'button', className: 'xiu-lightbox-nav next', onClick: event => { event.stopPropagation(); step(1); }, onPointerDown: event => event.stopPropagation(), 'aria-label': translate('nextImage') }, '›') : null,
          h('p', { className: 'xiu-sub', style: { position: 'absolute', bottom: 6, left: 0, right: 0, textAlign: 'center', margin: 0, pointerEvents: 'none' } }, translate('viewerHint'))),
      );
    }
    function MainPage() {
      const view = useGame(), [editor, setEditor] = React.useState(false), [viewer, setViewer] = React.useState(-1);
      // Mounted only while the layout dispatches this main key, which makes it the exact
      // signal for "the panel is on screen" that the widget toggles against.
      React.useEffect(() => { setPanelVisible(true); return () => setPanelVisible(false); }, []);
      const realm = realmFor(view.totalTokens), progress = percentFor(view.totalTokens), gallery = view.data.character.gallery;
      return h(React.Fragment, null, styles(),
        h('main', { className: 'xiu-panel' }, h('div', { className: 'xiu-shell' },
          h('header', { className: 'xiu-top' }, h('div', null, h('div', { className: 'xiu-title' }, translate('title')), h('div', { className: 'xiu-sub' }, translate('tagline')))),
          h('section', { className: 'xiu-card xiu-hero' },
            h('div', { className: 'xiu-person' }, h('button', { type: 'button', className: 'xiu-avatar', onClick: () => setEditor(true), 'aria-label': translate('editCharacter') }, avatar(view.data.character.gender, 76, view.data.character.avatar)), h('div', { className: 'xiu-person-info' }, h('div', { className: 'xiu-name' }, view.data.character.name))),
            h(RealmDetails, { total: view.totalTokens }),
            h('div', { className: 'xiu-progress', role: 'progressbar', 'aria-label': translate('progress'), 'aria-valuenow': Math.round(progress), 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: { width: `${progress}%` } })),
            h('div', { className: 'xiu-row' }, h('span', { className: 'xiu-progress-label xiu-num' }, `${translate('thisRealm')} ${progressText(view.totalTokens)}${realm.requirement ? ` ${translate('tokenUnit')}` : ''}`), h('span', { className: 'xiu-muted xiu-num' }, realm.requirement ? `${translate('remaining')} ${formatNumber(realm.threshold - view.totalTokens)}` : translate('noNext'))),
            h('div', { className: 'xiu-sub' }, realm.requirement ? `${translate('nextRealm')} · ${REALMS[realm.index + 1]}` : translate('noNext'))),
          h('section', { className: 'xiu-card xiu-gallery-card', 'aria-label': translate('gallery') },
            h('div', { className: 'xiu-gallery-head' }, h('h2', { className: 'xiu-section-title' }, translate('gallery')), h('span', { className: 'xiu-muted xiu-num' }, `${gallery.length}/${GALLERY_MAX}`)),
            gallery.length
              ? h('div', { className: 'xiu-gallery-grid', style: galleryLayout(gallery.length) }, ...gallery.map((entry, index) => h('figure', { key: (entry && entry.id) || index, className: 'xiu-gallery-cell' },
                h('button', { type: 'button', className: 'xiu-gallery-open', onClick: () => setViewer(index), 'aria-label': `${translate('viewImage')} ${index + 1}` },
                  h(GalleryTile, { entry })))))
              : h('button', { type: 'button', className: 'xiu-gallery-empty', onClick: () => setEditor(true) }, translate('galleryEmpty'))),
        )),
        viewer >= 0 && gallery.length && viewer < gallery.length ? h(Lightbox, { images: gallery, index: viewer, onClose: () => setViewer(-1) }) : null,
        editor ? h(CharacterEditor, { onClose: () => setEditor(false) }) : null,
      );
    }
    return {
      inject: ['slots', 'locale', 'layout', 'sessions', 'remote.settings', 'configForms'],
      apply(ctx) {
        pluginCtx = ctx; disposed = false;
        translate = ctx.locale.bind(LOCALE_NS);
        ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh: ZH, en: EN, de: EN, es: EN, fr: EN, ja: EN, pt: EN, ru: EN }), 'cultivation-chronicle: locale');
        ctx.effect(() => {
          const sessions = ctx.sessions;
          const form = ctx.configForms.get(PROFILE_ENTRY_ID);
          profileForm = form;
          const acceptRemoteSnapshot = snapshot => {
            if (!snapshot || snapshot.status !== 'ready' || !snapshot.value || typeof snapshot.value.stateJson !== 'string') return;
            profileNamespace = PROFILE_ENTRY_ID;
            profileWritable = snapshot.writable;
            try {
              const remoteData = JSON.parse(snapshot.value.stateJson);
              const next = mergeData(remoteData, gameData);
              const changed = JSON.stringify(next) !== JSON.stringify(gameData);
              lastSaved = snapshot.value.stateJson;
              if (changed) {
                gameData = next;
                updateCache();
                profileError = '';
                publish();
              }
            } catch (error) { profileError = error instanceof Error ? error.message : String(error); publish(); }
          };
          const updateForm = () => acceptRemoteSnapshot(form.getSnapshot());
          updateForm();
          const unsubscribeForm = form.subscribe(updateForm);
          const update = () => applySessionList(sessions.list.getSnapshot());
          update();
          const unsubscribe = sessions.list.subscribe(update);
          void hydrate();
          const onStorage = event => {
            if (event.key !== CACHE_KEY || !event.newValue || !ready) return;
            try { gameData = mergeData(JSON.parse(event.newValue), gameData); publish(); } catch (_error) {}
          };
          window.addEventListener('storage', onStorage);
          return () => {
            disposed = true; unsubscribe(); unsubscribeForm(); window.removeEventListener('storage', onStorage);
            if (saveTimer !== null) clearTimeout(saveTimer);
            saveTimer = null;
          };
        }, 'cultivation-chronicle: new live usage');
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL_ID }, MainPage));
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'cultivation-chronicle:badge-and-progress', order: 80 }, Overlay));
        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({ name: 'conversation.session.header.utilities', id: 'cultivation-chronicle:session-meter', order: 80, label: () => translate('panel') }, SessionTracker));
      },
    };
  },
});
