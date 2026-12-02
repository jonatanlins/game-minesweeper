import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createMinesweeper } from '../utils/minesweeper.js'

function createSeededRandom (seed = 42) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('createMinesweeper', () => {
  it('initializes an idle board with independent cells and full mine count', () => {
    const game = createMinesweeper({ rows: 4, cols: 5, mines: 3 })
    const state = game.getState()

    assert.equal(state.rows, 4)
    assert.equal(state.cols, 5)
    assert.equal(state.mines, 3)
    assert.equal(state.remainingMines, 3)
    assert.equal(state.status, 'idle')
    assert.equal(state.board.length, 4)
    assert.equal(state.board[0].length, 5)
    assert.equal(state.board[0][0].state, 'closed')

    // Mutating snapshot does not mutate internal state
    state.board[0][0].state = 'open'
    assert.equal(game.getState().board[0][0].state, 'closed')
  })

  it('keeps the 3x3 first-click safe zone intact on all corners and edges', () => {
    const corners = [
      [0, 0],
      [29, 0],
      [0, 15],
      [29, 15],
      [15, 0]
    ]

    for (const [startX, startY] of corners) {
      const game = createMinesweeper({
        rows: 16,
        cols: 30,
        mines: 99,
        random: createSeededRandom(12345)
      })

      const state = game.reveal(startX, startY)
      assert.equal(state.status, 'playing')

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = startX + dx
          const ny = startY + dy
          if (nx >= 0 && nx < 30 && ny >= 0 && ny < 16) {
            assert.equal(
              state.board[ny][nx].isMine,
              false,
              `Expected (${nx}, ${ny}) to be safe after first click at (${startX}, ${startY})`
            )
            assert.equal(state.board[ny][nx].state, 'open')
          }
        }
      }

      const mineCount = state.board.flat().filter(cell => cell.isMine).length
      assert.equal(mineCount, 99)
    }
  })

  it('wins when all safe cells are opened, including via flood-fill', () => {
    // 4x4 board, 1 mine, first click at (0, 0) with random = 0.99 places mine at (3, 3)
    const game = createMinesweeper({
      rows: 4,
      cols: 4,
      mines: 1,
      random: () => 0.99
    })

    const afterFirstClick = game.reveal(0, 0)
    assert.equal(afterFirstClick.status, 'won')

    const openCount = afterFirstClick.board.flat().filter(c => c.state === 'open').length
    assert.equal(openCount, 15)
    assert.equal(afterFirstClick.board[3][3].state, 'closed')
    assert.equal(afterFirstClick.board[3][3].isMine, true)
  })

  it('prevents moves after winning', () => {
    const game = createMinesweeper({
      rows: 4,
      cols: 4,
      mines: 1,
      random: () => 0.99
    })

    const won = game.reveal(0, 0)
    assert.equal(won.status, 'won')

    // Trying to reveal the remaining mine or flag after winning is a no-op
    const afterReveal = game.reveal(3, 3)
    assert.equal(afterReveal.status, 'won')
    assert.equal(afterReveal.board[3][3].state, 'closed')

    const afterFlag = game.toggleFlag(3, 3)
    assert.equal(afterFlag.status, 'won')
    assert.equal(afterFlag.board[3][3].state, 'closed')
  })

  it('transitions to lost when revealing a mine and locks the board', () => {
    const game = createMinesweeper({
      rows: 5,
      cols: 5,
      mines: 5,
      random: createSeededRandom(7)
    })

    const first = game.reveal(0, 0)
    assert.equal(first.status, 'playing')

    const mineCell = first.board.flatMap((row, y) =>
      row.map((cell, x) => ({ x, y, ...cell }))
    ).find(c => c.isMine)
    const closedSafeCell = first.board.flatMap((row, y) =>
      row.map((cell, x) => ({ x, y, ...cell }))
    ).find(c => !c.isMine && c.state === 'closed')

    assert.ok(mineCell)
    assert.ok(closedSafeCell)

    const lost = game.reveal(mineCell.x, mineCell.y)
    assert.equal(lost.status, 'lost')
    assert.equal(lost.board[mineCell.y][mineCell.x].state, 'open')

    // Subsequent reveal on a closed safe cell is ignored
    const afterLost = game.reveal(closedSafeCell.x, closedSafeCell.y)
    assert.equal(afterLost.status, 'lost')
    assert.equal(afterLost.board[closedSafeCell.y][closedSafeCell.x].state, 'closed')
  })

  it('tracks remainingMines accurately across flag toggles and protects flagged cells from reveal', () => {
    const game = createMinesweeper({
      rows: 5,
      cols: 5,
      mines: 5,
      random: createSeededRandom(7)
    })

    // Cannot flag before first reveal
    assert.equal(game.toggleFlag(4, 4).board[4][4].state, 'closed')

    const playing = game.reveal(0, 0)
    assert.equal(playing.status, 'playing')

    const target = playing.board.flatMap((row, y) =>
      row.map((cell, x) => ({ x, y, ...cell }))
    ).find(c => c.state === 'closed')
    assert.ok(target)

    const flagged = game.toggleFlag(target.x, target.y)
    assert.equal(flagged.board[target.y][target.x].state, 'flagged')
    assert.equal(flagged.remainingMines, 4)

    // Left-clicking a flagged cell does not open it
    const afterRevealFlagged = game.reveal(target.x, target.y)
    assert.equal(afterRevealFlagged.board[target.y][target.x].state, 'flagged')

    const unflagged = game.toggleFlag(target.x, target.y)
    assert.equal(unflagged.board[target.y][target.x].state, 'closed')
    assert.equal(unflagged.remainingMines, 5)
  })

  it('resets status, remainingMines, and board state completely between games', () => {
    const game = createMinesweeper({
      rows: 5,
      cols: 5,
      mines: 5,
      random: createSeededRandom(7)
    })

    const playing = game.reveal(0, 0)
    const target = playing.board.flatMap((row, y) =>
      row.map((cell, x) => ({ x, y, ...cell }))
    ).find(c => c.state === 'closed')
    assert.ok(target)

    game.toggleFlag(target.x, target.y)
    assert.equal(game.getState().remainingMines, 4)

    const resetState = game.reset()
    assert.equal(resetState.status, 'idle')
    assert.equal(resetState.remainingMines, 5)
    assert.equal(resetState.board.flat().every(c => c.state === 'closed' && !c.isMine), true)
  })

  it('ignores out-of-bounds coordinates and validates configuration', () => {
    const game = createMinesweeper({ rows: 3, cols: 3, mines: 1 })
    assert.equal(game.reveal(-1, 0).status, 'idle')
    assert.equal(game.reveal(3, 0).status, 'idle')
    assert.equal(game.toggleFlag(0, 99).status, 'idle')

    assert.throws(() => createMinesweeper({ rows: 0, cols: 5, mines: 1 }), RangeError)
    assert.throws(() => createMinesweeper({ rows: 3, cols: 3, mines: 10 }), RangeError)
  })
})
