// TalentCalc.jsx — встраиваемое дерево талантов для гайдов на основе wow-talent-tree
(function () {
  const { useState, useEffect, useRef } = React;

  // Глобальный кэш данных talents.json
  let _talentsCache = null;
  let _talentsPromise = null;
  let _tooltipInited = false;

  function ensureTooltipInit() {
    if (_tooltipInited) return;
    if (window.TalentTooltip && typeof window.TalentTooltip.init === 'function') {
      window.TalentTooltip.init();
      _tooltipInited = true;
    }
  }

  function loadTalentsData() {
    if (_talentsCache) return Promise.resolve(_talentsCache);
    if (_talentsPromise) return _talentsPromise;

    const dataPath = 'wow-talent-tree/data/talents.json';
    _talentsPromise = fetch(dataPath)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        // Добавляем _treeType для узлов как в main.js
        for (let i = 0; i < data.length; i++) {
          const spec = data[i];
          const tagNodes = (arr, type) => {
            if (!arr) return;
            for (let j = 0; j < arr.length; j++) arr[j]._treeType = type;
          };
          tagNodes(spec.classNodes, 'class');
          tagNodes(spec.specNodes, 'spec');
          tagNodes(spec.heroNodes, 'hero');
        }
        _talentsCache = data;
        return data;
      });
    return _talentsPromise;
  }

  function getSelectedHeroNodes(result) {
    if (!result || !result.heroNodes) return [];
    const subTreeId = result.selectedSubTreeId;
    if (subTreeId !== null && subTreeId !== undefined) {
      const filtered = result.heroNodes.filter((n) => n.subTreeId === subTreeId);
      if (filtered.length > 0) return filtered;
    }
    if (result.heroTreeData && result.heroTreeData.nodeIds) {
      const idSet = {};
      result.heroTreeData.nodeIds.forEach((id) => (idSet[id] = true));
      const filtered2 = result.heroNodes.filter((n) => idSet[n.id]);
      if (filtered2.length > 0) return filtered2;
    }
    return result.heroNodes;
  }

  function TalentTreeViewer({ loadoutCode, classId, specId }) {
    const [talentData, setTalentData] = useState(_talentsCache);
    const [loading, setLoading] = useState(!_talentsCache);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);
    const [sideGrid, setSideGrid] = useState({ classCols: 1, specCols: 1 });

    const classSvgRef = useRef(null);
    const heroSvgRef = useRef(null);
    const specSvgRef = useRef(null);

    useEffect(() => {
      let cancel = false;
      if (!talentData) {
        setLoading(true);
        loadTalentsData()
          .then((data) => {
            if (cancel) return;
            setTalentData(data);
            setLoading(false);
          })
          .catch((err) => {
            if (cancel) return;
            setError('Не удалось загрузить данные талантов');
            setLoading(false);
          });
      }
      return () => { cancel = true; };
    }, [talentData]);

    useEffect(() => {
      if (!talentData || !loadoutCode) return;

      ensureTooltipInit();
      if (window.TalentDecoder && typeof window.TalentDecoder.loadNodeOrder === 'function') {
        window.TalentDecoder.loadNodeOrder(() => {});
      }

      try {
        setError(null);
        const result = window.TalentDecoder.decode(loadoutCode, talentData);
        const classGrid = window.TalentTreeRenderer.getGridSize(result.classNodes || []);
        const specGrid = window.TalentTreeRenderer.getGridSize(result.specNodes || []);
        const sharedSideGrid = {
          classCols: classGrid.cols,
          specCols: specGrid.cols,
          rows: Math.max(classGrid.rows, specGrid.rows),
        };
        setSideGrid(sharedSideGrid);

        if (classSvgRef.current) {
          window.TalentTreeRenderer.renderTree(classSvgRef.current, result.classNodes, result.classSelections, { cols: sharedSideGrid.classCols, rows: sharedSideGrid.rows });
        }
        if (specSvgRef.current) {
          window.TalentTreeRenderer.renderTree(specSvgRef.current, result.specNodes, result.specSelections, { cols: sharedSideGrid.specCols, rows: sharedSideGrid.rows });
        }
        if (heroSvgRef.current) {
          const heroNodes = getSelectedHeroNodes(result);
          window.TalentTreeRenderer.renderTree(heroSvgRef.current, heroNodes, result.heroSelections);
        }

      } catch (err) {
        console.error('Talent decode error:', err);
        setError('Не удалось декодировать строку талантов');
      }
    }, [talentData, loadoutCode]);

    const handleCopy = () => {
      if (!loadoutCode) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(loadoutCode).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        });
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = loadoutCode;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (e) {}
        document.body.removeChild(textarea);
      }
    };

    if (loading) {
      return <div className="guide-loading">Загрузка дерева талантов...</div>;
    }

    if (error) {
      return (
        <div className="guide-placeholder" style={{ padding: '16px' }}>
          <div className="guide-placeholder-text">{error}</div>
        </div>
      );
    }

    return (
      <div className="wow-talent-tree-wrapper" style={{ margin: '24px 0' }}>
        <div className="main-container" style={{ minHeight: 'auto', padding: 0 }}>
          <div className="trees-container">
            <div className="tree-panel" data-tree="class" style={{ '--tree-cols': sideGrid.classCols }}>
              <svg className="tree-svg" ref={classSvgRef}></svg>
            </div>

            <div className="tree-panel tree-panel-hero" data-tree="hero">
              <svg className="tree-svg" ref={heroSvgRef}></svg>
            </div>

            <div className="tree-panel" data-tree="spec" style={{ '--tree-cols': sideGrid.specCols }}>
              <svg className="tree-svg" ref={specSvgRef}></svg>
            </div>
          </div>

          <div className="copy-bar visible" style={{ marginTop: '12px', paddingBottom: '8px' }}>
            <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={handleCopy}>
              {copied ? (
                <React.Fragment>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8.5L6.5 12L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Скопировано!
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="5" y="5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M3 11V3C3 2.44772 3.44772 2 4 2H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Копировать билд
                </React.Fragment>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  function findSpecTreeData(talentData, classId, specId) {
    if (!Array.isArray(talentData) || !classId || !specId) return null;
    const classes = (window.FIRESTORM && window.FIRESTORM.CLASSES) || [];
    const cls = classes.find((c) => c.id === classId);
    const spec = cls && cls.specs.find((s) => s.id === specId);
    if (!cls || !spec) return null;

    const targetClass = cls.api.replace(/\s+/g, '').toLowerCase();
    const targetSpec = spec.api.replace(/\s+/g, '').toLowerCase();
    return talentData.find(
      (item) =>
        String(item.className || '').replace(/\s+/g, '').toLowerCase() === targetClass &&
        String(item.specName || '').replace(/\s+/g, '').toLowerCase() === targetSpec
    ) || null;
  }

  function TalentPreviewStage({ stats, classId, specId, dominantHeroTreeId }) {
    const [talentData, setTalentData] = useState(_talentsCache);
    const [loading, setLoading] = useState(!_talentsCache);
    const [error, setError] = useState(null);
    const [sideGrid, setSideGrid] = useState({ classCols: 1, specCols: 1 });

    const classSvgRef = useRef(null);
    const heroSvgRef = useRef(null);
    const specSvgRef = useRef(null);

    useEffect(() => {
      let cancel = false;
      if (!talentData) {
        setLoading(true);
        loadTalentsData()
          .then((data) => {
            if (cancel) return;
            setTalentData(data);
            setLoading(false);
          })
          .catch(() => {
            if (cancel) return;
            setError('Не удалось загрузить данные талантов');
            setLoading(false);
          });
      }
      return () => { cancel = true; };
    }, [talentData]);

    const activeHeroSlug = dominantHeroTreeId;

    useEffect(() => {
      if (!talentData || !window.TalentTreeRenderer) return;
      const specData = findSpecTreeData(talentData, classId, specId);
      if (!specData) return;

      try {
        ensureTooltipInit();
        setError(null);

      const entries = (specData.subTreeNodes && specData.subTreeNodes[0] && specData.subTreeNodes[0].entries) || [];
      let chosenEntry = entries[0] || null;
      if (activeHeroSlug && entries.length) {
        const found = entries.find(
          (e) => String(e.name || '').toLowerCase().replace(/[^a-z]/g, '') === activeHeroSlug
        );
        if (found) chosenEntry = found;
      }

      const subTreeId = chosenEntry ? chosenEntry.traitSubTreeId : null;
      const heroNodes = subTreeId != null
        ? (specData.heroNodes || []).filter((n) => n.subTreeId === subTreeId)
        : (specData.heroNodes || []);
      const classGrid = window.TalentTreeRenderer.getGridSize(specData.classNodes || []);
      const specGrid = window.TalentTreeRenderer.getGridSize(specData.specNodes || []);
      const sharedSideGrid = {
        classCols: classGrid.cols,
        specCols: specGrid.cols,
        rows: Math.max(classGrid.rows, specGrid.rows),
      };
      setSideGrid(sharedSideGrid);

      if (classSvgRef.current) {
        window.TalentTreeRenderer.renderTree(classSvgRef.current, specData.classNodes || [], {}, { cols: sharedSideGrid.classCols, rows: sharedSideGrid.rows });
      }
      if (heroSvgRef.current) {
        window.TalentTreeRenderer.renderTree(heroSvgRef.current, heroNodes, {});
      }
      if (specSvgRef.current) {
        window.TalentTreeRenderer.renderTree(specSvgRef.current, specData.specNodes || [], {}, { cols: sharedSideGrid.specCols, rows: sharedSideGrid.rows });
      }
      } catch (err) {
        console.error('Talent preview render error:', err);
        setError('Не удалось отобразить дерево талантов');
      }

    }, [talentData, classId, specId, activeHeroSlug]);

    const statsComp = window.STATSCOMP || {};
    const secondaryDefs = statsComp.SECONDARY_STAT_DEFS || [];
    const secondaryBuilds = Array.isArray(stats && stats.builds) && stats.builds.length
      ? stats.builds.slice(0, 2)
      : (stats && stats.avgStats
        ? [{ id: 'all', name: 'Все игроки', pct: 100, stats: stats.avgStats }]
        : []);

    const secondaryShortLabels = {
      crit: 'Крит',
      haste: 'Скор.',
      mastery: 'Искусн.',
      versatility: 'Универс.',
    };

    return (
      <section className="talent-stage is-preview">
        {loading ? (
          <div className="talent-stage-loading">Загрузка дерева талантов…</div>
        ) : error ? (
          <div className="talent-stage-loading">{error}</div>
        ) : (
          <div className="talent-viewport">
            <div className="wow-talent-tree-wrapper">
              <div className="main-container" style={{ minHeight: 'auto', padding: 0 }}>
                <div className="trees-container">
                  <div className="tree-panel" data-tree="class" style={{ '--tree-cols': sideGrid.classCols }}>
                    <svg className="tree-svg" ref={classSvgRef}></svg>
                  </div>

                  <div className="tree-panel tree-panel-hero" data-tree="hero">
                    <svg className="tree-svg" ref={heroSvgRef}></svg>
                  </div>

                  <div className="tree-panel" data-tree="spec" style={{ '--tree-cols': sideGrid.specCols }}>
                    <svg className="tree-svg" ref={specSvgRef}></svg>
                  </div>
                </div>
              </div>
            </div>
            {secondaryBuilds.length > 0 && (
              <div className="talent-secondary-block" aria-label="Популярные вторичные характеристики">
                <div className="talent-secondary-heading">Популярные вторичные характеристики</div>
                {secondaryBuilds.map((build, index) => {
                  const buildStats = secondaryDefs.map((stat) => ({
                    ...stat,
                    shortLabel: secondaryShortLabels[stat.key] || stat.label,
                    rating: build.stats && build.stats[stat.key],
                  }));
                  const secondaryTotal = buildStats.reduce((sum, stat) => sum + (Number(stat.rating) || 0), 0);
                  const pct = statsComp.formatHeroPct
                    ? statsComp.formatHeroPct(build.pct)
                    : `${Math.round(Number(build.pct) || 0)}%`;
                  return (
                    <div className="talent-secondary-row" key={build.id != null ? build.id : index}>
                      <span className="talent-secondary-name">{build.name || 'Все игроки'}</span>
                      <b className="talent-secondary-pct">{pct}</b>
                      <span className="talent-secondary-total">Сумма: {statsComp.fmtRating ? statsComp.fmtRating(secondaryTotal) : secondaryTotal.toLocaleString('ru-RU')}</span>
                      <div className="talent-secondary-values">
                        {buildStats.map((stat) => (
                          <span className="talent-secondary-value" key={stat.key} style={{ '--sc': stat.color }}>
                            <span>{stat.shortLabel}:</span>
                            <b>{statsComp.fmtRating ? statsComp.fmtRating(stat.rating) : (Number(stat.rating || 0).toLocaleString('ru-RU'))}</b>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  window.TALENTCALC = {
    TalentCalc: TalentTreeViewer,
    TalentStatic: TalentTreeViewer,
    TalentPreview: TalentPreviewStage,
  };
})();
