<script setup lang="ts">
import { useGameStore } from './stores/game'
import { computed } from 'vue'
import StartPage from './components/StartPage.vue'
import GamePage from './components/GamePage.vue'
import ResultPage from './components/ResultPage.vue'

const gameStore = useGameStore()

const currentPage = computed(() => {
  return gameStore.gameStatus
})
</script>

<template>
  <div class="game-container">
    <StartPage v-if="currentPage === 'idle'" />
    <GamePage v-else-if="currentPage === 'playing' || currentPage === 'paused'" />
    <ResultPage v-else-if="currentPage === 'finished'" />
  </div>
</template>

<style scoped>
.game-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
