type SoundType = 'hit' | 'miss' | 'bomb' | 'combo' | 'gameStart' | 'gameOver' | 'bonus'

interface SoundConfig {
  volume: number
  loop: boolean
}

const DEFAULT_CONFIG: SoundConfig = {
  volume: 0.5,
  loop: false
}

export class SoundManager {
  private static instance: SoundManager | null = null
  private sounds: Map<SoundType, HTMLAudioElement | null> = new Map()
  private enabled: boolean = true
  private globalVolume: number = 0.5

  private constructor() {
    this.initSounds()
  }

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager()
    }
    return SoundManager.instance
  }

  private initSounds(): void {
    this.sounds.set('hit', null)
    this.sounds.set('miss', null)
    this.sounds.set('bomb', null)
    this.sounds.set('combo', null)
    this.sounds.set('gameStart', null)
    this.sounds.set('gameOver', null)
    this.sounds.set('bonus', null)
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled
  }

  public setGlobalVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume))
    
    this.sounds.forEach((sound) => {
      if (sound) {
        sound.volume = this.globalVolume
      }
    })
  }

  public play(type: SoundType, config?: Partial<SoundConfig>): void {
    if (!this.enabled) return

    const finalConfig = { ...DEFAULT_CONFIG, ...config }
    const sound = this.sounds.get(type)

    if (sound) {
      sound.volume = finalConfig.volume * this.globalVolume
      sound.loop = finalConfig.loop
      
      if (sound.paused) {
        sound.currentTime = 0
        sound.play().catch(() => {
          // Ignore autoplay errors
        })
      } else {
        sound.currentTime = 0
      }
    } else {
      console.log(`[SoundManager] Playing sound: ${type}`)
    }
  }

  public stop(type: SoundType): void {
    const sound = this.sounds.get(type)
    if (sound && !sound.paused) {
      sound.pause()
      sound.currentTime = 0
    }
  }

  public stopAll(): void {
    this.sounds.forEach((sound) => {
      if (sound && !sound.paused) {
        sound.pause()
        sound.currentTime = 0
      }
    })
  }

  public destroy(): void {
    this.stopAll()
    this.sounds.forEach((sound) => {
      if (sound) {
        sound.src = ''
      }
    })
    this.sounds.clear()
    SoundManager.instance = null
  }
}

export const soundManager = SoundManager.getInstance()
