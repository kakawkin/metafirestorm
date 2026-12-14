// Top-level App
const { useState, useEffect } = React;
const DEFAULT_PALETTE = {brightness:18, contrast:84, red:0, green:0, blue:0, whiteColor:'#FFFFFF', whiteAmount:15, mixColor:'#000000', mixAmount:50};

window.FS_I18N = window.FS_I18N || (function(){
  const supported = ['ru', 'en', 'es'];
  let dictionary = {};
  let activeLocale = 'ru';
  function basePath(){
    if (location.hostname.indexOf('github.io') === -1) return '';
    const first = location.pathname.split('/').filter(Boolean)[0];
    return first ? `/${first}` : '';
  }
  function detect(){
    try {
      const saved = localStorage.getItem('firestorm-language');
      if (supported.includes(saved)) return saved;
    } catch (e) {}
    const browserLanguage = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    if (browserLanguage.startsWith('ru')) return 'ru';
    if (browserLanguage.startsWith('es')) return 'es';
    return 'en';
  }
  async function load(locale){
    if (locale === 'ru') return {};
    const response = await fetch(`${basePath()}/locales/${locale}.json`);
    if (!response.ok) throw new Error(`Could not load ${locale} translations`);
    return response.json();
  }
  function t(key, fallback, params){
    let value = dictionary;
    for (const part of String(key || '').split('.')) value = value && value[part];
    if (typeof value !== 'string') value = fallback == null ? key : fallback;
    return String(value).replace(/\{\{(\w+)\}\}/g, (_, name) => params && params[name] != null ? String(params[name]) : `{{${name}}}`);
  }
  function set(locale, data){ activeLocale = locale; dictionary = data || {}; }
  function domain(){ return activeLocale === 'ru' ? 'ru' : activeLocale === 'es' ? 'es' : 'www'; }
  function tooltipLocale(){ return activeLocale === 'ru' ? 8 : activeLocale === 'es' ? 6 : 0; }
  return { detect, load, set, t, domain, tooltipLocale, get locale(){ return activeLocale; } };
})();
window.tr = (key, fallback, params) => window.FS_I18N.t(key, fallback, params);

function colorToRgb(color){
  const hex = String(color || '#000000').replace('#', '');
  const normalized = hex.length === 3 ? hex.split('').map(ch => ch + ch).join('') : hex;
  const value = parseInt(normalized, 16);
  return Number.isFinite(value)
    ? {r:(value >> 16) & 255, g:(value >> 8) & 255, b:value & 255}
    : {r:0, g:0, b:0};
}

function rgbToHex({r,g,b}){
  return '#' + [r,g,b].map(value => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function tuneClassColor(baseColor, settings){
  const base = colorToRgb(baseColor);
  const contrast = Number(settings.contrast) / 100;
  let rgb = {
    r: ((base.r + Number(settings.red) + Number(settings.brightness) - 128) * contrast) + 128,
    g: ((base.g + Number(settings.green) + Number(settings.brightness) - 128) * contrast) + 128,
    b: ((base.b + Number(settings.blue) + Number(settings.brightness) - 128) * contrast) + 128,
  };
  const tint = colorToRgb(settings.whiteColor);
  const whiteAmount = Number(settings.whiteAmount) / 100;
  rgb = {r:rgb.r * (1-whiteAmount) + tint.r * whiteAmount, g:rgb.g * (1-whiteAmount) + tint.g * whiteAmount, b:rgb.b * (1-whiteAmount) + tint.b * whiteAmount};
  const mix = colorToRgb(settings.mixColor);
  const mixAmount = Number(settings.mixAmount) / 100;
  rgb = {r:rgb.r * (1-mixAmount) + mix.r * mixAmount, g:rgb.g * (1-mixAmount) + mix.g * mixAmount, b:rgb.b * (1-mixAmount) + mix.b * mixAmount};
  return rgbToHex(rgb);
}

function App(){
  const { CLASSES, RAID_BOSSES, MPLUS_DUNGEONS, apiPlayers, apiStats, normalizePlayer } = window.FIRESTORM;
  const { FeedbackModal } = window.FEEDBACK;
  const { DonateModal } = window.DONATE;
  const normalizeMode = (value) => value === 'mplus' ? 'mplus' : 'raid';

  // helper: безопасное чтение localStorage
  const loadPref = (key, fallback) => {
    try { const v = localStorage.getItem(key); return v != null ? v : fallback; }
    catch(e) { return fallback; }
  };

  // ── GitHub Pages base path (repo name) ───────────────────────────────
  const BASE_PATH = (function(){
    if (window.location.hostname.indexOf('github.io') !== -1) {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts.length > 0) return parts[0];
    }
    return '';
  })();

  // ── Парсинг pretty pathname → состояние ────────────────────────────────
  function parsePath(path) {
    const clean = path.replace(/^\/|\/$/g, '');
    let parts = clean.split('/').filter(Boolean);
    // Убираем base path (repo name) на GitHub Pages
    if (BASE_PATH && parts[0] === BASE_PATH) {
      parts = parts.slice(1);
    }
    if (!parts.length) return {};
    if (parts[0] === 'about') return { section: 'about' };


    if (parts[0] === 'rankings' && parts.length >= 5) {
      const seg = parts[2] === 'all' ? '0' : parts[2];
      return {
        section: 'rankings',
        mode: parts[1],
        segment: seg,
        classId: parts[3],
        specId: parts[4],
        tab: parts[5] === 'stats' ? 'stats' : 'stats'
      };
    }

    return {};
  }

  const urlParsed = parsePath(window.location.pathname);
  const heroTreeParam = new URLSearchParams(window.location.search).get('heroTree');
  const initialClassId = urlParsed.classId || loadPref('firestorm-class', 'deathknight');
  const [locale, setLocale] = useState(() => window.FS_I18N.detect());
  const [activeLocale, setActiveLocale] = useState('ru');
  const initialSpecId = urlParsed.specId || loadPref('firestorm-spec', 'frost');
  const heroTreeMap = window.STATSCOMP && window.STATSCOMP.HERO_TREE_NUMERIC_IDS || {};
  const heroTreeOptions = window.STATSCOMP && window.STATSCOMP.HERO_TREES_DATA &&
    window.STATSCOMP.HERO_TREES_DATA[initialClassId] && window.STATSCOMP.HERO_TREES_DATA[initialClassId][initialSpecId] || [];
  const initialHeroDefinition = heroTreeParam && heroTreeOptions.find(tree =>
    tree.id.toLowerCase() === heroTreeParam.toLowerCase() || String(heroTreeMap[tree.id]) === heroTreeParam
  );
  const initialHeroTree = initialHeroDefinition ? Number(heroTreeMap[initialHeroDefinition.id]) : null;

  const initialMode = normalizeMode(urlParsed.mode || loadPref('firestorm-mode', 'raid'));
  const initialSection = (() => {
    const s = urlParsed.section || loadPref('firestorm-section', 'rankings');
    return s === 'about' ? s : 'rankings';
  })();

  const [section, setSection] = useState(initialSection);
  const [mode, setMode] = useState(initialMode);
  const [segment, setSegment] = useState(() => {
    const list = (initialMode === 'mplus') ? MPLUS_DUNGEONS : RAID_BOSSES;
    // segment НЕ сохраняется в localStorage — всегда "Общее" по умолчанию
    if (urlParsed.segment != null) {
      const found = list.find(x => String(x.id) === String(urlParsed.segment));
      if (found) return found.id;
    }
    return list[0].id; // всегда "Общее" (id='0')
  });
  const [classId, setClassId] = useState(initialClassId);
  const [specId, setSpecId]   = useState(initialSpecId);
  const [healMetric, setHealMetric] = useState('hps');
  const [heroTree, setHeroTree] = useState(initialHeroTree);

  useEffect(() => {
    let cancelled = false;
    window.FS_I18N.load(locale).then(data => {
      if (cancelled) return;
      window.FS_I18N.set(locale, data);
      setActiveLocale(locale);
      document.documentElement.lang = locale;
      document.title = window.tr('site.title', 'Firestorm — Статистика и рейтинги');
    }).catch(error => {
      console.error('Translation load failed:', error);
      if (!cancelled) {
        window.FS_I18N.set('ru', {});
        setActiveLocale('ru');
      }
    });
    return () => { cancelled = true; };
  }, [locale]);

  useEffect(() => {
    if (window.$WowheadPower && typeof window.$WowheadPower.refreshLinks === 'function') {
      window.$WowheadPower.refreshLinks();
    }
  }, [activeLocale]);

  const changeLocale = (event) => {
    const nextLocale = event.target.value;
    if (!['ru', 'en', 'es'].includes(nextLocale)) return;
    try { localStorage.setItem('firestorm-language', nextLocale); } catch (e) {}
    setLocale(nextLocale);
  };

  const cls = CLASSES.find(c=>c.id===classId) || CLASSES[0];
  const paletteColor = tuneClassColor(cls.color, DEFAULT_PALETTE);
  const specObj = cls && cls.specs && cls.specs.find(s=>s.id===specId);
  const isMplusHealer = mode === 'mplus' && !!(specObj && specObj.role === 'heal');
  const effectiveMetric = (specObj && specObj.role === 'heal')
    ? (mode === 'mplus' ? healMetric : 'hps')
    : 'dps';

  const handleSetMode = (m) => { setHealMetric('hps'); setMode(m); };
  const handleSetClass = (c) => { setHealMetric('hps'); setHeroTree(null); setClassId(c); };
  const handleSetSpec = (s) => { setHealMetric('hps'); setHeroTree(null); setSpecId(s); };

  // Модальные окна
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);

  // ── Синхронизация состояния → pretty URL ───────────────────────────────
  useEffect(() => {
    let path = '/';
    if (section === 'rankings') {
      const seg = segment === '0' || segment === 0 ? 'all' : String(segment);
      path = `/rankings/${mode}/${seg}/${classId}/${specId}/stats`;
    } else if (section === 'about') path = '/about';
    const fullPath = BASE_PATH ? `/${BASE_PATH}${path}` : path;
    const heroOptions = window.STATSCOMP && window.STATSCOMP.HERO_TREES_DATA &&
      window.STATSCOMP.HERO_TREES_DATA[classId] && window.STATSCOMP.HERO_TREES_DATA[classId][specId] || [];
    const heroDefinition = heroOptions.find(tree => Number(heroTreeMap[tree.id]) === Number(heroTree));
    const fullUrl = section === 'rankings' && heroDefinition
      ? `${fullPath}?heroTree=${encodeURIComponent(heroDefinition.id)}`
      : fullPath;
    if (`${window.location.pathname}${window.location.search}` !== fullUrl) {
      history.replaceState(null, '', fullUrl);
    }
  }, [section, mode, segment, classId, specId, heroTree]);

  // ── Синхронизация состояния → localStorage (fallback) ───────────────────
  useEffect(() => { try { localStorage.setItem('firestorm-section', section); } catch (e) {} }, [section]);
  useEffect(() => { try { localStorage.setItem('firestorm-mode', normalizeMode(mode)); } catch (e) {} }, [mode]);
  // segment НЕ сохраняется в localStorage (сбрасывается при перезагрузке / переключении табов)
  useEffect(() => { try { localStorage.setItem('firestorm-class', classId); } catch (e) {} }, [classId]);
  useEffect(() => { try { localStorage.setItem('firestorm-spec', specId); } catch (e) {} }, [specId]);

  const [stats, setStats] = useState(null);
  const [aboutHtml, setAboutHtml] = useState('');
  const [aboutLoading, setAboutLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isMock, setIsMock] = useState(false);

  // fetch individual players for the leaderboard table
  const [players, setPlayers] = useState([]);
  const [playersLoading, setPlayersLoading] = useState(false);

  useEffect(() => {
    if (section !== 'about') return;
    let cancel = false;
    setAboutLoading(true);
    const aboutFile = activeLocale === 'ru' ? 'about.md' : `locales/about.${activeLocale}.md`;
    const aboutPath = `${BASE_PATH ? `/${BASE_PATH}` : ''}/${aboutFile}`;
    fetch(aboutPath)
      .then(response => {
        if (!response.ok) throw new Error(window.tr('messages.aboutLoadError', 'Не удалось загрузить about.md'));
        return response.text();
      })
      .then(markdown => {
        if (!cancel) setAboutHtml(window.marked ? window.marked.parse(markdown) : markdown);
      })
      .catch(() => {
        if (!cancel) setAboutHtml(`<h1>${window.tr('messages.aboutHeading','О сайте')}</h1><p>${window.tr('messages.aboutDescriptionError','Не удалось загрузить описание сайта.')}</p>`);
      })
      .finally(() => { if (!cancel) setAboutLoading(false); });
    return () => { cancel = true; };
  }, [section, BASE_PATH, activeLocale]);

  // when mode flips, reset segment to first of that mode's list
  // ВАЖНО: при первой загрузке этот эффект не должен затирать восстановленный segment.
  // Используем ref-флаг "первого рендера".
  const isFirstModeChange = React.useRef(true);
  useEffect(()=>{
    if(isFirstModeChange.current){
      isFirstModeChange.current = false;
      return;  // не трогаем segment при первом рендере
    }
    setSegment(mode==='raid' ? RAID_BOSSES[0].id : MPLUS_DUNGEONS[0].id);
  }, [mode]);


  // При возвращении в раздел "Рейтинги" из другой секции — тоже сбрасываем на "Общее"
  const isFirstSectionChange = React.useRef(true);
  const prevSection = React.useRef(section);
  useEffect(() => {
    if (isFirstSectionChange.current) {
      isFirstSectionChange.current = false;
      prevSection.current = section;
      return;
    }
    const wasOther = prevSection.current !== 'rankings';
    const isRankings = section === 'rankings';
    prevSection.current = section;
    if (wasOther && isRankings) {
      setSegment(mode==='raid' ? RAID_BOSSES[0].id : MPLUS_DUNGEONS[0].id);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);

  // fetch stats (агрегированные данные с бэкенда)
  useEffect(()=>{
    if(section !== 'rankings') return;
    let cancel = false;
    setLoading(true);
    apiStats({mode, segment, classId, specId, metric: effectiveMetric, heroTree}).then(res=>{
      if(cancel) return;
      if(res.ok){
        setIsMock(false);
        if(res.data && (heroTree == null || res.data.count === 0)) {
          let bestTree = null;
          if (res.data.heroTreeCounts) {
            bestTree = Object.entries(res.data.heroTreeCounts).reduce(
              (best, entry) => Number(entry[1]) > (best ? best.count : 0)
                ? { id: Number(entry[0]), count: Number(entry[1]) }
                : best,
              null
            );
          } else if (Array.isArray(res.data.heroTrees)) {
            const numericIds = window.STATSCOMP && window.STATSCOMP.HERO_TREE_NUMERIC_IDS || {};
            bestTree = res.data.heroTrees.reduce((best, tree) => {
              const id = Number(tree.id) || numericIds[tree.id];
              const count = Number(tree.count) || 0;
              return id != null && count > (best ? best.count : 0) ? {id: Number(id), count} : best;
            }, null);
          }
          if(bestTree && bestTree.count > 0 && bestTree.id !== Number(heroTree)) {
            setHeroTree(bestTree.id);
            return;
          }
        }
        setStats(res.data);
      } else {
        // Fallback если /api/stats не работает (старый бэкенд или ошибка)
        setIsMock(true);
        setStats(null);
      }
      setLoading(false);
    });
    return ()=>{ cancel = true; };
  }, [section, mode, segment, classId, specId, effectiveMetric, heroTree]);

  // fetch individual players (top-200 for the leaderboard)
  useEffect(()=>{
    if(section !== 'rankings') return;
    let cancel = false;
    setPlayersLoading(true);
    apiPlayers({mode, segment, classId, specId, metric: effectiveMetric, heroTree, limit: 200}).then(res=>{
      if(cancel) return;
      if(res.ok){
        const normalized = (res.data || []).map(normalizePlayer);
        setPlayers(normalized);
      } else {
        setPlayers([]);
      }
      setPlayersLoading(false);
    });
    return ()=>{ cancel = true; };
  }, [section, mode, segment, classId, specId, effectiveMetric, heroTree]);

  return (
    <div className={`firestorm-app class-theme-${classId}`} style={{'--class-color': paletteColor}}>
      <header className="fs-header">
        <div className="fs-header-inner">
          <img src="logo.png" alt="Firestorm" className="fs-logo"/>
          <nav className="fs-nav">
            <a className={`fs-nav-link ${section==='rankings'?'on':''}`} onClick={e=>{e.preventDefault(); setSection('rankings');}} href="#">{window.tr('site.navRankings','Рейтинги')}</a>
            <a className={`fs-nav-link ${section==='about'?'on':''}`} onClick={e=>{e.preventDefault(); setSection('about');}} href="#">{window.tr('site.about','О сайте')}</a>
          </nav>
          <div className="fs-header-actions">
            <label className="language-switch" title={window.tr('site.language','Язык')}>
              <span className="language-switch-label">{window.tr('site.language','Язык')}</span>
              <select aria-label={window.tr('site.language','Язык')} value={locale} onChange={changeLocale}>
                <option value="ru">Русский</option>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </label>
            <button className="donate-trigger" onClick={() => setDonateOpen(true)}>{window.tr('site.supportAuthor','💰 Поддержать автора')}</button>
            <button className="feedback-trigger" onClick={() => setFeedbackOpen(true)}>{window.tr('site.feedback','💬 Обратная связь')}</button>
          </div>
        </div>
      </header>

      <main className="fs-main">
        {section === 'rankings' && (
          <>
            <window.PICKERS.ModePicker
              mode={mode} setMode={handleSetMode}
              segment={segment} setSegment={setSegment}/>
            <window.PICKERS.ClassSpecPicker
              classId={classId} specId={specId}
              setClass={handleSetClass} setSpec={handleSetSpec}/>
            
            {loading ? (
              <div className="fs-loading">{window.tr('site.loadingStats','Загрузка статистики…')}</div>
            ) : (
              <window.STATS.StatsBlock 
                stats={stats}
                statsOffline={isMock}
                players={players} 
                playersLoading={playersLoading} 
                classColor={paletteColor}
                classId={classId}
                specId={specId}
                mode={mode}
                segment={segment}
                selectedHeroTree={heroTree}
                onHeroTreeChange={setHeroTree}
                showHealMetric={isMplusHealer}
                healMetric={healMetric}
                onHealMetricChange={setHealMetric}
              />
            )}
          </>
        )}
        {section === 'about' && (
          <section className="guide-content about-page">
            {aboutLoading
              ? <div className="fs-loading">{window.tr('site.loading','Загрузка…')}</div>
              : <div dangerouslySetInnerHTML={{ __html: aboutHtml }} />}
          </section>
        )}
      </main>
      
      <FeedbackModal 
        isOpen={feedbackOpen} 
        onClose={() => setFeedbackOpen(false)}
      />
      
      <DonateModal 
        isOpen={donateOpen} 
        onClose={() => setDonateOpen(false)}
      />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);


