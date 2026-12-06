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
      if (item && item.itemId && !byId.has(item.itemId)) byId.set(item.itemId, {id: item.itemId, name: item.itemName || `Предмет #${item.itemId}`});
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
      <h2 className="players-section-title">Топ игроков</h2>
      <div className="pl-gear-filter">
        <div className="pl-gear-filter-heading">
          <span className="pl-gear-filter-title">Поиск по экипировке</span>
          {filters.some(filter => filter.selectedItem) && <span className="pl-gear-filter-count">Найдено: {filteredPlayers.length}</span>}
        </div>
        <div className="pl-gear-filter-rows">
          {filters.map((filter, index) => (
            <div className="pl-gear-filter-row" key={`gear-filter-${index}`}>
              <label className="pl-gear-control">
                <span>Слот</span>
                <select value={filter.slot} onChange={event => updateFilter(index, {slot: event.target.value, query: '', selectedItem: null, suggestionsOpen: false})}>
                  {ALL_SLOTS.filter(key => !filters.some((other, otherIndex) => otherIndex !== index && other.slot === key)).map(key => <option key={key} value={key}>{SLOT_LABELS[key]}</option>)}
                </select>
              </label>
              <label className="pl-gear-control pl-gear-item-control">
                <span>Предмет</span>
                <div className="pl-gear-search-wrap">
                  <input type="search" value={filter.query} placeholder="Введите название или ID предмета" autoComplete="off"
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
                      )) : <div className="pl-gear-no-options">В этом рейтинге предмет не найден</div>}
                    </div>
                  )}
                </div>
              </label>
              {index === filters.length - 1 && filters.length < ALL_SLOTS.length && (
                <button type="button" className="pl-gear-add-slot" aria-label="Добавить слот" title="Добавить строку" onClick={addFilter}>+</button>
              )}
              {index > 0 && <button type="button" className="pl-gear-remove-slot" aria-label={`Удалить слот ${index + 1}`} title="Удалить строку" onClick={() => removeFilter(index)}>×</button>}
              <button type="button" className="pl-gear-clear" onClick={() => resetFilter(index)} disabled={!filter.query && !filter.selectedItem}>Сбросить</button>
            </div>
          ))}
        </div>
      </div>
      {playersLoading ? (
        <div className="fs-loading">Загрузка списка игроков…</div>
      ) : filters.some(filter => filter.selectedItem) && filteredPlayers.length === 0 ? (
        <div className="pl-gear-empty">В загруженном списке игроков такой вещи нет.</div>
      ) : (
        <PlayersList players={filteredPlayers} classColor={classColor}/>
      )}
    </section>
  );
}

function StatsBlock({stats, statsOffline, players, playersLoading, classColor, classId, specId, selectedHeroTree, onHeroTreeChange, showHealMetric, healMetric, onHealMetricChange}){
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
  const TalentPreview = window.TALENTCALC && window.TALENTCALC.TalentPreview;
  const dominantHeroId = stats && stats.heroTrees && stats.heroTrees[0] ? stats.heroTrees[0].id : null;

  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.$WowheadPower && (stats || (players && players.length))) {
      const id = setTimeout(() => window.$WowheadPower.refreshLinks(), 0);
      return () => clearTimeout(id);
    }
  }, [stats, players]);

  const healMetricBar = showHealMetric ? (
    <div className="heal-metric-bar" role="group" aria-label="Режим статистики лекаря">
      <button
        type="button"
        className={`heal-metric-btn ${healMetric === 'hps' ? 'on' : ''}`}
        onClick={() => onHealMetricChange && onHealMetricChange('hps')}
        aria-pressed={healMetric === 'hps'}
      >
        Хил
      </button>
      <button
        type="button"
        className={`heal-metric-btn ${healMetric === 'dps' ? 'on' : ''}`}
        onClick={() => onHealMetricChange && onHealMetricChange('dps')}
        aria-pressed={healMetric === 'dps'}
      >
        Дпс
      </button>
    </div>
  ) : null;

  if(!stats || stats.count === 0) {
    return (
      <div className="stats-block">
        {healMetricBar}
        {HeroTrees && <HeroTrees classId={curClassId} specId={curSpecId} classColor={classColor} heroTrees={stats && stats.heroTrees} heroTreeCounts={stats && stats.heroTreeCounts} selectedHeroTree={selectedHeroTree} onSelect={onHeroTreeChange} />}
        <div className="stats-empty">
          {statsOffline ? 'Сервер статистики временно недоступен.' : 'Нет данных по выбранной комбинации.'}
        </div>
      </div>
    );
  }

  const { PlayersList } = window.PLAYERS || {};
  
  return (
    <div className="stats-block">
      {healMetricBar}
      {HeroTrees && <HeroTrees classId={curClassId} specId={curSpecId} classColor={classColor} heroTrees={stats.heroTrees} heroTreeCounts={stats.heroTreeCounts} selectedHeroTree={selectedHeroTree} onSelect={onHeroTreeChange} />}

      <nav className="stats-jump-nav" aria-label="Разделы статистики">
        <button type="button" aria-controls="talent-preview" onClick={() => document.getElementById('talent-preview')?.scrollIntoView({behavior:'smooth', block:'start'})}>Таланты и статы</button>
        <button type="button" aria-controls="gear-section" onClick={() => document.getElementById('gear-section')?.scrollIntoView({behavior:'smooth', block:'start'})}>Экипировка</button>
        <button type="button" aria-controls="enchants-section" onClick={() => document.getElementById('enchants-section')?.scrollIntoView({behavior:'smooth', block:'start'})}>Чарки</button>
        <button type="button" aria-controls="players-section" onClick={() => document.getElementById('players-section')?.scrollIntoView({behavior:'smooth', block:'start'})}>Игроки</button>
      </nav>

      {TalentPreview && (
        <div id="talent-preview" className="stats-anchor">
          <TalentPreview
            stats={stats}
            classId={curClassId}
            specId={curSpecId}
            dominantHeroTreeId={dominantHeroId}
            classColor={classColor}
          />
        </div>
      )}
      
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


