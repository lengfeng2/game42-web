<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed, nextTick, watchEffect } from 'vue'
import { useGameStore } from '@/stores/game'
import { GameEngine } from '@/game/GameEngine'
import type { Mole, HitEffect } from '@/types/game'

const gameStore = useGameStore()

const gameContainer = ref<HTMLDivElement | null>(null)
const gameEngine = ref<GameEngine | null>(null)
const displayedMoleIds = ref<Set<string>>(new Set())
const isPaused = computed(() => gameStore.gameStatus === 'paused')

const score = computed(() => gameStore.stats.score)
const timeLeft = computed(() => gameStore.stats.timeLeft)
const comboCount = computed(() => gameStore.combo.count)
const comboMultiplier = computed(() => gameStore.combo.multiplier)
const hits = computed(() => gameStore.stats.hits)
const misses = computed(() => gameStore.stats.misses)
const bombsHit = computed(() => gameStore.stats.bombsHit)

const handleMoleHit = (moleId: string, x: number, y: number) => {
  gameStore.hitMole(moleId, x, y)
}

const syncMoles = () => {
  if (!gameEngine.value) return
  
  const currentMoles = gameStore.moles
  const currentMoleIds = new Set(currentMoles.map(m => m.id))
  
  const addedMoles = currentMoles.filter(m => !displayedMoleIds.value.has(m.id) && m.isVisible)
  const removedIds = Array.from(displayedMoleIds.value).filter(id => !currentMoleIds.has(id))
  
  addedMoles.forEach(mole => {
    if (gameEngine.value) {
      gameEngine.value.showMole(mole)
      displayedMoleIds.value.add(mole.id)
    }
  })
  
  removedIds.forEach(id => {
    if (gameEngine.value) {
      gameEngine.value.hideMole(id)
      displayedMoleIds.value.delete(id)
    }
  })
}

watch(score, (newScore) => {
  if (gameEngine.value) {
    gameEngine.value.updateScore(newScore)
  }
})

watch(timeLeft, (newTime) => {
  if (gameEngine.value) {
    gameEngine.value.updateTime(newTime)
  }
})

watch([comboCount, comboMultiplier], ([count, multiplier]) => {
  if (gameEngine.value) {
    gameEngine.value.updateCombo(count, multiplier)
  }
})

watch(() => gameStore.moles.length, () => {
  syncMoles()
})

watch(() => gameStore.moles, () => {
  syncMoles()
}, { deep: true, immediate: false })

watch(() => gameStore.gameStatus, (status, oldStatus) => {
  if (status === 'playing' && oldStatus !== 'playing') {
    displayedMoleIds.value.clear()
    syncMoles()
  }
})

watch(() => gameStore.hitEffects, (effects) => {
  if (!gameEngine.value || effects.length === 0) return
  
  const latestEffect = effects[effects.length - 1]
  gameEngine.value.showHitEffect(latestEffect)
}, { deep: true })

const togglePause = () => {
  if (gameStore.gameStatus === 'playing') {
    gameStore.pauseGame()
  } else if (gameStore.gameStatus === 'paused') {
    gameStore.resumeGame()
  }
}

const quitGame = () => {
  gameStore.goToMenu()
}

onMounted(async () => {
  await nextTick()
  
  if (gameContainer.value) {
    const width = gameContainer.value.clientWidth
    const height = gameContainer.value.clientHeight
    
    gameEngine.value = new GameEngine({ width, height })
    gameEngine.value.setOnMoleHit(handleMoleHit)
    
    gameContainer.value.appendChild(gameEngine.value.getView())
    
    gameEngine.value.updateScore(score.value)
    gameEngine.value.updateTime(timeLeft.value)
  }
})

onUnmounted(() => {
  if (gameEngine.value) {
    gameEngine.value.destroy()
    gameEngine.value = null
  }
})
</script>

<template>
  <div class="game-page">
    <div class="hud-overlay">
      <div class="hud-left">
        <div class="hud-item">
          <span class="hud-label">分数</span>
          <span class="hud-value score">{{ score }}</span>
        </div>
        <div class="hud-item">
          <span class="hud-label">击中</span>
          <span class="hud-value hits">{{ hits }}</span>
        </div>
        <div class="hud-item">
          <span class="hud-label">漏打</span>
          <span class="hud-value misses">{{ misses }}</span>
        </div>
      </div>
      
      <div class="hud-center">
        <div class="time-display" :class="{ 'warning': timeLeft <= 10 }">
          <span class="time-icon">⏱️</span>
          <span class="time-value">{{ timeLeft }}</span>
          <span class="time-unit">秒</span>
        </div>
        <div class="combo-display" v-if="comboCount >= 3">
          <span class="combo-icon">🔥</span>
          <span class="combo-text">连击 x{{ comboCount }}</span>
          <span class="combo-multiplier">({{ comboMultiplier }}x)</span>
        </div>
      </div>
      
      <div class="hud-right">
        <div class="hud-item">
          <span class="hud-label">炸弹</span>
          <span class="hud-value bombs">{{ bombsHit }}</span>
        </div>
        <button class="hud-btn pause-btn" @click="togglePause">
          {{ isPaused ? '▶️ 继续' : '⏸️ 暂停' }}
        </button>
        <button class="hud-btn quit-btn" @click="quitGame">
          🏠 退出
        </button>
      </div>
    </div>

    <div class="game-container" ref="gameContainer"></div>

    <div class="pause-overlay" v-if="isPaused">
      <div class="pause-panel">
        <h2 class="pause-title">⏸️ 游戏暂停</h2>
        <div class="pause-buttons">
          <button class="pause-btn-primary" @click="togglePause">
            ▶️ 继续游戏
          </button>
          <button class="pause-btn-secondary" @click="quitGame">
            🏠 返回菜单
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.game-page {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.game-container {
  width: 100%;
  height: 100%;
}

.hud-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  pointer-events: none;
  z-index: 10;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.5), transparent);
}

.hud-left, .hud-right {
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: auto;
}

.hud-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.hud-item {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  padding: 8px 15px;
  border-radius: 25px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hud-label {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 500;
}

.hud-value {
  font-size: 1.2rem;
  font-weight: bold;
}

.hud-value.score {
  color: #ffd700;
}

.hud-value.hits {
  color: #4caf50;
}

.hud-value.misses {
  color: #ff9800;
}

.hud-value.bombs {
  color: #f44336;
}

.hud-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 25px;
  font-size: 0.95rem;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.pause-btn {
  background: rgba(255, 193, 7, 0.3);
  color: #fff;
}

.pause-btn:hover {
  background: rgba(255, 193, 7, 0.5);
  transform: scale(1.05);
}

.quit-btn {
  background: rgba(244, 67, 54, 0.3);
  color: #fff;
}

.quit-btn:hover {
  background: rgba(244, 67, 54, 0.5);
  transform: scale(1.05);
}

.time-display {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  padding: 12px 30px;
  border-radius: 50px;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.time-display.warning {
  animation: pulse-warning 0.5s infinite;
  border-color: #f44336;
  background: rgba(244, 67, 54, 0.3);
}

@keyframes pulse-warning {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.time-icon {
  font-size: 1.5rem;
}

.time-value {
  font-size: 2rem;
  font-weight: bold;
  color: #fff;
}

.time-unit {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.7);
}

.combo-display {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.4), rgba(255, 152, 0, 0.4));
  backdrop-filter: blur(10px);
  padding: 8px 20px;
  border-radius: 25px;
  border: 2px solid rgba(255, 215, 0, 0.5);
  animation: combo-glow 1s infinite;
}

@keyframes combo-glow {
  0%, 100% { box-shadow: 0 0 10px rgba(255, 215, 0, 0.5); }
  50% { box-shadow: 0 0 20px rgba(255, 215, 0, 0.8); }
}

.combo-icon {
  font-size: 1.3rem;
}

.combo-text {
  font-size: 1.2rem;
  font-weight: bold;
  color: #fff;
}

.combo-multiplier {
  font-size: 1rem;
  color: #ffd700;
  font-weight: bold;
}

.pause-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  backdrop-filter: blur(5px);
}

.pause-panel {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 50px;
  border-radius: 30px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.pause-title {
  font-size: 2rem;
  color: #fff;
  margin-bottom: 30px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.pause-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.pause-btn-primary, .pause-btn-secondary {
  padding: 15px 40px;
  font-size: 1.1rem;
  font-weight: bold;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.pause-btn-primary {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: #fff;
}

.pause-btn-primary:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 20px rgba(76, 175, 80, 0.4);
}

.pause-btn-secondary {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.pause-btn-secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}
</style>
