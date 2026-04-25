<script setup lang="ts">
import { useGameStore } from '@/stores/game'
import { computed } from 'vue'
import type { Difficulty } from '@/types/game'

const gameStore = useGameStore()

const highScore = computed(() => gameStore.highScore)
const selectedDifficulty = computed(() => gameStore.difficulty)

const difficulties: { value: Difficulty; label: string; desc: string; color: string }[] = [
  { value: 'easy', label: '简单模式', desc: '60秒 · 3只地鼠', color: 'bg-green-500 hover:bg-green-600' },
  { value: 'medium', label: '普通模式', desc: '45秒 · 4只地鼠', color: 'bg-yellow-500 hover:bg-yellow-600' },
  { value: 'hard', label: '困难模式', desc: '30秒 · 5只地鼠', color: 'bg-red-500 hover:bg-red-600' }
]

const selectDifficulty = (difficulty: Difficulty) => {
  gameStore.setDifficulty(difficulty)
}

const startGame = () => {
  gameStore.startGame()
}
</script>

<template>
  <div class="start-page">
    <div class="content">
      <div class="title-section">
        <h1 class="game-title">🔨 打地鼠 🔨</h1>
        <p class="subtitle">Whack-a-Mole</p>
      </div>

      <div class="high-score" v-if="highScore > 0">
        <span class="trophy">🏆</span>
        <span class="score-text">最高分: {{ highScore }}</span>
      </div>

      <div class="difficulty-section">
        <h2 class="section-title">选择难度</h2>
        <div class="difficulty-buttons">
          <button
            v-for="diff in difficulties"
            :key="diff.value"
            class="difficulty-btn"
            :class="[
              diff.color,
              { 'selected': selectedDifficulty === diff.value }
            ]"
            @click="selectDifficulty(diff.value)"
          >
            <div class="btn-label">{{ diff.label }}</div>
            <div class="btn-desc">{{ diff.desc }}</div>
            <div class="checkmark" v-if="selectedDifficulty === diff.value">✓</div>
          </button>
        </div>
      </div>

      <button class="start-btn" @click="startGame">
        <span class="start-icon">🎮</span>
        开始游戏
      </button>

      <div class="instructions">
        <h3 class="instructions-title">游戏说明</h3>
        <div class="instruction-items">
          <div class="instruction-item">
            <span class="mole-icon brown">🐹</span>
            <span>普通地鼠 +10分</span>
          </div>
          <div class="instruction-item">
            <span class="mole-icon gold">👑</span>
            <span>金色地鼠 +30分</span>
          </div>
          <div class="instruction-item">
            <span class="mole-icon green">⭐</span>
            <span>奖励地鼠 +50分</span>
          </div>
          <div class="instruction-item">
            <span class="mole-icon rainbow">🌈</span>
            <span>特殊地鼠 +100分</span>
          </div>
          <div class="instruction-item">
            <span class="mole-icon bomb">💣</span>
            <span>炸弹 -20分 (避开!)</span>
          </div>
          <div class="instruction-item">
            <span class="mole-icon combo">🔥</span>
            <span>连击加成 (3连击开始)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-page {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: auto;
}

.content {
  width: 100%;
  max-width: 800px;
  padding: 40px 20px;
}

.title-section {
  text-align: center;
  margin-bottom: 30px;
}

.game-title {
  font-size: 4rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 4px 4px 0 rgba(0, 0, 0, 0.3),
               -2px -2px 0 rgba(255, 255, 255, 0.1);
  margin: 0;
  animation: bounce 2s infinite;
}

.subtitle {
  font-size: 1.2rem;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 10px;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.high-score {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(255, 215, 0, 0.2);
  border: 2px solid rgba(255, 215, 0, 0.5);
  border-radius: 50px;
  padding: 15px 30px;
  margin-bottom: 30px;
  max-width: 300px;
  margin-left: auto;
  margin-right: auto;
}

.trophy {
  font-size: 1.8rem;
}

.score-text {
  font-size: 1.3rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.difficulty-section {
  margin-bottom: 30px;
}

.section-title {
  text-align: center;
  color: #fff;
  font-size: 1.5rem;
  margin-bottom: 20px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.difficulty-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.difficulty-btn {
  position: relative;
  padding: 20px 30px;
  border: none;
  border-radius: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 160px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

.difficulty-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.difficulty-btn.selected {
  transform: scale(1.05);
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.5),
              0 8px 25px rgba(0, 0, 0, 0.3);
}

.btn-label {
  font-size: 1.1rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.btn-desc {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.9);
  margin-top: 5px;
}

.checkmark {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 30px;
  height: 30px;
  background: #4caf50;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: bold;
  font-size: 1rem;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
}

.start-btn {
  display: block;
  width: 100%;
  max-width: 400px;
  margin: 30px auto;
  padding: 20px 40px;
  font-size: 1.5rem;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 6px 20px rgba(245, 87, 108, 0.4);
}

.start-btn:hover {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 8px 30px rgba(245, 87, 108, 0.5);
}

.start-btn:active {
  transform: translateY(0);
}

.start-icon {
  margin-right: 10px;
}

.instructions {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 25px;
  margin-top: 30px;
}

.instructions-title {
  text-align: center;
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 15px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.instruction-items {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.instruction-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.instruction-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(5px);
}

.mole-icon {
  font-size: 1.3rem;
}

.instruction-item span:last-child {
  color: #fff;
  font-size: 0.95rem;
}
</style>
