const wallContainer = document.getElementById('tile-wall');
const contentContainer = document.querySelector('.container');
const colors = [
  '#e4d8c4', // Cream
  '#c5a283', // Tan
  '#f5cb12', // Cadmium Yellow
  '#74161a', // Deep Oxblood Red
  '#23527c', // Deep Cobalt Blue
  '#12482c'  // Deep Hunter Green
];

let colorCache = [];
let lastCols = 0;

function getNextColor(index, cols) {
  const col = index % cols;
  const row = Math.floor(index / cols);
  const blockedColors = new Set();

  // Block a color only if the two tiles immediately to the left are identical
  if (col >= 2) {
    const left1 = colorCache[index - 1];
    const left2 = colorCache[index - 2];
    if (left1 === left2) {
      blockedColors.add(left1);
    }
  }

  // Block a color only if the two tiles immediately above are identical
  if (row >= 2) {
    const top1 = colorCache[index - cols];
    const top2 = colorCache[index - cols * 2];
    if (top1 === top2) {
      blockedColors.add(top1);
    }
  }

  const validColors = colors.filter(c => !blockedColors.has(c));
  return validColors[Math.floor(Math.random() * validColors.length)];
}

function updateWall() {
  // Clear the container
  wallContainer.innerHTML = '';

  // 1. Add probe tile to let CSS Grid lay out the columns
  const probe = document.createElement('div');
  probe.className = 'tile';
  wallContainer.appendChild(probe);

  // 2. Read the browser's computed grid-template-columns
  const computedStyle = window.getComputedStyle(wallContainer);
  const columnsStyle = computedStyle.getPropertyValue('grid-template-columns');
  const cols = columnsStyle.trim().split(/\s+/).length;

  // Reset cache if column count changed so neighbor checks stay accurate
  if (cols !== lastCols) {
    colorCache = [];
    lastCols = cols;
  }

  // 3. Measure rendered tile height and gap
  const tileHeight = probe.getBoundingClientRect().height || 40;
  const gap = parseFloat(computedStyle.getPropertyValue('gap')) || 0;

  // 4. Calculate total height of the content or viewport
  const contentHeight = contentContainer ? contentContainer.offsetHeight + contentContainer.offsetTop : 0;
  const totalTargetHeight = Math.max(window.innerHeight, contentHeight);

  const rows = Math.ceil(totalTargetHeight / (tileHeight + gap));
  const totalTilesNeeded = cols * rows;

  // 5. Expand cache using neighbor-aware color selection
  while (colorCache.length < totalTilesNeeded) {
    colorCache.push(getNextColor(colorCache.length, cols));
  }

  // 6. Color the probe tile and generate the rest via DocumentFragment
  probe.style.backgroundColor = colorCache[0];

  const fragment = document.createDocumentFragment();
  for (let i = 1; i < totalTilesNeeded; i++) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.style.backgroundColor = colorCache[i];
    fragment.appendChild(tile);
  }

  wallContainer.appendChild(fragment);
}

// Initial build
updateWall();

// Debounce helper to keep updates performant
let debounceTimer;
function debouncedUpdate() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(updateWall, 80);
}

// 1. Re-render when browser window resizes
window.addEventListener('resize', debouncedUpdate);

// 2. Re-render whenever collapsible lists/content expand or shrink
if (window.ResizeObserver && contentContainer) {
  const contentObserver = new ResizeObserver(debouncedUpdate);
  contentObserver.observe(contentContainer);
}

// Injects a curved, hand-drawn SVG underline into every project headline
function initHandDrawnUnderlines() {
  const curves = [
    // Gentle upward arc with a slight flick at the end
    "M 2 7 Q 65 2, 130 6 T 198 4",
    // Subtle wave/dip like a fast horizontal pencil stroke
    "M 2 5 Q 55 9, 115 5 T 198 6"
  ];

  document.querySelectorAll('.headline-text').forEach((el, index) => {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "pencil-underline");
    svg.setAttribute("viewBox", "0 0 200 10");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", curves[index % curves.length]);

    svg.appendChild(path);
    el.appendChild(svg);
  });
}

initHandDrawnUnderlines();