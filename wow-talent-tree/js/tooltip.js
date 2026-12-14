/**
 * Tooltip system — fetches from Wowhead API, shows under cursor
 * Uses position: fixed to avoid container offset issues
 */

var TalentTooltip = (function () {

  var tooltipEl = null;
  var tooltipCache = {};
  var currentSpellId = null;
  var WOWHEAD_TOOLTIP_API = 'https://nether.wowhead.com/tooltip/spell/';
  var language = new URLSearchParams(location.search).get('lang') || 'ru';
  var LOCALE = language === 'en' ? 0 : language === 'es' ? 6 : 8;

  function init() {
    tooltipEl = document.getElementById('tooltip');
    if (!tooltipEl) {
      tooltipEl = document.createElement('div');
      tooltipEl.id = 'tooltip';
      tooltipEl.className = 'wh-tooltip';
      document.body.appendChild(tooltipEl);
    }

    // Mouse events
    document.addEventListener('mouseover', onMouseOver, true);
    document.addEventListener('mousemove', onMouseMove, true);
    document.addEventListener('mouseout', onMouseOut, true);

    // Prevent click on talent links
    document.addEventListener('click', function (e) {
      var link = findTalentLink(e.target);
      if (link) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);

    // Touch: tap to show, tap elsewhere to hide
    document.addEventListener('touchstart', function (e) {
      var link = findTalentLink(e.target);
      if (link) {
        e.preventDefault();
        var spellId = link.getAttribute('data-spell-id');
        if (spellId) {
          var touch = e.touches[0];
          showTooltip(parseInt(spellId), touch.clientX, touch.clientY);
        }
      } else if (!tooltipEl.contains(e.target)) {
        hideTooltip();
      }
    }, { passive: false });

    console.log('[Tooltip] Initialized');
  }

  function onMouseOver(e) {
    var link = findTalentLink(e.target);
    if (!link) return;
    var spellId = link.getAttribute('data-spell-id');
    if (spellId) {
      showTooltip(parseInt(spellId), e.clientX, e.clientY);
    }
  }

  function onMouseMove(e) {
    if (tooltipEl.style.display !== 'block') return;
    positionTooltip(e.clientX, e.clientY);
  }

  function onMouseOut(e) {
    var link = findTalentLink(e.target);
    if (link) {
      // Check if moving to another element within same link
      var related = e.relatedTarget;
      if (related && link.contains(related)) return;
      hideTooltip();
    }
  }

  function findTalentLink(el) {
    var node = el;
    var depth = 0;
    while (node && depth < 15) {
      if (node.getAttribute && node.getAttribute('data-spell-id')) {
        return node;
      }
      node = node.parentNode;
      depth++;
    }
    return null;
  }

    function showTooltip(spellId, clientX, clientY) {
    currentSpellId = spellId;

    if (tooltipCache[spellId]) {
      renderTooltip(tooltipCache[spellId]);
      positionTooltip(clientX, clientY);
      return;
    }

    // Скрываем тултип пока грузится
    tooltipEl.style.display = 'none';

    var url = WOWHEAD_TOOLTIP_API + spellId + '?dataEnv=1&locale=' + LOCALE;

    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        tooltipCache[spellId] = data;
        if (currentSpellId === spellId) {
          renderTooltip(data);
          positionTooltip(clientX, clientY);
        }
      })
      .catch(function () {});
  }

  function renderTooltip(data) {
    if (!data) {
      hideTooltip();
      return;
    }

    var html = '';
    if (data.tooltip) {
      html = data.tooltip;
    } else if (data.name) {
      html = '<div class="wh-tooltip-simple"><b>' + escapeHtml(data.name) + '</b></div>';
    }

    if (html) {
      tooltipEl.innerHTML = html;
      tooltipEl.style.display = 'block';
    }
  }

  function positionTooltip(clientX, clientY) {
    // Position using fixed coordinates — directly under cursor
    var tipW = tooltipEl.offsetWidth || 300;
    var tipH = tooltipEl.offsetHeight || 100;
    var winW = window.innerWidth;
    var winH = window.innerHeight;

    var left = clientX + 12;
    var top = clientY + 16;

    // Keep on screen — flip if needed
    if (left + tipW > winW - 8) {
      left = clientX - tipW - 12;
    }
    if (top + tipH > winH - 8) {
      top = clientY - tipH - 16;
    }
    if (left < 4) left = 4;
    if (top < 4) top = 4;

    tooltipEl.style.left = left + 'px';
    tooltipEl.style.top = top + 'px';
  }

  function hideTooltip() {
    currentSpellId = null;
    if (tooltipEl) {
      tooltipEl.style.display = 'none';
      tooltipEl.innerHTML = '';
    }
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return {
    init: init,
    show: showTooltip,
    hide: hideTooltip
  };

})();
