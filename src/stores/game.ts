import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { soundManager } from '@/game/SoundManager'
import type { 
  GameStatus, 
  Difficulty, 
  GameConfig, 
  GameStats, 
  Mole, 
  MoleType,
  Combo,
  HitEffect 
} from '@/types/game'

const DIFFICULTY_CONFIGS: Record<Difficulty, GameConfig> = {
  easy: {
    difficulty: 'easy',
    gameTime: 60,
    maxMoles: 3,
    moleAppearTime: 2000,
    moleSpawnInterval: 1500
  },
  medium: {
    difficulty: 'medium',
    gameTime: 45,
    maxMoles: 4,
    moleAppearTime: 1500,
    moleSpawnInterval: 1200
  },
  hard: {
    difficulty: 'hard',
    gameTime: 30,
    maxMoles: 5,
    moleAppearTime: 1000,
    moleSpawnInterval: 800
  }
}

interface MoleTypeConfig {
  weight: number
  points: number
  timeBonus?: number
}

const MOLE_TYPES_CONFIG: Record<MoleType, MoleTypeConfig> = {
  normal: { weight: 60, points: 10 },
  gold: { weight: 15, points: 30, timeBonus: 3 },
  bonus: { weight: 10, points: 50, timeBonus: 5 },
  bomb: { weight: 10, points: -20 },
  special: { weight: 5, points: 100, timeBonus: 10 }
}

export const useGameStore = defineStore('game', () => {
  const gameStatus = ref<GameStatus>('idle')
  const difficulty = ref<Difficulty>('medium')
  const config = ref<GameConfig>(DIFFICULTY_CONFIGS.medium)
  
  const stats = ref<GameStats>({
    score: 0,
    hits: 0,
    misses: 0,
    bombsHit: 0,
    maxCombo: 0,
    timeLeft: 45
  })
  
  const combo = ref<Combo>({
    count: 0,
    multiplier: 1,
    lastHitTime: 0
  })
  
  const moles = ref<Mole[]>([])
  const hitEffects = ref<HitEffect[]>([])
  const gameTimeRef = ref<number | null>(null)
  const spawnTimerRef = ref<number | null>(null)
  const moleTimersRef = ref<Map<string, number>>(new Map())

  const isGameOver = computed(() => gameStatus.value === 'finished')
  const isPlaying = computed(() => gameStatus.value === 'playing')
  const highScore = computed(() => {
    const saved = localStorage.getItem('whackAMole_highScore')
    return saved ? parseInt(saved, 10) : 0
  })

  const setDifficulty = (newDifficulty: Difficulty) => {
    difficulty.value = newDifficulty
    config.value = { ...DIFFICULTY_CONFIGS[newDifficulty] }
  }

  const getRandomMoleType = (): MoleType => {
    const totalWeight = Object.values(MOLE_TYPES_CONFIG).reduce((sum, t) => sum + t.weight, 0)
    let random = Math.random() * totalWeight
    
    for (const [type, config] of Object.entries(MOLE_TYPES_CONFIG)) {
      random -= config.weight
      if (random <= 0) {
        return type as MoleType
      }
    }
    return 'normal'
  }

  const getAvailableHole = (): number | null => {
    const occupiedHoles = moles.value
      .filter(m => m.isVisible)
      .map(m => m.holeIndex)
    
    for (let i = 0; i < 9; i++) {
      if (!occupiedHoles.includes(i)) {
        return i
      }
    }
    return null
  }

  const spawnMole = () => {
    if (gameStatus.value !== 'playing') return
    
    const visibleMoles = moles.value.filter(m => m.isVisible).length
    if (visibleMoles >= config.value.maxMoles) return
    
    const availableHole = getAvailableHole()
    if (availableHole === null) return
    
    const moleType = getRandomMoleType()
    const mole: Mole = {
      id: `mole_${Date.now()}_${Math.random()}`,
      type: moleType,
      holeIndex: availableHole,
      points: MOLE_TYPES_CONFIG[moleType].points,
      isVisible: true,
      appearTime: Date.now(),
      duration: config.value.moleAppearTime
    }
    
    moles.value.push(mole)
    
    const hideTimer = window.setTimeout(() => {
      hideMole(mole.id, false)
    }, mole.duration)
    
    moleTimersRef.value.set(mole.id, hideTimer)
  }

  const hideMole = (moleId: string, wasHit: boolean) => {
    const moleIndex = moles.value.findIndex(m => m.id === moleId)
    if (moleIndex === -1) return
    
    const mole = moles.value[moleIndex]
    
    if (!wasHit && mole.type !== 'bomb') {
      stats.value.misses++
      resetCombo()
    }
    
    const timer = moleTimersRef.value.get(moleId)
    if (timer) {
      clearTimeout(timer)
      moleTimersRef.value.delete(moleId)
    }
    
    moles.value.splice(moleIndex, 1)
  }

  const hitMole = (moleId: string, x: number, y: number) => {
    const mole = moles.value.find(m => m.id === moleId)
    if (!mole || !mole.isVisible) return
    
    if (mole.type === 'bomb') {
      stats.value.bombsHit++
      stats.value.score += mole.points
      resetCombo()
      
      soundManager.play('bomb')
      addHitEffect(x, y, mole.points, 'miss')
    } else {
      updateCombo()
      const finalPoints = Math.floor(mole.points * combo.value.multiplier)
      stats.value.score += finalPoints
      stats.value.hits++
      
      if (combo.value.count > stats.value.maxCombo) {
        stats.value.maxCombo = combo.value.count
      }
      
      const moleConfig = MOLE_TYPES_CONFIG[mole.type]
      if (moleConfig.timeBonus && moleConfig.timeBonus > 0) {
        stats.value.timeLeft += moleConfig.timeBonus
      }
      
      const effectType = combo.value.count >= 3 ? 'combo' : 'hit'
      
      if (mole.type === 'special' || mole.type === 'gold' || mole.type === 'bonus') {
        soundManager.play('bonus')
      } else if (combo.value.count >= 3) {
        soundManager.play('combo')
      } else {
        soundManager.play('hit')
      }
      
      addHitEffect(x, y, finalPoints, effectType)
    }
    
    hideMole(moleId, true)
  }

  const updateCombo = () => {
    const now = Date.now()
    const timeSinceLastHit = now - combo.value.lastHitTime
    
    if (timeSinceLastHit <= 2000) {
      combo.value.count++
      if (combo.value.count >= 10) {
        combo.value.multiplier = 3
      } else if (combo.value.count >= 5) {
        combo.value.multiplier = 2
      } else if (combo.value.count >= 3) {
        combo.value.multiplier = 1.5
      }
    } else {
      combo.value.count = 1
      combo.value.multiplier = 1
    }
    
    combo.value.lastHitTime = now
  }

  const resetCombo = () => {
    combo.value.count = 0
    combo.value.multiplier = 1
  }

  const addHitEffect = (x: number, y: number, points: number, type: 'hit' | 'miss' | 'combo') => {
    const effect: HitEffect = {
      id: `effect_${Date.now()}_${Math.random()}`,
      x,
      y,
      points,
      type
    }
    
    hitEffects.value.push(effect)
    
    setTimeout(() => {
      const index = hitEffects.value.findIndex(e => e.id === effect.id)
      if (index !== -1) {
        hitEffects.value.splice(index, 1)
      }
    }, 800)
  }

  const startGame = () => {
    stats.value = {
      score: 0,
      hits: 0,
      misses: 0,
      bombsHit: 0,
      maxCombo: 0,
      timeLeft: config.value.gameTime
    }
    
    combo.value = {
      count: 0,
      multiplier: 1,
      lastHitTime: 0
    }
    
    moles.value = []
    hitEffects.value = []
    
    gameStatus.value = 'playing'
    
    soundManager.play('gameStart')
    
    gameTimeRef.value = window.setInterval(() => {
      stats.value.timeLeft--
      
      if (stats.value.timeLeft <= 0) {
        endGame()
      }
    }, 1000)
    
    spawnTimerRef.value = window.setInterval(() => {
      spawnMole()
    }, config.value.moleSpawnInterval)
    
    for (let i = 0; i < 2; i++) {
      setTimeout(() => spawnMole(), i * 300)
    }
  }

  const endGame = () => {
    gameStatus.value = 'finished'
    
    if (gameTimeRef.value) {
      clearInterval(gameTimeRef.value)
      gameTimeRef.value = null
    }
    
    if (spawnTimerRef.value) {
      clearInterval(spawnTimerRef.value)
      spawnTimerRef.value = null
    }
    
    moleTimersRef.value.forEach(timer => clearTimeout(timer))
    moleTimersRef.value.clear()
    
    moles.value = []
    
    soundManager.play('gameOver')
    
    if (stats.value.score > highScore.value) {
      localStorage.setItem('whackAMole_highScore', stats.value.score.toString())
    }
  }

  const pauseGame = () => {
    if (gameStatus.value === 'playing') {
      gameStatus.value = 'paused'
    }
  }

  const resumeGame = () => {
    if (gameStatus.value === 'paused') {
      gameStatus.value = 'playing'
    }
  }

  const restartGame = () => {
    endGame()
    startGame()
  }

  const goToMenu = () => {
    endGame()
    gameStatus.value = 'idle'
  }

  return {
    gameStatus,
    difficulty,
    config,
    stats,
    combo,
    moles,
    hitEffects,
    isGameOver,
    isPlaying,
    highScore,
    setDifficulty,
    startGame,
    endGame,
    pauseGame,
    resumeGame,
    restartGame,
    goToMenu,
    hitMole
  }
})
