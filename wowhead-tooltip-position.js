(() => {
  let activeItemLink = null;
  const attachedTooltips = new WeakSet();

  function positionTooltip(tooltip) {
    const link = activeItemLink;
    if (!link || !link.isConnected || tooltip.dataset.visible !== 'yes') return;

    const anchor = link.getBoundingClientRect();
    const tip = tooltip.getBoundingClientRect();
    if (!anchor.width || !anchor.height || !tip.width || !tip.height) return;

    const gap = 12;
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = window.innerHeight;
    const rightX = anchor.right + gap;
    const leftX = anchor.left - tip.width - gap;
    let left = rightX + tip.width <= viewportWidth - 8 ? rightX : leftX;
    left = Math.max(8, Math.min(left, viewportWidth - tip.width - 8));

    let top = anchor.top + (anchor.height - tip.height) / 2;
    top = tip.height >= viewportHeight - 16
      ? 8
      : Math.max(8, Math.min(top, viewportHeight - tip.height - 8));

    tooltip.style.position = 'fixed';
    tooltip.style.zIndex = '1000000';
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function attachTooltip(tooltip) {
    if (attachedTooltips.has(tooltip)) return;
    attachedTooltips.add(tooltip);
    tooltip.addEventListener('show', () => positionTooltip(tooltip));
  }

  function scanTooltips(node) {
    if (!(node instanceof Element)) return;
    if (node.matches('.wowhead-tooltip')) attachTooltip(node);
    node.querySelectorAll('.wowhead-tooltip').forEach(attachTooltip);
  }

  document.addEventListener('pointerover', (event) => {
    const link = event.target.closest('a[data-wowhead^="item="]');
    if (link) activeItemLink = link;
  }, true);

  document.addEventListener('pointerout', (event) => {
    if (!activeItemLink || !activeItemLink.contains(event.target)) return;
    const next = event.relatedTarget;
    if (next instanceof Node && (activeItemLink.contains(next) || next.closest?.('.wowhead-tooltip'))) return;
    activeItemLink = null;
  }, true);

  function observeBody() {
    new MutationObserver((mutations) => {
      mutations.forEach((mutation) => mutation.addedNodes.forEach(scanTooltips));
      const tooltip = document.querySelector('.wowhead-tooltip');
      if (tooltip) attachTooltip(tooltip);
    }).observe(document.body, { childList: true, subtree: true });
    scanTooltips(document.body);
  }

  if (document.body) observeBody();
  else document.addEventListener('DOMContentLoaded', observeBody, { once: true });

  window.addEventListener('scroll', () => {
    const tooltip = document.querySelector('.wowhead-tooltip');
    if (tooltip) positionTooltip(tooltip);
  }, true);
})();
