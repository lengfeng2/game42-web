<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'

const gameStore = useGameStore()

const score = computed(() => gameStore.stats.score)
const hits = computed(() => gameStore.stats.hits)
const misses = computed(() => gameStore.stats.misses)
const maxCombo = computed(() => gameStore.stats.maxCombo)
const bombsHit = computed(() => gameStore.stats.bombsHit)
const highScore = computed(() => gameStore.highScore)
const difficulty = computed(() => gameStore.difficulty)

const isNewRecord = computed(() => score.value >= highScore.value && score.value > 0)

const accuracy = computed(() => {
  const total = hits.value + misses.value
  if (total === 0) return 0
  return Math.round((hits.value / total) * 100)
})

const getDifficultyLabel = (diff: string): string => {
  switch (diff) {
    case 'easy': return '简单模式'
    case 'medium': return '普通模式'
    case 'hard': return '困难模式'
    default: return '普通模式'
  }
}

const getGrade = (): { label: string; color: string; icon: string } => {
  const s = score.value
  if (s >= 1000) return { label: 'S级', color: 'text-yellow-400', icon: '👑' }
  if (s >= 500) return { label: 'A级', color: 'text-purple-400', icon: '⭐' }
  if (s >= 300) return { label: 'B级', color: 'text-blue-400', icon: '🎯' }
  if (s >= 150) return { label: 'C级', color: 'text-green-400', icon: '👍' }
  return { label: 'D级', color: 'text-gray-400', icon: '💪' }
}

const playAgain = () => {
  gameStore.restartGame()
}

const goToMenu = () => {
  gameStore.goToMenu()
}
</script>

<template>
  <div class="result-page">
    <div class="content">
      <div class="result-header">
        <h1 class="game-over-title">游戏结束</h1>
        <div class="difficulty-badge">
          {{ getDifficultyLabel(difficulty) }}
        </div>
      </div>

      <div class="new-record" v-if="isNewRecord">
        <span class="record-icon">🎉</span>
        <span class="record-text">新纪录!</span>
        <span class="record-icon">🎉</span>
      </div>

      <div class="score-section">
        <div class="grade-display" :class="getGrade().color">
          <span class="grade-icon">{{ getGrade().icon }}</span>
          <span class="grade-label">{{ getGrade().label }}</span>
        </div>
        
        <div class="main-score">
          <span class="score-label">最终得分</span>
          <span class="score-value">{{ score }}</span>
        </div>

        <div class="high-score-info">
          <span class="high-score-label">最高分</span>
          <span class="high-score-value">{{ Math.max(score, highScore) }}</span>
        </div>
      </div>

      <div class="stats-section">
        <h3 class="stats-title">详细统计</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-icon hits">✅</div>
            <div class="stat-info">
              <span class="stat-label">击中</span>
              <span class="stat-value">{{ hits }}</span>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-icon misses">❌</div>
            <div class="stat-info">
              <span class="stat-label">漏打</span>
              <span class="stat-value">{{ misses }}</span>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-icon accuracy">🎯</div>
            <div class="stat-info">
              <span class="stat-label">命中率</span>
              <span class="stat-value">{{ accuracy }}%</span>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-icon combo">🔥</div>
            <div class="stat-info">
              <span class="stat-label">最高连击</span>
              <span class="stat-value">{{ maxCombo }}</span>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-icon bombs">💣</div>
            <div class="stat-info">
              <span class="stat-label">踩中炸弹</span>
              <span class="stat-value">{{ bombsHit }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="action-buttons">
        <button class="btn primary" @click="playAgain">
          <span class="btn-icon">🔄</span>
          再来一局
        </button>
        <button class="btn secondary" @click="goToMenu">
          <span class="btn-icon">🏠</span>
          返回菜单
        </button>
      </div>

      <div class="share-section" v-if="score > 0">
        <p class="share-text">
          我在打地鼠游戏中获得了 <strong>{{ score }}</strong> 分！
          <span v-if="isNewRecord"> 🏆 创造了新纪录!</span>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.result-page {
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
  max-width: 600px;
  padding: 40px 20px;
}

.result-header {
  text-align: center;
  margin-bottom: 20px;
}

.game-over-title {
  font-size: 2.5rem;
  font-weight: bold;
  color: #fff;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.3);
  margin: 0 0 15px 0;
}

.difficulty-badge {
  display: inline-block;
  padding: 8px 20px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 25px;
  color: #fff;
  font-weight: bold;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.new-record {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  padding: 15px;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.4), rgba(255, 152, 0, 0.4));
  border-radius: 15px;
  margin-bottom: 25px;
  border: 2px solid rgba(255, 215, 0, 0.5);
  animation: record-pulse 1.5s infinite;
}

@keyframes record-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

.record-icon {
  font-size: 1.8rem;
}

.record-text {
  font-size: 1.3rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.score-section {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 25px;
  padding: 30px;
  margin-bottom: 25px;
  text-align: center;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.grade-display {
  margin-bottom: 20px;
}

.grade-icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 10px;
}

.grade-label {
  font-size: 2rem;
  font-weight: bold;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.text-yellow-400 { color: #ffd700; }
.text-purple-400 { color: #a855f7; }
.text-blue-400 { color: #60a5fa; }
.text-green-400 { color: #4ade80; }
.text-gray-400 { color: #9ca3af; }

.main-score {
  margin-bottom: 15px;
}

.score-label {
  display: block;
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 5px;
}

.score-value {
  font-size: 4rem;
  font-weight: bold;
  color: #ffd700;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.3);
}

.high-score-info {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 20px;
  background: rgba(255, 215, 0, 0.2);
  border-radius: 25px;
}

.high-score-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
}

.high-score-value {
  color: #ffd700;
  font-weight: bold;
  font-size: 1.1rem;
}

.stats-section {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 25px;
  margin-bottom: 25px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.stats-title {
  text-align: center;
  color: #fff;
  font-size: 1.2rem;
  margin-bottom: 20px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 15px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  transition: all 0.3s ease;
}

.stat-item:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
}

.stat-icon {
  font-size: 1.8rem;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.7);
}

.stat-value {
  font-size: 1.4rem;
  font-weight: bold;
  color: #fff;
}

.action-buttons {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
}

.btn {
  flex: 1;
  padding: 18px 30px;
  font-size: 1.1rem;
  font-weight: bold;
  border: none;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn.primary {
  background: linear-gradient(135deg, #4caf50 0%, #45a049 100%);
  color: #fff;
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.4);
}

.btn.primary:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 30px rgba(76, 175, 80, 0.5);
}

.btn.secondary {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.btn.secondary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-3px);
}

.btn-icon {
  font-size: 1.3rem;
}

.share-section {
  text-align: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
}

.share-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  line-height: 1.5;
}

.share-text strong {
  color: #ffd700;
  font-size: 1.2rem;
}
</style>
