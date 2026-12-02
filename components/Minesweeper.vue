<template>
  <div class="game-table" @click.right.prevent="() => {}">
    <div class="header">
      <span>
        <Icon name="bomb" />
        {{ gameState.remainingMines }}
      </span>

      <button class="reset-button" @click="reset">RESET</button>

      <span>
        {{ formattedTime }}
        <Icon name="clock" />
      </span>
    </div>

    <div
      v-if="statusMessage"
      :class="['game-status', gameState.status]"
      role="status"
    >
      {{ statusMessage }}
    </div>

    <div
      class="grid"
      :style="{
        '--rows': gameState.rows,
        '--cols': gameState.cols
      }"
    >
      <div
        v-for="(row, y) in gameState.board"
        :key="y"
        class="row"
      >
        <div
          v-for="(cell, x) in row"
          :key="x"
          :class="[
            'square',
            cell.state,
            cell.state === 'open' && cell.isMine ? 'value-bomb' : null,
            cell.state === 'open' && !cell.isMine ? `value-${cell.adjacentMines}` : null
          ]"
          @click.right.prevent="flag(x, y)"
          @click.left="play(x, y)"
        >
          <Icon v-if="cell.state === 'flagged'" name="flag" />

          <template v-else-if="cell.state === 'open'">
            <Icon v-if="cell.isMine" name="bomb" />
            <template v-else-if="cell.adjacentMines > 0">
              {{ cell.adjacentMines }}
            </template>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { createMinesweeper } from '~/utils/minesweeper'

export default {
  props: {
    rows: {
      type: Number,
      default: 16
    },
    cols: {
      type: Number,
      default: 30
    },
    mines: {
      type: Number,
      default: 99
    }
  },

  emits: ['status'],

  data () {
    const engine = createMinesweeper({
      rows: this.rows,
      cols: this.cols,
      mines: this.mines
    })

    return {
      engine,
      gameState: engine.getState(),
      time: 0,
      timer: null
    }
  },

  computed: {
    formattedTime () {
      return (Math.floor(this.time / 60) + ':' +
        ('0' + (this.time % 60)).slice(-2))
    },

    statusMessage () {
      if (this.gameState.status === 'won') {
        return 'Você venceu!'
      }
      if (this.gameState.status === 'lost') {
        return 'GAME OVER'
      }
      return ''
    }
  },

  watch: {
    'gameState.status' (nextStatus) {
      this.$emit('status', nextStatus)

      if (nextStatus === 'playing') {
        this.startTimer()
      } else {
        this.stopTimer()
      }

      if (nextStatus === 'idle') {
        this.time = 0
      }
    }
  },

  beforeUnmount () {
    this.stopTimer()
  },

  methods: {
    startTimer () {
      if (!this.timer) {
        this.timer = setInterval(() => {
          this.time++
        }, 1000)
      }
    },

    stopTimer () {
      if (this.timer) {
        clearInterval(this.timer)
        this.timer = null
      }
    },

    play (x, y) {
      this.gameState = this.engine.reveal(x, y)
    },

    flag (x, y) {
      this.gameState = this.engine.toggleFlag(x, y)
    },

    reset () {
      this.stopTimer()
      this.time = 0
      this.gameState = this.engine.reset()
    }
  }
}
</script>

<style lang="scss" scoped>
$ink: #e2e8f0;
$muted: #94a3b8;
$panel: #1e293b;
$edge: #334155;
$closed: #475569;
$closed-hover: #64748b;
$open: #0f172a;
$accent: #38bdf8;
$radius: .4em;
$medium: 600px;

$numbers: (
  1: #38bdf8,
  2: #4ade80,
  3: #f87171,
  4: #a78bfa,
  5: #fb923c,
  6: #2dd4bf,
  7: #e2e8f0,
  8: #94a3b8
);

.game-table {
  background: $panel;
  border: 1px solid $edge;
  border-radius: $radius * 2;
  box-shadow: 0 20px 50px rgba(0, 0, 0, .45);
  color: $ink;
  padding: .75em;
  position: relative;
  user-select: none;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: .75em;

  & > span {
    display: inline-flex;
    align-items: center;
    gap: .4em;
    min-width: 5.5em;
    background: $open;
    border: 1px solid $edge;
    border-radius: $radius;
    font-size: 1.3em;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    padding: .2em .6em;

    &:last-child {
      justify-content: flex-end;
    }
  }
}

.reset-button {
  background: $accent;
  border: 0;
  border-radius: $radius;
  color: #082f49;
  cursor: pointer;
  font-weight: 700;
  letter-spacing: .08em;
  padding: .6em 1.2em;
  transition: transform .15s ease, filter .15s ease;

  &:hover {
    filter: brightness(1.1);
  }

  &:active {
    transform: scale(.96);
  }

  &:focus-visible {
    outline: 2px solid $ink;
    outline-offset: 2px;
  }
}

.game-status {
  animation: pop .3s ease-out;
  backdrop-filter: blur(6px);
  border: 1px solid;
  border-radius: $radius * 2;
  box-shadow: 0 10px 40px rgba(0, 0, 0, .6);
  font-size: 1.8em;
  font-weight: 800;
  left: 50%;
  letter-spacing: .08em;
  padding: .6em 1.2em;
  pointer-events: none;
  position: absolute;
  text-align: center;
  top: 50%;
  transform: translate(-50%, -50%);
  white-space: nowrap;
  z-index: 1;

  &.won {
    background: rgba(20, 83, 45, .85);
    border-color: #4ade80;
    color: #86efac;
  }

  &.lost {
    background: rgba(127, 29, 29, .85);
    border-color: #f87171;
    color: #fca5a5;
  }
}

@keyframes pop {
  from { opacity: 0; transform: translate(-50%, -50%) scale(.9); }
  to { opacity: 1; transform: translate(-50%, -50%); }
}

.grid {
  display: grid;
  grid-template-columns: repeat(var(--rows), minmax(0, 1fr));
  gap: 2px;

  @media (min-width: $medium) {
    grid-template-columns: 1fr;
  }

  .row {
    display: grid;
    grid-template-rows: repeat(var(--cols), minmax(0, 1fr));
    gap: 2px;

    @media (min-width: $medium) {
      grid-template-rows: none;
      grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    }

    .square {
      display: flex;
      align-items: center;
      justify-content: center;
      aspect-ratio: 1;
      min-height: 1em;
      border-radius: $radius * .6;
      box-sizing: border-box;
      font-size: 90%;
      font-weight: 800;
      line-height: 1;

      &.closed,
      &.flagged {
        background: $closed;
        box-shadow: inset 0 -2px 0 rgba(0, 0, 0, .3), inset 0 1px 0 rgba(255, 255, 255, .15);
        cursor: pointer;
        transition: background-color .12s ease, transform .12s ease;
      }

      &.closed:hover {
        background: $closed-hover;
      }

      &.closed:active {
        transform: scale(.92);
      }

      &.flagged {
        color: #fbbf24;
      }

      &.open {
        background: $open;
        animation: reveal .18s ease-out;
      }

      @each $n, $color in $numbers {
        &.value-#{$n} {
          color: $color;
        }
      }

      &.value-bomb {
        background: rgba(248, 113, 113, .25);
        color: #fca5a5;
      }
    }
  }
}

@keyframes reveal {
  from { transform: scale(.85); opacity: .5; }
  to { transform: none; opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
</style>
