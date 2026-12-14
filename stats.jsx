// stats.jsx — главный компонент блока статистики
// Все UI-компоненты вынесены в stats-components.jsx

function PlayersRanking({players, playersLoading, classColor}){
  const {ALL_SLOTS, SLOT_LABELS} = window.FIRESTORM;
  const [filters, setFilters] = React.useState([{slot: 'neck', query: '', selectedItem: null, suggestionsOpen: false}]);
  const updateFilter = (index, changes) => setFilters(current => current.map((filter, i) => i === index ? {...filter, ...changes} : filter));
  const itemOptions = React.useMemo(() => filters.map(filter => {
    const byId = new Map();
    for (const player of players || []) {
      const item = player.equipment && player.equipment[filter.slot];
      if (item && item.itemId && !byId.has(item.itemId)) byId.set(item.itemId, {id: item.itemId, name: item.itemName || `${window.tr('sections.item','Предмет')} #${item.itemId}`});
    }
    return [...byId.values()].sort((a,b) => a.name.localeCompare(b.name, 'ru'));
  }), [players, filters]);
  const matchingOptions = React.useMemo(() => filters.map((filter, index) => {
    const term = filter.query.trim().toLocaleLowerCase('ru');
    if (!term) return [];
    return itemOptions[index].filter(item => item.name.toLocaleLowerCase('ru').includes(term) || String(item.id).includes(term)).slice(0, 8);
  }), [filters, itemOptions]);
  const filteredPlayers = React.useMemo(() => (players || []).filter(player => filters.every(filter => {
    if (!filter.selectedItem) return true;
    const item = player.equipment && player.equipment[filter.slot];
    return Number(item && item.itemId) === filter.selectedItem.id;
  })), [players, filters]);
  const addFilter = () => setFilters(current => {
    const preferredSlots = current[0].slot === 'neck' ? ['finger1', 'finger2'] : [];
    const availableSlot = preferredSlots.find(key => !current.some(filter => filter.slot === key)) ||
      ALL_SLOTS.find(key => !current.some(filter => filter.slot === key));
    if (!availableSlot) return current;
    return [...current, {slot: availableSlot, query: '', selectedItem: null, suggestionsOpen: false}];
  });
  const removeFilter = index => setFilters(current => current.length > 1 ? current.filter((_, i) => i !== index) : current);
  const resetFilter = index => updateFilter(index, {query: '', selectedItem: null, suggestionsOpen: false});

  return (
    <section id="players-section" className="players-section stats-anchor">
      <h2 className="players-section-title">{window.tr('sections.topPlayers','Топ игроков')}</h2>
      <div className="pl-gear-filter">
        <div className="pl-gear-filter-heading">
          <span className="pl-gear-filter-title">{window.tr('sections.searchGear','Поиск по экипировке')}</span>
          {filters.some(filter => filter.selectedItem) && <span className="pl-gear-filter-count">{window.tr('sections.foundCount','Найдено: {{count}}',{count:filteredPlayers.length})}</span>}
        </div>
        <div className="pl-gear-filter-rows">
          {filters.map((filter, index) => (
            <div className="pl-gear-filter-row" key={`gear-filter-${index}`}>
              <label className="pl-gear-control">
                <span>{window.tr('sections.slot','Слот')}</span>
                <select value={filter.slot} onChange={event => updateFilter(index, {slot: event.target.value, query: '', selectedItem: null, suggestionsOpen: false})}>
                  {ALL_SLOTS.filter(key => !filters.some((other, otherIndex) => otherIndex !== index && other.slot === key)).map(key => <option key={key} value={key}>{SLOT_LABELS[key]}</option>)}
                </select>
              </label>
              <label className="pl-gear-control pl-gear-item-control">
                <span>{window.tr('sections.item','Предмет')}</span>
                <div className="pl-gear-search-wrap">
                <input type="search" value={filter.query} placeholder={window.tr('sections.typeItemSearch','Введите название или ID предмета')} autoComplete="off"
                    role="combobox" aria-autocomplete="list" aria-expanded={filter.suggestionsOpen && matchingOptions[index].length > 0}
                    aria-controls={`pl-gear-suggestions-${index}`}
                    onFocus={() => updateFilter(index, {suggestionsOpen: true})}
                    onBlur={() => updateFilter(index, {suggestionsOpen: false})}
                    onChange={event => updateFilter(index, {query: event.target.value, selectedItem: null, suggestionsOpen: true})}
                    onKeyDown={event => {
                      if (event.key === 'Escape') updateFilter(index, {suggestionsOpen: false});
                      if (event.key === 'Enter' && matchingOptions[index][0]) {
                        event.preventDefault();
                        const item = matchingOptions[index][0];
                        updateFilter(index, {selectedItem: item, query: item.name, suggestionsOpen: false});
                      }
                    }} />
                  {filter.suggestionsOpen && filter.query.trim() && (
                    <div id={`pl-gear-suggestions-${index}`} className="pl-gear-suggestions" role="listbox">
                      {matchingOptions[index].length ? matchingOptions[index].map(item => (
                        <button key={item.id} type="button" role="option" aria-selected={filter.selectedItem && filter.selectedItem.id === item.id}
                          onMouseDown={event => event.preventDefault()}
                          onClick={() => updateFilter(index, {selectedItem: item, query: item.name, suggestionsOpen: false})}>
                          <span>{item.name}</span><small>#{item.id}</small>
                        </button>
                      )) : <div className="pl-gear-no-options">{window.tr('messages.itemNotFound','В этом рейтинге предмет не найден')}</div>}
                    </div>
                  )}
                </div>
              </label>
              {index === filters.length - 1 && filters.length < ALL_SLOTS.length && (
                <button type="button" className="pl-gear-add-slot" aria-label={window.tr('sections.addSlot','Добавить слот')} title={window.tr('sections.addRow','Добавить строку')} onClick={addFilter}>+</button>
              )}
              {index > 0 && <button type="button" className="pl-gear-remove-slot" aria-label={window.tr('sections.removeSlot',`Удалить слот ${index + 1}`,{number:index+1})} title={window.tr('sections.removeRow','Удалить строку')} onClick={() => removeFilter(index)}>×</button>}
              <button type="button" className="pl-gear-clear" onClick={() => resetFilter(index)} disabled={!filter.query && !filter.selectedItem}>{window.tr('sections.reset','Сбросить')}</button>
            </div>
          ))}
        </div>
      </div>
      {playersLoading ? (
        <div className="fs-loading">{window.tr('site.loadingPlayers','Загрузка списка игроков…')}</div>
      ) : filters.some(filter => filter.selectedItem) && filteredPlayers.length === 0 ? (
        <div className="pl-gear-empty">{window.tr('messages.itemAbsentInPlayers','В загруженном списке игроков такой вещи нет.')}</div>
      ) : (
        <PlayersList players={filteredPlayers} classColor={classColor}/>
      )}
    </section>
  );
}

const TALENT_ENCOUNTER_ICON_FILES = {
  3176: '3176-imperator-averzian.png',
  3177: '3177-vorasius.png',
  3178: '3178-vaelgor-ezzorak.png',
  3179: '3179-fallen-king-salhadaar.png',
  3180: '3180-lightblinded-vanguard.png',
  3181: '3181-crown-of-the-cosmos.png',
  3182: '3182-beloren.png',
  3306: '3306-chimaerus.png',
  12811: '12811-magisters-terrace.jpg',
  12874: '12874-maisara-caverns.jpg',
  12915: '12915-nexus-point-xenas.jpg',
  12805: '12805-windrunner-spire.jpg',
  112526: '112526-algethar-academy.jpg',
  361753: '361753-seat-of-triumvirate.jpg',
  61209: '61209-skyreach.jpg',
  10658: '10658-pit-of-saron.jpg',
};

function talentAssetBasePath(){
  if (window.location.hostname.indexOf('github.io') !== -1) {
    const parts = window.location.pathname.split('/').filter(Boolean);
    if (parts.length) return `/${parts[0]}`;
  }
  return '';
}

function TalentTreeIframeTest({classId, specId, mode, segment, selectedHeroTree}){
  const iframeRef = React.useRef(null);
  const [buildData, setBuildData] = React.useState(null);
  const [buildsLoading, setBuildsLoading] = React.useState(false);
  const [selectedBuildIndex, setSelectedBuildIndex] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    const firestorm = window.FIRESTORM || {};
    const cls = (firestorm.CLASSES || []).find((item) => item.id === classId);
    const spec = cls && (cls.specs || []).find((item) => item.id === specId);
    const encounterId = segment == null || segment === '' ? '0' : String(segment);
    if (!cls || !spec || !mode || selectedHeroTree == null) {
      setBuildData(null);
      setBuildsLoading(false);
      return () => { active = false; };
    }

    const basePath = talentAssetBasePath();
    const dataMode = mode === 'mplus' ? 'mythic' : mode;
    const dataUrl = `${basePath}/talent-build-data/${encodeURIComponent(cls.api)}/${encodeURIComponent(spec.api)}/${encodeURIComponent(dataMode)}/${encodeURIComponent(encounterId)}/${encodeURIComponent(selectedHeroTree)}.json`;
    setBuildData(null);
    setBuildsLoading(true);
    setSelectedBuildIndex(0);
    fetch(dataUrl)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setBuildData(data);
      })
      .catch(() => {
        if (!active) return;
        setBuildData(null);
      })
      .finally(() => {
        if (active) setBuildsLoading(false);
      });
    return () => { active = false; };
  }, [classId, specId, mode, segment, selectedHeroTree]);

  React.useEffect(() => {
    const handleResizeMessage = (event) => {
      const iframe = iframeRef.current;
      if (
        !iframe ||
        event.origin !== window.location.origin ||
        event.source !== iframe.contentWindow ||
        !event.data ||
        event.data.type !== 'talent-tree-resize'
      ) return;

      const height = Number(event.data.height);
      if (Number.isFinite(height) && height > 0) {
        iframe.style.height = `${Math.ceil(height)}px`;
      }
    };

    window.addEventListener('message', handleResizeMessage);
    return () => window.removeEventListener('message', handleResizeMessage);
  }, []);

  const builds = buildData && Array.isArray(buildData.builds) ? buildData.builds : [];
  const selectedBuild = builds[selectedBuildIndex] || builds[0] || null;
  const basePath = talentAssetBasePath();
  const iframeSrc = selectedBuild
    ? `${basePath}/wow-talent-tree/index.html?all=${encodeURIComponent(selectedBuild.code)}&lang=${window.FS_I18N.locale}`
    : undefined;
  const modeLabel = mode === 'raid' ? window.tr('mode.raid','Рейд') : window.tr('mode.mythicPlusLabel','Мифик+');
  const isAllEncounters = !!buildData && String(buildData.encounter_id) === '0';
  const groupTitle = isAllEncounters
    ? (mode === 'raid' ? window.tr('mode.allBosses','Все боссы') : window.tr('mode.allDungeons','Все подземелья'))
    : (buildData && window.tr(`encounters.${buildData.encounter_id}`,buildData.encounter_name)) || '';
  const presetsTitle = isAllEncounters
    ? window.tr('sections.buildsByEncounter',`Билды по ${mode === 'raid' ? 'боссам' : 'подземельям'}`,{encounterType:mode === 'raid' ? window.tr('mode.bosses','боссам') : window.tr('mode.dungeons','подземельям')})
    : (builds.length > 1 ? window.tr('stats.popularBuilds','Популярные билды') : window.tr('stats.popularBuild','Популярный билд'));

  return (
    <div className="talent-tree-demo">
      {iframeSrc ? (
        <iframe
          ref={iframeRef}
          className="talent-tree-iframe-test"
          src={iframeSrc}
          title={window.tr('sections.talentTree','Дерево талантов популярного билда')}
          loading="lazy"
        />
      ) : (
        <div className="talent-stage-loading">{buildsLoading ? window.tr('site.loadingTalentTree','Загрузка дерева талантов…') : window.tr('messages.buildNotFound','Для выбранной комбинации билд не найден.')}</div>
      )}
      <section className="talent-presets-panel" aria-label={window.tr('stats.popularBuilds','Популярные билды')}>
        <div className="talent-presets-heading-row">
          <h2 className="talent-presets-title">{presetsTitle} · {modeLabel}</h2>
          {groupTitle && <span className="talent-presets-encounter">{groupTitle}</span>}
        </div>
        {buildsLoading ? (
          <div className="talent-presets-empty">{window.tr('site.loadingBuilds','Загрузка популярных билдов…')}</div>
        ) : builds.length ? (
          <>
            <div className={`talent-presets-row ${builds.length === 1 ? 'is-single' : ''}`} role="group" aria-label={`${window.tr('stats.popularBuilds','Популярные билды')}: ${modeLabel}`}>
              {builds.map((build, index) => {
                const encounterIds = isAllEncounters && Array.isArray(build.encounter_ids)
                  ? build.encounter_ids
                  : [buildData && buildData.encounter_id];
                const iconFiles = encounterIds
                  .map((id) => TALENT_ENCOUNTER_ICON_FILES[id])
                  .filter(Boolean);
                const hasDungeonImage = mode === 'mplus' && iconFiles.length === 1;
                const visibleIcons = iconFiles.slice(0, mode === 'mplus' ? 2 : 3);
                const extraIconCount = Math.max(0, iconFiles.length - visibleIcons.length);
                const iconBasePath = `${talentAssetBasePath()}/img/encounters`;
                const encounterNames = encounterIds.map((id) => window.tr(`encounters.${id}`, (build.encounter_names || []).find((name, nameIndex) => Number(encounterIds[nameIndex]) === Number(id)) || build.label || '')).filter(Boolean);
                const label = isAllEncounters
                  ? (build.is_common ? window.tr('sections.commonTalentTree','Общее дерево талантов') : `${encounterNames.join(' · ')}${build.rank > 1 ? ` · ${window.tr('sections.alternativeBuild','альтернативный билд')}` : ''}`)
                  : (builds.length === 1 ? window.tr('stats.popularBuild','Популярный билд') : window.tr('sections.variant',`Вариант ${index + 1}`,{number:index+1}));
                return (
                  <button
                    type="button"
                    className={`talent-preset-button ${hasDungeonImage ? 'has-dungeon-image' : ''} ${index === selectedBuildIndex ? 'is-selected' : ''}`}
                    aria-pressed={index === selectedBuildIndex}
                    key={`${build.spec_signature || build.rank}-${build.encounter_ids ? build.encounter_ids.join('-') : ''}`}
                    onClick={() => setSelectedBuildIndex(index)}
                    title={isAllEncounters ? encounterNames.join(', ') : undefined}
                  >
                    <span className="talent-preset-content">
                      {visibleIcons.length > 0 && (
                        <span className="talent-preset-icons" aria-hidden="true">
                          {visibleIcons.map((file) => (
                            <img key={file} src={`${iconBasePath}/${file}`} alt="" loading="lazy" onLoad={(event) => {
                              if (!hasDungeonImage) return;
                              const image = event.currentTarget;
                              const button = image.closest('.talent-preset-button');
                              const imageHeight = Math.max(0, button.clientHeight - 6);
                              button.style.setProperty('--dungeon-image-width', `${imageHeight * image.naturalWidth / image.naturalHeight}px`);
                            }} />
                          ))}
                          {extraIconCount > 0 && <span className="talent-preset-icon-more">+{extraIconCount}</span>}
                        </span>
                      )}
                      <span className="talent-preset-label">{label}</span>
                    </span>
                    {isAllEncounters && build.is_common && Array.isArray(build.encounter_names) && build.encounter_names.length > 0 && (
                      <span className="talent-preset-contexts">{encounterNames.join(' · ')}</span>
                    )}
                  </button>
                );
              })}
            </div>
            {Number(buildData.decoded_hero_tree_metadata_mismatches) > 0 && (
              <div className="talent-presets-warning">
                {window.tr('messages.heroTreeMismatch','В {{count}} записях героическая ветка в папке расходится с внутренним ID дерева талантов.',{count:Number(buildData.decoded_hero_tree_metadata_mismatches).toLocaleString(window.FS_I18N.locale === 'es' ? 'es-ES' : window.FS_I18N.locale === 'en' ? 'en-US' : 'ru-RU')})}
              </div>
            )}
          </>
        ) : (
          <div className="talent-presets-empty">{window.tr('messages.noPopularBuilds','Для этой комбинации популярных билдов пока нет.')}</div>
        )}
      </section>
    </div>
  );
}

function StatsBlock({stats, statsOffline, players, playersLoading, classColor, classId, specId, mode, segment, selectedHeroTree, onHeroTreeChange, showHealMetric, healMetric, onHealMetricChange}){
  const curClassId = classId || (stats && (stats.classId || stats.class)) || (function(){
    if (typeof window === 'undefined') return null;
    const m = window.location.pathname.match(/\/rankings\/(?:raid|mplus)\/[^\/]+\/([^\/]+)\/([^\/]+)/);
    return m ? m[1] : null;
  })();

  const curSpecId = specId || (stats && (stats.specId || stats.spec)) || (function(){
    if (typeof window === 'undefined') return null;
    const m = window.location.pathname.match(/\/rankings\/(?:raid|mplus)\/[^\/]+\/([^\/]+)\/([^\/]+)/);
    return m ? m[2] : null;
  })();

  const HeroTrees = typeof HeroTreesBlock !== 'undefined' ? HeroTreesBlock : (window.STATSCOMP && window.STATSCOMP.HeroTreesBlock);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.$WowheadPower && (stats || (players && players.length))) {
      const id = setTimeout(() => window.$WowheadPower.refreshLinks(), 0);
      return () => clearTimeout(id);
    }
  }, [stats, players]);

  const healMetricBar = showHealMetric ? (
    <div className="heal-metric-bar" role="group" aria-label={window.tr('sections.healerMetric','Режим статистики лекаря')}>
      <button
        type="button"
        className={`heal-metric-btn ${healMetric === 'hps' ? 'on' : ''}`}
        onClick={() => onHealMetricChange && onHealMetricChange('hps')}
        aria-pressed={healMetric === 'hps'}
      >
        {window.tr('sections.healing','Хил')}
      </button>
      <button
        type="button"
        className={`heal-metric-btn ${healMetric === 'dps' ? 'on' : ''}`}
        onClick={() => onHealMetricChange && onHealMetricChange('dps')}
        aria-pressed={healMetric === 'dps'}
      >
        DPS
      </button>
    </div>
  ) : null;

  if(!stats || stats.count === 0) {
    return (
      <div className="stats-block">
        {healMetricBar}
        {HeroTrees && <HeroTrees classId={curClassId} specId={curSpecId} classColor={classColor} heroTrees={stats && stats.heroTrees} heroTreeCounts={stats && stats.heroTreeCounts} selectedHeroTree={selectedHeroTree} onSelect={onHeroTreeChange} />}
        <div className="stats-empty">
          {statsOffline ? window.tr('messages.statsOffline','Сервер статистики временно недоступен.') : window.tr('messages.noData','Нет данных по выбранной комбинации.')}
        </div>
      </div>
    );
  }

  const { PlayersList } = window.PLAYERS || {};
  
  return (
    <div className="stats-block">
      {healMetricBar}
      {HeroTrees && <HeroTrees classId={curClassId} specId={curSpecId} classColor={classColor} heroTrees={stats.heroTrees} heroTreeCounts={stats.heroTreeCounts} selectedHeroTree={selectedHeroTree} onSelect={onHeroTreeChange} />}

      <nav className="stats-jump-nav" aria-label={window.tr('sections.rankingsSections','Разделы статистики')}>
        <button type="button" aria-controls="talent-preview" onClick={() => document.getElementById('talent-preview')?.scrollIntoView({behavior:'smooth', block:'start'})}>{window.tr('sections.talentsStats','Таланты и статы')}</button>
        <button type="button" aria-controls="gear-section" onClick={() => document.getElementById('gear-section')?.scrollIntoView({behavior:'smooth', block:'start'})}>{window.tr('sections.gear','Экипировка')}</button>
        <button type="button" aria-controls="enchants-section" onClick={() => document.getElementById('enchants-section')?.scrollIntoView({behavior:'smooth', block:'start'})}>{window.tr('sections.enchants','Чарки')}</button>
        <button type="button" aria-controls="players-section" onClick={() => document.getElementById('players-section')?.scrollIntoView({behavior:'smooth', block:'start'})}>{window.tr('sections.players','Игроки')}</button>
      </nav>

      <div id="talent-preview" className="stats-anchor">
        <SecondaryStatsBlock builds={stats.builds} />
        <TalentTreeIframeTest classId={classId} specId={specId} mode={mode} segment={segment} selectedHeroTree={selectedHeroTree} />
      </div>
      
      {/* Два блока рядом: популярная экипировка + статистика */}
      <div id="gear-section" className="gear-layout stats-anchor">
        <AllSlotsGrid allSlots={stats.allSlots} classColor={classColor}/>
        <GearStatsPanel 
          weapon={stats.weapon}
          offHand={stats.offHand}
          tierStats={stats.tierStats} 
          jewelryCombos={stats.jewelryCombos}
          trinkets={stats.trinkets}
          embellishmentPairs={stats.embellishmentPairs}
          playerCount={stats.count}
          classColor={classColor}
        />
      </div>
      
      <BestEnchants enchants={stats.enchants} weaponEnchantCombos={stats.weaponEnchantCombos} classColor={classColor}/>
      
      {/* Топ игроков */}
      {PlayersList && <PlayersRanking players={players || []} playersLoading={playersLoading} classColor={classColor}/>}
    </div>
  );
}

window.STATS = { StatsBlock };


