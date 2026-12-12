/**
 * renderer.js — SVG-based talent tree renderer
 * renderTree(svgEl, nodes, selections) — draws nodes + connections into given SVG element
 */

var TalentTreeRenderer = (function () {

  var WOWHEAD_ICON_BASE = 'https://wow.zamimg.com/images/wow/icons/medium/';
  // Keep nodes the same visual size in every tree; fit column spacing to panel.
  var NODE_SIZE   = 32;
  var GRID_X      = 60;
  var GRID_Y      = 60;
  var PADDING     = 18;
  var heroIconEl  = null;

  // ============================================================
  // Custom icon overrides: spellId → correct icon filename (without .jpg)
  // If an icon doesn't render, find the correct filename on wowhead
  // and add it here: spellId: 'correct_icon_name'
  // ============================================================
  var iconOverrides = {
    454433: 'achievement_guildperk_havegroup-willtravel',
    319951: 'ability_rogue_shuriken-storm',
    385722: 'ability_rogue_shuriken-storm',
    386689: 'warlock_-bloodstone',
    
    // Example:
    // 123456: 'some_correct_icon_name',
    // 789012: 'another_icon_name'
  };

  function init() {
    console.log('[Renderer] Initialized');
  }

  function getIconUrl(iconName, spellId) {
    // Check overrides first
    if (spellId && iconOverrides[spellId]) {
      return WOWHEAD_ICON_BASE + iconOverrides[spellId] + '.jpg';
    }
    if (!iconName) return '';
    var name = iconName.toLowerCase();
    return WOWHEAD_ICON_BASE + name + '.jpg';
  }

  /**
   * Main render function — called from main.js as:
   *   renderTree(svgElement, nodesArray, selectionsObject)
   */
  function renderTree(svgEl, nodes, selections) {
    if (!svgEl) return;
    svgEl.innerHTML = '';

    // Some spec trees contain a data-only entry node without an icon or links.
    // It is not a real talent and should not render as an empty circle or add a blank row.
    nodes = (nodes || []).filter(function (node) {
      var entries = node.entries || [];
      var hasDisplayEntry = entries.some(function (entry) {
        return entry && (entry.icon || entry.name || entry.spellId || entry.visibleSpellId);
      });
      var hasConnections = (node.next && node.next.length) || (node.prev && node.prev.length);
      return hasDisplayEntry || hasConnections || !node.entryNode;
    });

    if (!nodes || nodes.length === 0) {
      svgEl.setAttribute('width', 0);
      svgEl.setAttribute('height', 0);
      return;
    }

    var sel = selections || {};

    var coords = normalizePositions(nodes);

    var maxCol = 0, maxRow = 0;
    coords.forEach(function (c) {
      if (c.col > maxCol) maxCol = c.col;
      if (c.row > maxRow) maxRow = c.row;
    });
    var panelWidth = svgEl.parentElement ? svgEl.parentElement.clientWidth : 0;
    var gridX = GRID_X;
    if (panelWidth > PADDING * 2 + NODE_SIZE && maxCol > 0) {
      gridX = Math.min(GRID_X, (panelWidth - PADDING * 2 - NODE_SIZE) / maxCol);
    }
    var contentW = maxCol * gridX + NODE_SIZE;
    var svgW = Math.max(panelWidth, contentW + PADDING * 2);
    var offsetX = (svgW - contentW) / 2;
    var svgH = maxRow * GRID_Y + NODE_SIZE + PADDING * 2;

    svgEl.setAttribute('viewBox', '0 0 ' + svgW + ' ' + svgH);
    svgEl.setAttribute('width', svgW);
    svgEl.setAttribute('height', svgH);
    svgEl.style.width = '100%';
    svgEl.style.height = 'auto';

    var coordMap = {};
    nodes.forEach(function (n, i) {
      coordMap[n.id] = coords[i];
    });

    // Connections
    nodes.forEach(function (node) {
      if (!node.next) return;
      var from = coordMap[node.id];
      if (!from) return;

      node.next.forEach(function (nextId) {
        var to = coordMap[nextId];
        if (!to) return;

        var x1 = offsetX + from.col * gridX + NODE_SIZE / 2;
        var y1 = PADDING + from.row * GRID_Y + NODE_SIZE / 2;
        var x2 = offsetX + to.col   * gridX + NODE_SIZE / 2;
        var y2 = PADDING + to.row   * GRID_Y + NODE_SIZE / 2;

        var fromSel = sel[node.id];
        var toSel   = sel[nextId];
        var connActive = fromSel && toSel;

        var line = createSvgElement('line', {
          x1: x1, y1: y1, x2: x2, y2: y2,
          'class': 'talent-connection' + (connActive ? ' connection-active' : '')
        });
        svgEl.appendChild(line);
      });
    });

    // Nodes
    nodes.forEach(function (node, i) {
      var c = coords[i];
      var x = offsetX + c.col * gridX;
      var y = PADDING + c.row * GRID_Y;
      drawNode(svgEl, node, x, y, sel);
    });
  }

  function normalizePositions(nodes) {
    var xs = normalizeHorizontalPositions(nodes);
    var ys = normalizeAxis(nodes, 'posY');

    return nodes.map(function (n) {
      return {
        col: xs[n.posX],
        row: ys[n.posY]
      };
    });
  }

  // Keep nodes that sit between columns at their real relative position.
  // Some hero trees (for example Hunter / Pack Leader) have a centered entry
  // node at x=8100 while the four columns below it are at 7200/7800/8400/9000.
  // Treating every distinct X as a separate column creates an artificial gap
  // between the two middle columns. Infer the normal column step from repeated
  // same-row gaps, then normalize coordinates continuously instead.
  function normalizeHorizontalPositions(nodes) {
    var rawValues = [];
    var rowSlots = normalizeAxis(nodes, 'posY');
    nodes.forEach(function (node) {
      var x = Number(node.posX) || 0;
      if (rawValues.indexOf(x) === -1) rawValues.push(x);
    });
    rawValues.sort(function (a, b) { return a - b; });

    var values = [];
    rawValues.forEach(function (value) {
      var last = values.length ? values[values.length - 1] : null;
      if (last === null || value - last > 30) values.push(value);
    });

    var rows = {};
    nodes.forEach(function (node) {
      var x = Number(node.posX) || 0;
      var rowKey = String(rowSlots[node.posY]);
      if (!rows[rowKey]) rows[rowKey] = [];
      var representative = values[0];
      for (var vi = 0; vi < values.length; vi++) {
        if (Math.abs(values[vi] - x) <= 30) {
          representative = values[vi];
          break;
        }
      }
      if (rows[rowKey].indexOf(representative) === -1) rows[rowKey].push(representative);
    });

    var gaps = [];
    Object.keys(rows).forEach(function (rowKey) {
      var rowValues = rows[rowKey].sort(function (a, b) { return a - b; });
      for (var i = 1; i < rowValues.length; i++) {
        var gap = rowValues[i] - rowValues[i - 1];
        if (gap > 30) gaps.push(Math.round(gap / 30) * 30);
      }
    });
    if (!gaps.length) {
      for (var j = 1; j < values.length; j++) {
        var fallbackGap = values[j] - values[j - 1];
        if (fallbackGap > 30) gaps.push(Math.round(fallbackGap / 30) * 30);
      }
    }

    var gapCounts = {};
    gaps.forEach(function (gap) {
      gapCounts[gap] = (gapCounts[gap] || 0) + 1;
    });
    var step = 600;
    var bestCount = 0;
    Object.keys(gapCounts).forEach(function (gapText) {
      var gapValue = Number(gapText);
      var count = gapCounts[gapText];
      if (count > bestCount || (count === bestCount && gapValue < step)) {
        step = gapValue;
        bestCount = count;
      }
    });

    var minX = values.length ? values[0] : 0;
    var positions = {};
    rawValues.forEach(function (value) {
      var representative = values[0];
      for (var k = 0; k < values.length; k++) {
        if (Math.abs(values[k] - value) <= 30) {
          representative = values[k];
          break;
        }
      }
      positions[value] = (representative - minX) / step;
    });
    return positions;
  }

  function normalizeAxis(nodes, key) {
    var values = [];
    nodes.forEach(function (node) {
      if (values.indexOf(node[key]) === -1) values.push(node[key]);
    });
    values.sort(function (a, b) { return a - b; });

    // Blizzard data can vary by a few coordinate units for nodes on the same
    // row/column (for example 4790 vs 4800). Keep those nodes aligned instead
    // of treating the rounding noise as an extra grid position.
    var slots = {};
    var slotIndex = -1;
    var previousValue = null;
    values.forEach(function (value) {
      if (previousValue === null || value - previousValue > 30) slotIndex++;
      slots[value] = slotIndex;
      previousValue = value;
    });
    return slots;
  }

  function drawNode(svg, node, x, y, selections) {
    var nodeSel = selections[node.id];
    var isSelected = !!nodeSel;
   // TEMP DEBUG — remove later
    if (node.id === 110432) {
      console.log('[drawNode] 110432 — nodeSel:', JSON.stringify(nodeSel));
      console.log('[drawNode] 110432 — node.id type:', typeof node.id);
      console.log('[drawNode] 110432 — selections keys sample:', Object.keys(selections).slice(0,5));
      console.log('[drawNode] 110432 — direct lookup:', selections[110432]);
      console.log('[drawNode] 110432 — string lookup:', selections['110432']);
    }
    var entryIndex = 0;
    if (nodeSel && nodeSel.choiceIndex !== undefined && node.entries && node.entries.length > 1) {
      entryIndex = nodeSel.choiceIndex;
    }
    var entry = (node.entries && node.entries[entryIndex]) || (node.entries && node.entries[0]) || {};

    var iconName = entry.icon || '';
    var spellId  = entry.spellId || entry.visibleSpellId || 0;
    var isChoice = (node.type === 'choice');
    var isOctagon = isChoice;

    var g = createSvgElement('g', {
      'class': 'talent-node'
              + (node.entryNode ? ' entry-node' : '')
              + (isChoice ? ' choice-node' : '')
              + (entry.type === 'active' ? ' active-talent' : ' passive-talent')
              + (isSelected ? ' node-selected' : ' node-unselected'),
      'data-node-id':  node.id,
      'data-spell-id': spellId,
      transform: 'translate(' + x + ',' + y + ')'
    });

    if (isOctagon) {
      var s = NODE_SIZE;
      var c = s * 0.3;
      var points = [
        c + ',0',
        (s - c) + ',0',
        s + ',' + c,
        s + ',' + (s - c),
        (s - c) + ',' + s,
        c + ',' + s,
        '0,' + (s - c),
        '0,' + c
      ].join(' ');
      var oct = createSvgElement('polygon', {
        points: points,
        'class': 'node-shape node-octagon'
      });
      g.appendChild(oct);

      var clipId = 'clip-oct-' + node.id;
      var defs = createSvgElement('defs', {});
      var clip = createSvgElement('clipPath', { id: clipId });
      var clipPoly = createSvgElement('polygon', { points: points });
      clip.appendChild(clipPoly);
      defs.appendChild(clip);
      g.appendChild(defs);

      if (iconName) {
        var img = createSvgElement('image', {
          href: getIconUrl(iconName, spellId),
          x: 0, y: 0,
          width: NODE_SIZE, height: NODE_SIZE,
          'clip-path': 'url(#' + clipId + ')',
          'class': 'node-icon'
        });
        g.appendChild(img);
      }
    } else if (entry.type === 'active') {
      var rect = createSvgElement('rect', {
        x: 0, y: 0,
        width: NODE_SIZE, height: NODE_SIZE,
        rx: 4, ry: 4,
        'class': 'node-shape node-square'
      });
      g.appendChild(rect);

      if (iconName) {
        var rectClipId = 'clip-rect-' + node.id;
        var rectDefs = createSvgElement('defs', {});
        var rectClip = createSvgElement('clipPath', { id: rectClipId });
        var rectClipRect = createSvgElement('rect', {
          x: 0, y: 0, width: NODE_SIZE, height: NODE_SIZE, rx: 4, ry: 4
        });
        rectClip.appendChild(rectClipRect);
        rectDefs.appendChild(rectClip);
        g.appendChild(rectDefs);

        var rectImg = createSvgElement('image', {
          href: getIconUrl(iconName, spellId),
          x: 0, y: 0,
          width: NODE_SIZE, height: NODE_SIZE,
          'clip-path': 'url(#' + rectClipId + ')',
          'class': 'node-icon'
        });
        g.appendChild(rectImg);
      }
    } else {
      var circ = createSvgElement('circle', {
        cx: NODE_SIZE / 2,
        cy: NODE_SIZE / 2,
        r:  NODE_SIZE / 2,
        'class': 'node-shape node-circle'
      });
      g.appendChild(circ);

      if (iconName) {
        var circClipId = 'clip-circ-' + node.id;
        var circDefs = createSvgElement('defs', {});
        var circClip = createSvgElement('clipPath', { id: circClipId });
        var circClipCircle = createSvgElement('circle', {
          cx: NODE_SIZE / 2, cy: NODE_SIZE / 2, r: NODE_SIZE / 2
        });
        circClip.appendChild(circClipCircle);
        circDefs.appendChild(circClip);
        g.appendChild(circDefs);

        var circImg = createSvgElement('image', {
          href: getIconUrl(iconName, spellId),
          x: 0, y: 0,
          width: NODE_SIZE, height: NODE_SIZE,
          'clip-path': 'url(#' + circClipId + ')',
          'class': 'node-icon'
        });
        g.appendChild(circImg);
      }
    }

    if (node.maxRanks && node.maxRanks > 1) {
      var currentRank = nodeSel ? nodeSel.rank : 0;
      var badge = createSvgElement('text', {
        x: NODE_SIZE - 2,
        y: NODE_SIZE - 2,
        'class': 'rank-badge',
        'text-anchor': 'end'
      });
      badge.textContent = currentRank + '/' + node.maxRanks;
      g.appendChild(badge);
    }

    svg.appendChild(g);
  }

  function createSvgElement(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, attrs[k]);
      });
    }
    return el;
  }

  function renderHeroIcon(treeData, selectedSubTreeId) {
    if (heroIconEl) {
      heroIconEl.remove();
      heroIconEl = null;
    }

    var heroPanel = document.getElementById('heroTreePanel');
    if (!heroPanel) return;

    if (!treeData || !treeData.subTreeNodes || !treeData.subTreeNodes[0]) return;

    var subTreeNode = treeData.subTreeNodes[0];
    var entries = subTreeNode.entries;
    if (!entries || entries.length < 1) return;

    var activeEntry = null;

    if (selectedSubTreeId !== null && selectedSubTreeId !== undefined) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].traitSubTreeId === selectedSubTreeId) {
          activeEntry = entries[i];
          break;
        }
      }
    }

    if (!activeEntry) {
      activeEntry = entries[0];
    }

    var atlas = activeEntry.atlasMemberName;
    if (!atlas) return;

    var imgSrc = 'images/hero/' + atlas + '.webp';

    heroIconEl = document.createElement('div');
    heroIconEl.className = 'hero-tree-icon';

    var img = document.createElement('img');
    img.src = imgSrc;
    img.alt = activeEntry.name || '';
    img.onerror = function () {
      heroIconEl.style.display = 'none';
    };

    heroIconEl.appendChild(img);

    var svgEl = heroPanel.querySelector('svg');
    if (svgEl) {
      heroPanel.insertBefore(heroIconEl, svgEl);
    } else {
      heroPanel.appendChild(heroIconEl);
    }
  }

  return {
    init: init,
    renderTree: renderTree,
    renderHeroIcon: renderHeroIcon
  };

})();
