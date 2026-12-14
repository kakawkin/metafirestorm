// Selectors: mode (Raid / M+) → segment → class → spec
function ModePicker({mode, setMode, segment, setSegment}){
  const { RAID_BOSSES, MPLUS_DUNGEONS } = window.FIRESTORM;
  const items = mode==='raid' ? RAID_BOSSES : MPLUS_DUNGEONS;
  const allItem = items[0];
  const specificItems = items.slice(1);

  const handleSelectChange = (e) => {
    const val = e.target.value;
    if (val) setSegment(val);
  };

  return (
    <div className="mode-picker">
      <button className={`mode-btn ${mode==='raid'?'on':''}`} onClick={()=>setMode('raid')}>
        <span className="mode-ico">⚔</span>
        <span className="mode-text">
          <span className="mode-title">{window.tr('mode.raid','Рейд')}</span>
          <span className="mode-sub">{window.tr('mode.raidSeason','Рейды Midnight · Сезон 1')}</span>
        </span>
      </button>
      <button className={`mode-btn ${mode==='mplus'?'on':''}`} onClick={()=>setMode('mplus')}>
        <span className="mode-ico">✦</span>
        <span className="mode-text">
          <span className="mode-title">M+</span>
          <span className="mode-sub">{window.tr('mode.dungeonsTimed','Подземелья на время')}</span>
        </span>
      </button>
      <button
        className={`seg-btn-all ${segment===allItem.id?'on':''}`}
        onClick={()=>setSegment(allItem.id)}
      >
        {window.tr('mode.all','Общее')}
      </button>
      <select
        className="seg-select"
        value={specificItems.some(it => it.id === segment) ? segment : ''}
        onChange={handleSelectChange}
      >
        <option value="" disabled>
          {mode==='raid' ? window.tr('mode.chooseBoss','Выберите босса…') : window.tr('mode.chooseDungeon','Выберите подземелье…')}
        </option>
        {specificItems.map(it => (
          <option key={it.id} value={it.id}>
            {mode==='raid' ? `${String(it.order).padStart(2,'0')}. ${window.tr(`encounters.${it.id}`,it.name)}` : window.tr(`encounters.${it.id}`,it.name)}
          </option>
        ))}
      </select>
    </div>
  );
}

function ClassSpecPicker({classId, specId, setClass, setSpec}){
  const { CLASSES } = window.FIRESTORM;
  const [openClass, setOpenClass] = React.useState(null);
  const [closedBySelection, setClosedBySelection] = React.useState(null);

  const handleClassClick = (c) => {
    setClosedBySelection(null);
    if(classId !== c.id){ setClass(c.id); setSpec(c.specs[0].id); }
    setOpenClass(current => current === c.id ? null : c.id);
  };
  const handleSpecClick = (c, s, event) => {
    setClass(c.id);
    setSpec(s.id);
    setOpenClass(null);
    // Keep the dropdown closed while the pointer remains over its class icon.
    setClosedBySelection(c.id);
    if (event.detail === 0) {
      // Keyboard activation returns focus to the class button before hiding the list.
      event.currentTarget.closest('.cs-cls-wrap')?.querySelector('.cs-cls')?.focus();
    }
  };

  return (
    <div className="cs-picker">
      <div className="cs-classes">
        {CLASSES.map(c=>(
          <div key={c.id} className={`cs-cls-wrap ${openClass === c.id ? 'is-open' : ''} ${closedBySelection === c.id ? 'no-hover' : ''}`}
            onMouseLeave={() => setClosedBySelection(current => current === c.id ? null : current)}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) { setOpenClass(null); setClosedBySelection(null); } }}
            onKeyDown={e => { if (e.key === 'Escape') { setOpenClass(null); e.currentTarget.querySelector('.cs-cls')?.focus(); } }}>
            <button type="button" className={`cs-cls ${classId===c.id?'on':''}`}
              style={classId===c.id ? {boxShadow:`0 0 0 2px ${c.color}`} : {}}
              onClick={()=>handleClassClick(c)} title={window.tr(`classes.${c.id}`,c.name)}
              aria-haspopup="true" aria-expanded={openClass === c.id}
              aria-controls={`spec-list-${c.id}`}>
              <img src={c.icon} alt={window.tr(`classes.${c.id}`,c.name)}/>
            </button>
            <div id={`spec-list-${c.id}`} className="cs-dropdown" aria-label={`${window.tr('sections.specializations','Специализации')}: ${window.tr(`classes.${c.id}`,c.name)}`}>
              <div className="cs-dropdown-inner">
              {c.specs.map(s=>(
                <button key={s.id} className={`cs-spec ${specId===s.id && classId===c.id?'on':''}`}
                  style={specId===s.id && classId===c.id ? {background: c.color+'22', borderColor: c.color, color:'#fff'} : {}}
                  onMouseDown={event => event.preventDefault()}
                  onClick={event => handleSpecClick(c, s, event)}>
                  <img className="spec-icon" src={s.icon} alt="" aria-hidden="true"/>
                  {window.tr(`specs.${c.id}.${s.id}`,s.name)}
                </button>
              ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


window.PICKERS = { ModePicker, ClassSpecPicker };

