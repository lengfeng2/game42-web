export type GameStatus = 'idle' | 'playing' | 'paused' | 'finished'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type MoleType = 'normal' | 'gold' | 'bonus' | 'bomb' | 'special'

export interface GameConfig {
  difficulty: Difficulty
  gameTime: number
  maxMoles: number
  moleAppearTime: number
  moleSpawnInterval: number
}

export interface Mole {
  id: string
  type: MoleType
  holeIndex: number
  points: number
  isVisible: boolean
  appearTime: number
  duration: number
}

export interface HitEffect {
  id: string
  x: number
  y: number
  points: number
  type: 'hit' | 'miss' | 'combo'
}

export interface Combo {
  count: number
  multiplier: number
  lastHitTime: number
}

export interface GameStats {
  score: number
  hits: number
  misses: number
  bombsHit: number
  maxCombo: number
  timeLeft: number
}
