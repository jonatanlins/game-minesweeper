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
$black: #222;
$medium: 600px;
$radius: .25em;
$thickness: 2px;

.game-table {
  border: $thickness solid $black;
  border-radius: $radius;
  padding: .5em;
  user-select: none;
}

.header {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: .5em;

  & > * {
    border: $thickness solid $black;
    border-radius: $radius;
    font-size: 1.3em;
    padding: .2em .5em;
  }
}

button,
.btn {
  border: $thickness solid $black;
  background-color: transparent;
  transition: all .2s ease;
  color: $black;
  cursor: pointer;

  &:hover {
    box-shadow: 0 0 .5em rgba(0, 0, 0, .8);
  }

  &:active {
    transform: none;
    box-shadow: none;
  }
}

.game-status {
  margin-bottom: .5em;
  padding: .35em .6em;
  border: $thickness solid $black;
  border-radius: $radius;
  text-align: center;
  font-weight: 700;
  letter-spacing: .04em;

  &.won {
    background-color: #dcfce7;
    color: #166534;
    border-color: #166534;
  }

  &.lost {
    background-color: #fee2e2;
    color: #991b1b;
    border-color: #991b1b;
  }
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
      font-size: 100%;
      border-radius: $radius;
      box-sizing: border-box;

      &.closed {
        @extend .btn;
        border: $thickness solid $black;
      }

      &.flagged {
        border: $thickness solid $black;
        cursor: pointer;
      }

      &.value-bomb {
        background-color: #fee2e2;
        color: #991b1b;
      }
    }
  }
}
</style>
