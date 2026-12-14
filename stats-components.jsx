// stats-components.jsx — UI-компоненты для блока статистики
// (вспомогательные функции и рендер-компоненты, используемые StatsBlock)

// ── Утилиты ──────────────────────────────────────────────────────────

function roundPct(pct) {
  const val = pct * 100;
  if (val === 0) return 0;
  if (val < 1) return 1;
  return Math.round(val);
}

const PRIMARY_STAT_LABELS = {
  strength:  'Сила',
  agility:   'Ловкость',
  intellect: 'Интеллект',
};

function fmtRating(v){
  if(v == null || isNaN(v)) return '—';
  const locale = window.FS_I18N && window.FS_I18N.locale === 'es' ? 'es-ES' : window.FS_I18N && window.FS_I18N.locale === 'en' ? 'en-US' : 'ru-RU';
  return v.toLocaleString(locale);
}

function formatHeroPct(pct) {
  if (pct == null || isNaN(pct)) return null;
  if (pct === 0) return '0%';
  return `${pct.toFixed(1).replace(/\.0$/, '')}%`;
}

function getContrastTextColor(hexColor) {
  if (!hexColor || typeof hexColor !== 'string') return '#111318';
  const clean = hexColor.trim().replace('#', '');
  if (clean.length !== 6) return '#111318';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLin = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const contrastWhite = 1.05 / (lum + 0.05);
  const contrastDark = (lum + 0.05) / (0.0065 + 0.05);
  return contrastDark >= contrastWhite ? '#111318' : '#FFFFFF';
}

const SECONDARY_STAT_DEFS = [
  {key: 'crit',        label: 'Крит',            color: '#e01c1c'},
  {key: 'haste',       label: 'Скорость',        color: '#0ed59b'},
  {key: 'mastery',     label: 'Искусность',      color: '#9256ff'},
  {key: 'versatility', label: 'Универсальность', color: '#4aa3ff'},
];

function SecondaryStatsBlock({builds}) {
  const rows = (Array.isArray(builds) ? builds : []).filter((build) => build && build.stats);
  if (!rows.length) return null;

  const formatRating = (value) => {
    const number = Number(value);
    const locale = window.FS_I18N && window.FS_I18N.locale === 'es' ? 'es-ES' : window.FS_I18N && window.FS_I18N.locale === 'en' ? 'en-US' : 'ru-RU';
    return Number.isFinite(number) ? Math.round(number).toLocaleString(locale) : '—';
  };

  return (
    <section className="talent-secondary-block" aria-label={window.tr('stats.topSecondary','Популярные вторичные характеристики')}>
      <h3 className="talent-secondary-heading">{window.tr('stats.topSecondary','Популярные вторичные характеристики')}</h3>
      {rows.map((build, index) => (
        <div className="talent-secondary-row" key={`${build.id ?? index}-${build.name || 'build'}`}>
          <span className="talent-secondary-name">{build.name || window.tr('stats.statCombo','Сочетание характеристик')}</span>
          <span className="talent-secondary-rank">{window.tr(index === 0 ? 'stats.rankOne' : 'stats.rankTwo', `№${index + 1} по популярности`)}</span>
          <div className="talent-secondary-values">
            {SECONDARY_STAT_DEFS.map((stat) => (
              <span className="talent-secondary-value" key={stat.key} style={{'--sc': stat.color}}>
                <span>{window.tr(`stats.${stat.key}`,stat.label)}</span>
                <b>{formatRating(build.stats[stat.key])}</b>
              </span>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

// ── Героические ветки ────────────────────────────────────────────────
const HERO_TREES_DATA = {
  deathknight: {
    blood: [
      { id: 'deathbringer', name: 'Вестник Смерти' },
      { id: 'sanlayn', name: "Сан'лейн" }
    ],
    frost: [
      { id: 'deathbringer', name: 'Вестник Смерти' },
      { id: 'rideroftheapocalypse', name: 'Всадник апокалипсиса' }
    ],
    unholy: [
      { id: 'rideroftheapocalypse', name: 'Всадник апокалипсиса' },
      { id: 'sanlayn', name: "Сан'лейн" }
    ]
  },
  demonhunter: {
    havoc: [
      { id: 'aldrachireaver', name: 'Альдрахийский разоритель' },
      { id: 'felscarred', name: 'Истерзанный Скверной' }
    ],
    veng: [
      { id: 'aldrachireaver', name: 'Альдрахийский разоритель' },
      { id: 'annihilator', name: 'Аннигилятор' }
    ],
    devourer: [
      { id: 'annihilator', name: 'Аннигилятор' },
      { id: 'voidscarred', name: 'Истерзанный Бездной' }
    ]
  },
  druid: {
    balance: [
      { id: 'eluneschosen', name: 'Избранник Элуны' },
      { id: 'keeperofthegrove', name: 'Хранитель рощи' }
    ],
    feral: [
      { id: 'druidoftheclaw', name: 'Друид-хищник' },
      { id: 'wildstalker', name: 'Следопыт' }
    ],
    guardian: [
      { id: 'druidoftheclaw', name: 'Друид-хищник' },
      { id: 'eluneschosen', name: 'Избранник Элуны' }
    ],
    resto: [
      { id: 'keeperofthegrove', name: 'Хранитель рощи' },
      { id: 'wildstalker', name: 'Следопыт' }
    ]
  },
  evoker: {
    dev: [
      { id: 'flameshaper', name: 'Ваятель огня' },
      { id: 'scalecommander', name: 'Дракомандир' }
    ],
    pres: [
      { id: 'chronowarden', name: 'Хроностраж' },
      { id: 'flameshaper', name: 'Ваятель огня' }
    ],
    aug: [
      { id: 'chronowarden', name: 'Хроностраж' },
      { id: 'scalecommander', name: 'Дракомандир' }
    ]
  },
  hunter: {
    bm: [
      { id: 'darkranger', name: 'Темный следопыт' },
      { id: 'packleader', name: 'Вожак стаи' }
    ],
    mm: [
      { id: 'darkranger', name: 'Темный следопыт' },
      { id: 'sentinel', name: 'Часовой' }
    ],
    survival: [
      { id: 'packleader', name: 'Вожак стаи' },
      { id: 'sentinel', name: 'Часовой' }
    ]
  },
  mage: {
    arcane: [
      { id: 'spellslinger', name: 'Чаромет' },
      { id: 'sunfury', name: 'Ярость солнца' }
    ],
    fire: [
      { id: 'frostfire', name: 'Ледяной огонь' },
      { id: 'sunfury', name: 'Ярость солнца' }
    ],
    frost: [
      { id: 'frostfire', name: 'Ледяной огонь' },
      { id: 'spellslinger', name: 'Чаромет' }
    ]
  },
  monk: {
    brew: [
      { id: 'masterofharmony', name: 'Мастер гармонии' },
      { id: 'shadopan', name: 'Шадо-Пан' }
    ],
    mist: [
      { id: 'conduitofthecelestials', name: 'Проводник Небожителей' },
      { id: 'masterofharmony', name: 'Мастер гармонии' }
    ],
    ww: [
      { id: 'conduitofthecelestials', name: 'Проводник Небожителей' },
      { id: 'shadopan', name: 'Шадо-Пан' }
    ]
  },
  paladin: {
    holy: [
      { id: 'heraldofthesun', name: 'Вестник солнца' },
      { id: 'lightsmith', name: 'Кузнец Света' }
    ],
    protection: [
      { id: 'lightsmith', name: 'Кузнец Света' },
      { id: 'templar', name: 'Храмовник' }
    ],
    retribution: [
      { id: 'heraldofthesun', name: 'Вестник солнца' },
      { id: 'templar', name: 'Храмовник' }
    ]
  },
  priest: {
    disc: [
      { id: 'oracle', name: 'Оракул' },
      { id: 'voidweaver', name: 'Ткач Бездны' }
    ],
    holy: [
      { id: 'oracle', name: 'Оракул' },
      { id: 'archon', name: 'Архонт' }
    ],
    shadow: [
      { id: 'archon', name: 'Архонт' },
      { id: 'voidweaver', name: 'Ткач Бездны' }
    ]
  },
  rogue: {
    assa: [
      { id: 'deathstalker', name: 'Ловчий смерти' },
      { id: 'fatebound', name: 'Служитель судьбы' }
    ],
    outlaw: [
      { id: 'fatebound', name: 'Служитель судьбы' },
      { id: 'trickster', name: 'Ловкач' }
    ],
    sub: [
      { id: 'deathstalker', name: 'Ловчий смерти' },
      { id: 'trickster', name: 'Ловкач' }
    ]
  },
  shaman: {
    ele: [
      { id: 'farseer', name: 'Предсказатель' },
      { id: 'stormbringer', name: 'Вестник шторма' }
    ],
    enh: [
      { id: 'stormbringer', name: 'Вестник шторма' },
      { id: 'totemic', name: 'Тотемист' }
    ],
    resto: [
      { id: 'farseer', name: 'Предсказатель' },
      { id: 'totemic', name: 'Тотемист' }
    ]
  },
  warlock: {
    aff: [
      { id: 'hellcaller', name: 'Призыватель огня' },
      { id: 'soulharvester', name: 'Пожинатель душ' }
    ],
    demo: [
      { id: 'diabolist', name: 'Демонопоклонник' },
      { id: 'soulharvester', name: 'Пожинатель душ' }
    ],
    destro: [
      { id: 'diabolist', name: 'Демонопоклонник' },
      { id: 'hellcaller', name: 'Призыватель огня' }
    ]
  },
  warrior: {
    arms: [
      { id: 'colossus', name: 'Колосс' },
      { id: 'slayer', name: 'Истребитель' }
    ],
    fury: [
      { id: 'mountainthane', name: 'Горный тан' },
      { id: 'slayer', name: 'Истребитель' }
    ],
    protection: [
      { id: 'colossus', name: 'Колосс' },
      { id: 'mountainthane', name: 'Горный тан' }
    ]
  }
};

const HERO_TREE_NUMERIC_IDS = {
  deathbringer: 33, sanlayn: 31, rideroftheapocalypse: 32,
  aldrachireaver: 35, felscarred: 34, annihilator: 124, voidscarred: 126,
  eluneschosen: 24, keeperofthegrove: 23, druidoftheclaw: 21, wildstalker: 22,
  flameshaper: 37, scalecommander: 36, chronowarden: 38,
  oracle: 20, voidweaver: 18, archon: 19,
  darkranger: 44, packleader: 43, sentinel: 42,
  spellslinger: 40, sunfury: 39, frostfire: 41,
  masterofharmony: 46, shadopan: 45, conduitofthecelestials: 47,
  heraldofthesun: 50, lightsmith: 49, templar: 48,
  deathstalker: 53, fatebound: 52, trickster: 51,
  farseer: 56, stormbringer: 55, totemic: 54,
  hellcaller: 58, soulharvester: 57, diabolist: 59,
  colossus: 62, slayer: 60, mountainthane: 61,
};

function getHeroTreeIconUrl(classId, specId, heroSlug) {
  const basePath = (function(){
    if (typeof _GH_REPO !== 'undefined' && _GH_REPO) return _GH_REPO;
    if (window.FIRESTORM && window.FIRESTORM._GH_REPO) return window.FIRESTORM._GH_REPO;
    if (window.location.hostname.indexOf('github.io') !== -1) {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts.length > 0) return '/' + parts[0];
    }
    return '';
  })();
  const classSlug = {
    deathknight: 'deathknight', demonhunter: 'demonhunter', druid: 'druid',
    evoker: 'evoker', hunter: 'hunter', mage: 'mage', monk: 'monk',
    paladin: 'paladin', priest: 'priest', rogue: 'rogue', shaman: 'shaman',
    warlock: 'warlock', warrior: 'warrior'
  }[classId];
  if (!classSlug) return '';
  // Wowhead's atlas uses a second Felscarred artwork for the Voidscarred tree.
  const atlasSlug = heroSlug === 'voidscarred' ? 'felscarred2' : heroSlug;
  const atlasName = `talents-heroclass-${classSlug}-${atlasSlug}`;
  return `${basePath ? basePath + '/' : ''}wow-talent-tree/images/hero/${atlasName}.webp`;
}

function HeroTreesBlock({ classId, specId, classColor, heroTrees, selectedHeroTree, onSelect }) {
  if (!classId || !specId) return null;
  const specMap = HERO_TREES_DATA[classId];
  const trees = specMap && specMap[specId];
  if (!trees || !trees.length) return null;
  const popularity = Object.fromEntries((heroTrees || []).map((tree) => [tree.id, tree.pct]));

  return (
    <div className="hero-trees-block" role="group" aria-label={window.tr('sections.heroTreeFilter','Фильтр по героической ветке')}>
      {trees.map((tree, idx) => {
        const iconSrc = getHeroTreeIconUrl(classId, specId, tree.id);
        const isLeft = idx === 0;
        const numericId = HERO_TREE_NUMERIC_IDS[tree.id];
        const isSelected = String(selectedHeroTree) === String(numericId);
        const branchPct = popularity[tree.id];
        const treeName = window.tr(`heroTrees.${tree.id}`,tree.name);
        return (
          <button
            type="button"
            key={tree.id}
            className={`hero-tree-item ${isLeft ? 'hero-tree-item-left' : 'hero-tree-item-right'} ${isSelected ? 'on' : ''}`}
            onClick={() => numericId != null && onSelect && onSelect(numericId)}
            aria-pressed={isSelected}
          >
            {isLeft ? (
              <>
                <span className="hero-tree-name">{treeName}</span>
                <img
                  src={iconSrc}
                  alt={treeName}
                  className="hero-tree-icon"
                  width="42"
                  height="42"
                  loading="lazy"
                />
              </>
            ) : (
              <>
                <img
                  src={iconSrc}
                  alt={treeName}
                  className="hero-tree-icon"
                  width="42"
                  height="42"
                  loading="lazy"
                />
                <span className="hero-tree-name">{treeName}</span>
              </>
            )}
            {branchPct != null && <span className="hero-tree-pct">{branchPct}%</span>}
          </button>
        );
      })}
    </div>
  );
}

// ── Сетка популярных предметов по слотам ────────────────────────────

function AllSlotsGrid({allSlots, classColor}){
  const { ItemIcon } = window.UI;
  const { SLOT_LABELS } = window.FIRESTORM;
  
  const slots = ['head', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet'];
  
  const renderSlot = (slotKey) => {
    const items = (allSlots[slotKey] || []).slice(0, 2);
    if(!items.length) return null;
    
    return (
      <div key={slotKey} className="gear-slot-tile">
        <div className="gear-slot-name">{window.tr(`slots.${slotKey}`,SLOT_LABELS[slotKey])}</div>
        <div className="gear-slot-items">
          {items.map((row, i) => (
            <div key={i} className="gear-item-col">
              <ItemIcon item={row.item} size={48}/>
              <div className="gear-item-pct" style={{color: classColor}}>
                {roundPct(row.pct)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  return (
    <div className="all-slots-grid">
      <div className="all-slots-title">{window.tr('sections.popularGear','Популярная экипировка по слотам')}</div>
      <div className="gear-slots-wrap">
        {slots.map(renderSlot)}
      </div>
    </div>
  );
}

// ── Правая панель: топ оружия, тир-сет, тринкеты, embellishments ─────

function GearStatsPanel({weapon, offHand, tierStats, jewelryCombos, trinkets, embellishmentPairs, playerCount, classColor}){
  const { ItemIcon } = window.UI;
  
  const topWeapons = (weapon || []).slice(0, 5);
  const topOffHand = (offHand || []).slice(0, 5);
  const sortedTier = [...(tierStats || [])].sort((a, b) => b.pct - a.pct);
  const topTrinkets = (trinkets || []).slice(0, 5);
  
  return (
    <div className="gear-stats-panel">
      <div className="gear-stats-title">{window.tr('sections.topItems','Топ итемы')}</div>
      
      {topWeapons.length > 0 && (
        <div className="gear-stats-row">
          <div className="gear-stats-row-title">{window.tr('sections.topWeapons','Топ 5 оружий')}</div>
          <div className="gear-stats-items">
            {topWeapons.map((row, i) => (
              <div key={i} className="gear-stats-item">
                <ItemIcon item={row.item} size={48}/>
                <div className="gear-stats-pct" style={{color: classColor}}>
                  {roundPct(row.pct)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {topOffHand.length > 0 && (
        <div className="gear-stats-row">
          <div className="gear-stats-row-title">{window.tr('sections.topOffhands','Топ 5 второго оружия/щита')}</div>
          <div className="gear-stats-items">
            {topOffHand.map((row, i) => (
              <div key={i} className="gear-stats-item">
                <ItemIcon item={row.item} size={48}/>
                <div className="gear-stats-pct" style={{color: classColor}}>
                  {roundPct(row.pct)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {topTrinkets.length > 0 && (
        <div className="gear-stats-row">
          <div className="gear-stats-row-title">{window.tr('sections.topTrinkets','Топ 5 тринкетов')}</div>
          <div className="gear-stats-items">
            {topTrinkets.map((row, i) => (
              <div key={i} className="gear-stats-item">
                <ItemIcon item={row.item} size={48}/>
                <div className="gear-stats-pct" style={{color: classColor}}>
                  {roundPct(row.pct)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <BestEmbellishmentsCompact 
        embellishmentPairs={embellishmentPairs} 
        playerCount={playerCount}
        classColor={classColor}
      />
      
      {sortedTier.length > 0 && (
        <div className="gear-stats-row">
          <div className="gear-stats-row-title">{window.tr('sections.tierSet','Тир-сет по слотам')}</div>
          <div className="gear-stats-tier">
            {sortedTier.map((stat, i) => (
              <div key={i} className="gear-tier-item">
                {stat.item && <ItemIcon item={stat.item} size={48} />}
                <div className="gear-tier-info">
                  <div className="gear-tier-slot">{window.tr(`slots.${stat.slotKey}`,stat.slot)}</div>
                  <div className="gear-tier-pct" style={{color: classColor}}>
                    {roundPct(stat.pct)}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {jewelryCombos && jewelryCombos.length > 0 && (
        <div className="gear-stats-row">
          <div className="gear-stats-row-title">{window.tr('sections.topJewelry','Топ бижутерии (Шея + Кольца)')}</div>
          <div className="gear-jewelry-list">
            {jewelryCombos.map((combo, i) => (
              <div key={i} className="gear-jewelry-card">
                <div className="gear-jewelry-items">
                  <div className="gear-jewelry-item-box">
                    <ItemIcon item={combo.neck} size={42}/>
                    <span className="gear-jewelry-slot-badge">{window.tr('slots.neck','Шея')}</span>
                  </div>
                  <span className="gear-jewelry-plus">+</span>
                  <div className="gear-jewelry-item-box">
                    <ItemIcon item={combo.ring1} size={42}/>
                    <span className="gear-jewelry-slot-badge">{window.tr('slots.finger','Палец')}</span>
                  </div>
                  <span className="gear-jewelry-plus">+</span>
                  <div className="gear-jewelry-item-box">
                    <ItemIcon item={combo.ring2} size={42}/>
                    <span className="gear-jewelry-slot-badge">{window.tr('slots.finger','Палец')}</span>
                  </div>
                </div>
                <div className="gear-jewelry-pct" style={{color: classColor}}>
                  {roundPct(combo.pct)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Enchants ────────────────────────────────────────────────────────

function BestEnchants({enchants, weaponEnchantCombos, classColor}){
  const hasEnchants = enchants && enchants.length > 0;
  const hasCombos = weaponEnchantCombos && weaponEnchantCombos.length > 0;
  if(!hasEnchants && !hasCombos) return null;

  const bySlot = {};
  if(hasEnchants) {
    enchants.forEach(ench => {
      const slotKey = (ench.slot || '').toLowerCase();
      if(!slotKey) return;
      if(!bySlot[slotKey] || bySlot[slotKey].pct < ench.pct) {
        bySlot[slotKey] = ench;
      }
    });
  }

  const SLOT_LABELS = {
    back: 'Спина',
    chest: 'Грудь',
    wrist: 'Запястья',
    legs: 'Ноги',
    feet: 'Ступни',
  };

  const tableRows = [];

  ['back', 'chest', 'wrist', 'legs', 'feet'].forEach(slotKey => {
    const ench = bySlot[slotKey];
    if(ench) {
      tableRows.push({
        slotLabel: window.tr(`slots.${slotKey}`,SLOT_LABELS[slotKey] || slotKey),
        type: 'armor',
        ench: ench
      });
    }
  });

  // Оружие
  if(hasCombos) {
    weaponEnchantCombos.forEach((combo, idx) => {
      if(idx === 0 || combo.pct >= 0.05) {
        const slotLabel = (idx === 0)
          ? window.tr('slots.weapon','Оружие')
          : window.tr('slots.alternateWeapon','Оружие (альт.)');
        tableRows.push({
          slotLabel: slotLabel,
          type: 'weapon',
          combo: combo
        });
      }
    });
  }

  if(tableRows.length === 0) return null;

  const renderArmorEnch = (ench) => {
    const enchUrl = ench.spellId 
      ? `https://www.wowhead.com/ru/spell=${ench.spellId}` 
      : null;
    const content = (
      <>
        <img 
          src="https://wow.zamimg.com/images/wow/icons/large/inv_misc_enchantedscroll.jpg"
          alt="" aria-hidden="true"
          className="enchant-icon"
        />
        <span className="enchant-name-text">{ench.name}</span>
      </>
    );

    return enchUrl ? (
      <a 
        href={enchUrl}
        data-wowhead={`spell=${ench.spellId}&domain=${window.FS_I18N.domain()}`}
        className="enchant-name-link"
      >
        {content}
      </a>
    ) : (
      <span className="enchant-name-link" style={{color:'var(--ink-mute)'}}>
        {content}
      </span>
    );
  };

  const renderWeaponEnch = (combo) => {
    const isSame = combo.enchants.length === 2 && combo.enchants[0].spellId === combo.enchants[1].spellId;
    return (
      <div className="enchant-weapon-wrap">
        <div className="enchant-weapon-icons">
          {combo.enchants.filter((e, i) => !isSame || i === 0).map((e, i) => (
            <img
              key={i}
              src="https://wow.zamimg.com/images/wow/icons/large/inv_misc_enchantedscroll.jpg"
              alt=""
              aria-hidden="true"
              className="enchant-icon"
            />
          ))}
        </div>
        <span className="enchant-name-link">
          {combo.enchants.map((e, i) => {
            if (isSame && i > 0) return null;
            return (
              <React.Fragment key={i}>
                {i > 0 && <span className="weapon-combo-separator"> + </span>}
                <a
                  href={`https://www.wowhead.com/ru/spell=${e.spellId}`}
                  data-wowhead={`spell=${e.spellId}&domain=${window.FS_I18N.domain()}`}
                  className="enchant-name-text"
                >
                  {e.name}
                </a>
              </React.Fragment>
            );
          })}
          {isSame && <span className="weapon-combo-x2"> ×2</span>}
        </span>
      </div>
    );
  };

  return (
    <div id="enchants-section" className="stat-section stats-anchor">
      <div className="stat-section-title">{window.tr('sections.bestEnchants','Лучшие чарки')}</div>
      <div className="enchants-table-wrap">
        <table className="enchants-table">
          <thead>
            <tr>
              <th className="enchants-th-slot">{window.tr('sections.slot','Слот')}</th>
              <th className="enchants-th-name">{window.tr('sections.enchantments','Чары')}</th>
              <th className="enchants-th-pct">{window.tr('stats.popularity','Популярность')}</th>
            </tr>
          </thead>
          <tbody>
            {tableRows.map((row, idx) => (
              <tr key={idx} className="enchants-table-row">
                <td className="enchants-td-slot">{row.slotLabel}</td>
                <td className="enchants-td-name">
                  {row.type === 'armor' ? renderArmorEnch(row.ench) : renderWeaponEnch(row.combo)}
                </td>
                <td className="enchants-td-pct" style={{color: classColor}}>
                  {roundPct(row.type === 'armor' ? row.ench.pct : row.combo.pct)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Embellishments Compact (встроен в GearStatsPanel) ───────────────

let _embCachePromise = null;
function loadEmbellishmentsCached(apiEmbellishments) {
  if (!_embCachePromise) {
    _embCachePromise = apiEmbellishments().then(res => (res && res.ok && Array.isArray(res.data)) ? res.data : []);
  }
  return _embCachePromise;
}

function BestEmbellishmentsCompact({embellishmentPairs, playerCount, classColor}){
  const [embellishments, setEmbellishments] = React.useState([]);
  const { apiEmbellishments } = window.FIRESTORM;
  
  React.useEffect(() => {
    let cancel = false;
    loadEmbellishmentsCached(apiEmbellishments).then(data => {
      if (!cancel) setEmbellishments(data);
    });
    return () => { cancel = true; };
  }, []);
  
  if(!embellishmentPairs || !playerCount || !embellishments.length) return null;
  
  const embMap = new Map();
  for(const emb of embellishments){
    const bid = emb.bonusId ?? emb.bonus_id;
    if (bid != null) embMap.set(bid, emb);
  }
  
  const pairsList = [];
  for(const [pairKey, count] of Object.entries(embellishmentPairs)){
    const bonusIds = pairKey.split(',').map(id => parseInt(id, 10));
    
    const embsInPair = bonusIds.filter(id => embMap.has(id));
    if(embsInPair.length === 0) continue;
    
    const emb1 = embMap.get(embsInPair[0]);
    const emb2 = embsInPair.length > 1 ? embMap.get(embsInPair[1]) : null;
    
    pairsList.push({
      bonusIds: embsInPair,
      emb1,
      emb2,
      count,
      pct: count / playerCount
    });
  }
  
  pairsList.sort((a, b) => b.count - a.count);
  const topPairs = pairsList.slice(0, 3);
  
  if(!topPairs.length) return null;
  
  return (
    <div className="gear-stats-row">
      <div className="gear-stats-row-title">{window.tr('sections.topEmbellishments','Топ 3 Embellishments')}</div>
      <div className="gear-stats-items">
        {topPairs.map((pair, i) => {
          const itemId1 = pair.emb1 && (pair.emb1.itemId ?? pair.emb1.item_id);
          const itemId2 = pair.emb2 && (pair.emb2.itemId ?? pair.emb2.item_id);
          return (
          <div key={i} className="gear-stats-item">
            <div className="emb-pair-icons">
              {pair.emb1 && pair.emb1.icon && (
                <a 
                  href={`https://www.wowhead.com/ru/item=${itemId1}`}
                  className="emb-pair-icon-link"
                  data-wowhead={`item=${itemId1}&domain=${window.FS_I18N.domain()}`}
                  data-wh-rename-link="false"
                  title={pair.emb1.name}
                >
                  <img 
                    src={`https://wow.zamimg.com/images/wow/icons/medium/${pair.emb1.icon}.jpg`} 
                    alt={pair.emb1.name}
                    className="emb-pair-icon"
                  />
                </a>
              )}
              {pair.emb2 && pair.emb2.icon && (
                <a 
                  href={`https://www.wowhead.com/ru/item=${itemId2}`}
                  className="emb-pair-icon-link"
                  data-wowhead={`item=${itemId2}&domain=${window.FS_I18N.domain()}`}
                  data-wh-rename-link="false"
                  title={pair.emb2.name}
                >
                  <img 
                    src={`https://wow.zamimg.com/images/wow/icons/medium/${pair.emb2.icon}.jpg`} 
                    alt={pair.emb2.name}
                    className="emb-pair-icon"
                  />
                </a>
              )}
            </div>
            <div className="gear-stats-pct" style={{color: classColor}}>
              {roundPct(pair.pct)}%
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Shared row components ─────────────────────────────────────────────

function StatsRow({title, items, classColor}){
  if(!items || !items.length) return null;
  const { ItemIcon, ItemName } = window.UI;
  return (
    <div className="stats-row">
      <div className="stats-row-title">{title}</div>
      <div className="stats-row-items">
        {items.map((row,i)=>{
          const k = row.item?.itemId || i;
          return (
            <div key={k} className="pop-item">
              <ItemIcon item={row.item} size={40}/>
              <div className="pop-item-body">
                <ItemName item={row.item}/>
                <window.UI.Bar value={row.pct} color={classColor} height={10}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TrinketsRow({items, classColor}){
  if(!items || !items.length) return null;
  const { ItemIcon, ItemName } = window.UI;
  return (
    <div className="stats-row">
      <div className="stats-row-title">{window.tr('sections.popularAccessories','Популярные аксессуары')}</div>
      <div className="trinkets-row">
        {items.map((row,i)=>{
          const k = row.item?.itemId || i;
          return (
            <div key={k} className="trinket-tile">
              <ItemIcon item={row.item} size={56}/>
              <div className="trinket-pct" style={{color: classColor}}>
                {roundPct(row.pct)}%
              </div>
              <ItemName item={row.item} small/>
            </div>
          );
        })}
      </div>
    </div>
  );
}

window.STATSCOMP = {
  roundPct,
  fmtRating,
  formatHeroPct,
  SECONDARY_STAT_DEFS,
  SecondaryStatsBlock,
  getContrastTextColor,
  getHeroTreeIconUrl,
  HERO_TREES_DATA,
  HERO_TREE_NUMERIC_IDS,
  HeroTreesBlock,
  AllSlotsGrid,
  GearStatsPanel,
  StatsRow,
  TrinketsRow,
};




