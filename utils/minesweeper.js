const NEIGHBOR_OFFSETS = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0],           [1, 0],
  [-1, 1],  [0, 1],  [1, 1]
]

function createEmptyGrid (rows, cols) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      state: 'closed',
      isMine: false,
      adjacentMines: 0
    }))
  )
}

/**
 * Create a framework-free Minesweeper game engine.
 *
 * Owns board dimensions, first-click safe-zone mine placement, neighbor counts,
 * flood-fill, flag accounting, and win/loss phase transitions.
 */
export function createMinesweeper ({
  rows = 16,
  cols = 30,
  mines = 99,
  random = Math.random
} = {}) {
  if (!Number.isInteger(rows) || rows < 1) {
    throw new RangeError(`rows must be a positive integer, got ${rows}`)
  }
  if (!Number.isInteger(cols) || cols < 1) {
    throw new RangeError(`cols must be a positive integer, got ${cols}`)
  }
  const totalCells = rows * cols
  if (!Number.isInteger(mines) || mines < 0 || mines > totalCells) {
    throw new RangeError(`mines must be an integer between 0 and ${totalCells}, got ${mines}`)
  }

  let grid = createEmptyGrid(rows, cols)
  let status = 'idle'
  let flagCount = 0
  let openedSafeCells = 0

  function inBounds (x, y) {
    return x >= 0 && x < cols && y >= 0 && y < rows
  }

  function forEachNeighbor (x, y, fn) {
    for (const [dx, dy] of NEIGHBOR_OFFSETS) {
      const nx = x + dx
      const ny = y + dy
      if (inBounds(nx, ny)) {
        fn(nx, ny)
      }
    }
  }

  function placeMines (startX, startY) {
    const candidates = []
    const fallbackCandidates = []

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (x === startX && y === startY) {
          continue
        }
        fallbackCandidates.push([x, y])
        if (Math.abs(x - startX) > 1 || Math.abs(y - startY) > 1) {
          candidates.push([x, y])
        }
      }
    }

    const pool = candidates.length >= mines ? candidates : fallbackCandidates
    const minesToPlace = Math.min(mines, pool.length)

    for (let i = 0; i < minesToPlace; i++) {
      const pick = Math.floor(random() * pool.length)
      const [mx, my] = pool.splice(pick, 1)[0]
      grid[my][mx].isMine = true
    }

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (grid[y][x].isMine) {
          continue
        }
        let count = 0
        forEachNeighbor(x, y, (nx, ny) => {
          if (grid[ny][nx].isMine) {
            count++
          }
        })
        grid[y][x].adjacentMines = count
      }
    }
  }

  function floodOpen (startX, startY) {
    const queue = [[startX, startY]]

    while (queue.length > 0) {
      const [x, y] = queue.shift()
      const cell = grid[y][x]
      if (cell.state !== 'closed') {
        continue
      }

      cell.state = 'open'
      if (!cell.isMine) {
        openedSafeCells++
      }

      if (!cell.isMine && cell.adjacentMines === 0) {
        forEachNeighbor(x, y, (nx, ny) => {
          if (grid[ny][nx].state === 'closed') {
            queue.push([nx, ny])
          }
        })
      }
    }
  }

  function getState () {
    return {
      rows,
      cols,
      mines,
      remainingMines: mines - flagCount,
      status,
      board: grid.map(row => row.map(cell => ({ ...cell })))
    }
  }

  function reveal (x, y) {
    if (!inBounds(x, y)) {
      return getState()
    }
    if (status === 'won' || status === 'lost') {
      return getState()
    }

    const cell = grid[y][x]
    if (cell.state !== 'closed') {
      return getState()
    }

    if (status === 'idle') {
      placeMines(x, y)
      status = 'playing'
    }

    if (cell.isMine) {
      cell.state = 'open'
      status = 'lost'
      return getState()
    }

    floodOpen(x, y)

    if (openedSafeCells === totalCells - mines) {
      status = 'won'
    }

    return getState()
  }

  function toggleFlag (x, y) {
    if (!inBounds(x, y) || status !== 'playing') {
      return getState()
    }

    const cell = grid[y][x]
    if (cell.state === 'closed') {
      cell.state = 'flagged'
      flagCount++
    } else if (cell.state === 'flagged') {
      cell.state = 'closed'
      flagCount--
    }

    return getState()
  }

  function reset () {
    grid = createEmptyGrid(rows, cols)
    status = 'idle'
    flagCount = 0
    openedSafeCells = 0
    return getState()
  }

  return {
    reveal,
    toggleFlag,
    reset,
    getState
  }
}
