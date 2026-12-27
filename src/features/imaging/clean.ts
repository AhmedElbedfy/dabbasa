/**
 * "Clean scan": turns a photo of a page into something that looks scanned. It estimates how bright
 * the bare paper is around each point, then divides that out, so shadows and yellow light go away
 * and the paper turns white. Coloured ink and stamps keep their colour. Pure: works on RGBA pixels in place.
 */
const CELLS = 24;
/** Shaded paper keeps at least this share of its neighbour's brightness from one cell to the next. */
const FALLOFF = 0.88;
const BLACK = 0.18;
const WHITE = 0.9;

export function cleanScan(data: Uint8ClampedArray, width: number, height: number): void {
  const cell = Math.max(1, Math.ceil(Math.max(width, height) / CELLS));
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const paper = smooth(spread(paperGrid(data, width, height, cell, cols, rows), cols, rows), cols, rows);

  // One lookup row per channel keeps the inner loop to a single multiplication and a clamp.
  const gainRow = new Float32Array(width * 3);
  const range = 1 / (WHITE - BLACK);
  for (let y = 0; y < height; y += 1) {
    const gy = Math.min(rows - 1, Math.max(0, (y + 0.5) / cell - 0.5));
    const y0 = Math.floor(gy);
    const y1 = Math.min(rows - 1, y0 + 1);
    const fy = gy - y0;
    for (let x = 0; x < width; x += 1) {
      const gx = Math.min(cols - 1, Math.max(0, (x + 0.5) / cell - 0.5));
      const x0 = Math.floor(gx);
      const x1 = Math.min(cols - 1, x0 + 1);
      const fx = gx - x0;
      for (let c = 0; c < 3; c += 1) {
        const top = paper[(y0 * cols + x0) * 3 + c] * (1 - fx) + paper[(y0 * cols + x1) * 3 + c] * fx;
        const bottom = paper[(y1 * cols + x0) * 3 + c] * (1 - fx) + paper[(y1 * cols + x1) * 3 + c] * fx;
        gainRow[x * 3 + c] = 1 / Math.max(1, top * (1 - fy) + bottom * fy);
      }
    }
    for (let x = 0, i = y * width * 4; x < width; x += 1, i += 4) {
      for (let c = 0; c < 3; c += 1) data[i + c] = (data[i + c] * gainRow[x * 3 + c] - BLACK) * range * 255;
    }
  }
}

/** The brightest common colour in each cell: the paper between the letters. */
function paperGrid(data: Uint8ClampedArray, width: number, height: number, cell: number, cols: number, rows: number): Float32Array {
  const grid = new Float32Array(cols * rows * 3);
  const step = Math.max(1, Math.floor(cell / 24));
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const samples: [number, number, number, number][] = [];
      for (let y = row * cell; y < Math.min(height, (row + 1) * cell); y += step) {
        for (let x = col * cell; x < Math.min(width, (col + 1) * cell); x += step) {
          const i = (y * width + x) * 4;
          samples.push([data[i] + data[i + 1] + data[i + 2], data[i], data[i + 1], data[i + 2]]);
        }
      }
      samples.sort((a, b) => a[0] - b[0]);
      const pick = samples[Math.floor((samples.length - 1) * 0.8)];
      grid.set(pick.slice(1), (row * cols + col) * 3);
    }
  }
  return grid;
}

/**
 * Light falls off slowly across a page, but a picture or a line of ink starts suddenly. So no cell may be
 * more than a step darker than its brightest neighbour: cells that are take the paper next to them.
 */
function spread(grid: Float32Array, cols: number, rows: number): Float32Array {
  let current = grid;
  for (let pass = 0; pass < CELLS; pass += 1) {
    let changed = false;
    current = overNeighbours(current, cols, rows, (values, own) => {
      const best = values.reduce((a, b) => (sum(b) > sum(a) ? b : a));
      if (sum(own) >= sum(best) * FALLOFF) return own;
      changed = true;
      return best.map((v) => v * FALLOFF);
    });
    if (!changed) break;
  }
  return current;
}

const sum = (v: number[]) => v[0] + v[1] + v[2];

function smooth(grid: Float32Array, cols: number, rows: number): Float32Array {
  return overNeighbours(grid, cols, rows, (values) => [0, 1, 2].map((c) => values.reduce((total, v) => total + v[c], 0) / values.length));
}

function overNeighbours(grid: Float32Array, cols: number, rows: number, join: (values: number[][], own: number[]) => number[]): Float32Array {
  const out = new Float32Array(grid.length);
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const values: number[][] = [];
      for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r += 1) {
        for (let c = Math.max(0, col - 1); c <= Math.min(cols - 1, col + 1); c += 1) {
          const i = (r * cols + c) * 3;
          values.push([grid[i], grid[i + 1], grid[i + 2]]);
        }
      }
      const at = (row * cols + col) * 3;
      out.set(join(values, [grid[at], grid[at + 1], grid[at + 2]]), at);
    }
  }
  return out;
}
