<template>
  <div
    :class="['app', { 'game-over': gameOver }]"
  >
    <svg class="filters" aria-hidden="true" width="0" height="0">
      <defs>
        <filter id="chromatic" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="r" dx="-1.5" dy="0" result="r2" />
          <feOffset in="b" dx="1.5" dy="0" result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </defs>
    </svg>

    <main class="container">
      <h1 class="title">
        Minesweeper
      </h1>

      <Minesweeper class="game" @status="gameOver = $event === 'lost'" />
    </main>
  </div>
</template>

<script>
export default {
  data () {
    return { gameOver: false }
  }
}
</script>

<style lang="scss">
html, body {
  font-family: "Source Sans Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  background: #020617;
}

*, *:before, *:after {
  box-sizing: border-box;
  margin: 0;
}
</style>

<style lang="scss" scoped>
.filters {
  position: absolute;
}

.app {
  min-height: 100vh;
  color: #e2e8f0;
  background: radial-gradient(circle 700px at 50% 50%, #1e293b, #020617 80%);
  transition: filter .3s ease;

  &.game-over {
    filter: url(#chromatic);
  }
}

.container {
  min-height: 100vh;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1rem;
}

.title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: #fff;
}

.game {
  width: 650px;
  max-width: 100%;
}
</style>
