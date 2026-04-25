export type SoundType = 'hit' | 'miss' | 'bomb' | 'combo' | 'gameStart' | 'gameOver' | 'bonus'

interface SoundConfig {
  volume: number
}

const DEFAULT_CONFIG: SoundConfig = {
  volume: 0.5
}

export class SoundManager {
  private static instance: SoundManager | null = null
  private audioContext: AudioContext | null = null
  private enabled: boolean = true
  private globalVolume: number = 0.5
  private initialized: boolean = false

  private constructor() {}

  public static getInstance(): SoundManager {
    if (!SoundManager.instance) {
      SoundManager.instance = new SoundManager()
    }
    return SoundManager.instance
  }

  private initAudioContext(): void {
    if (this.initialized) return
    
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext
      if (AudioContextClass) {
        this.audioContext = new AudioContextClass()
        this.initialized = true
      }
    } catch (e) {
      console.warn('Web Audio API not supported:', e)
    }
  }

  private resumeAudioContext(): void {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      this.audioContext.resume()
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled
  }

  public setGlobalVolume(volume: number): void {
    this.globalVolume = Math.max(0, Math.min(1, volume))
  }

  private createOscillator(
    frequency: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    startFrequency?: number,
    endFrequency?: number
  ): void {
    if (!this.enabled || !this.audioContext) return

    this.resumeAudioContext()

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(
      startFrequency !== undefined ? startFrequency : frequency,
      ctx.currentTime
    )

    if (endFrequency !== undefined && startFrequency !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(
        endFrequency,
        ctx.currentTime + duration
      )
    }

    const finalVolume = volume * this.globalVolume
    gainNode.gain.setValueAtTime(finalVolume, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + duration)
  }

  private playHit(volume: number): void {
    this.initAudioContext()
    this.createOscillator(880, 'sine', 0.15, volume)
    setTimeout(() => {
      this.createOscillator(1320, 'sine', 0.1, volume * 0.8)
    }, 50)
  }

  private playMiss(volume: number): void {
    this.initAudioContext()
    this.createOscillator(200, 'sawtooth', 0.2, volume * 0.5, 200, 100)
  }

  private playBomb(volume: number): void {
    this.initAudioContext()
    
    this.createOscillator(150, 'sawtooth', 0.5, volume * 0.6, 200, 50)
    
    setTimeout(() => {
      this.createOscillator(80, 'square', 0.3, volume * 0.4)
    }, 100)
    
    if (this.audioContext) {
      const ctx = this.audioContext
      const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate)
      const output = noiseBuffer.getChannelData(0)
      
      for (let i = 0; i < noiseBuffer.length; i++) {
        output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseBuffer.length * 0.1))
      }
      
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuffer
      
      const noiseGain = ctx.createGain()
      noiseGain.gain.setValueAtTime(volume * this.globalVolume * 0.3, ctx.currentTime)
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
      
      noise.connect(noiseGain)
      noiseGain.connect(ctx.destination)
      noise.start(ctx.currentTime)
    }
  }

  private playCombo(volume: number): void {
    this.initAudioContext()
    
    const notes = [523.25, 659.25, 783.99, 1046.50]
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.createOscillator(freq, 'sine', 0.15, volume * 0.7)
      }, index * 80)
    })
  }

  private playGameStart(volume: number): void {
    this.initAudioContext()
    
    const notes = [261.63, 329.63, 392.00, 523.25]
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.createOscillator(freq, 'sine', 0.3, volume * 0.6)
      }, index * 150)
    })
  }

  private playGameOver(volume: number): void {
    this.initAudioContext()
    
    const notes = [392.00, 349.23, 329.63, 261.63]
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.createOscillator(freq, 'sine', 0.4, volume * 0.5)
      }, index * 200)
    })
  }

  private playBonus(volume: number): void {
    this.initAudioContext()
    
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]
    
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.createOscillator(freq, 'sine', 0.2, volume * 0.6)
      }, index * 60)
    })
    
    setTimeout(() => {
      this.playCombo(volume)
    }, notes.length * 60 + 100)
  }

  public play(type: SoundType, config?: Partial<SoundConfig>): void {
    if (!this.enabled) return

    const finalConfig = { ...DEFAULT_CONFIG, ...config }

    switch (type) {
      case 'hit':
        this.playHit(finalConfig.volume)
        break
      case 'miss':
        this.playMiss(finalConfig.volume)
        break
      case 'bomb':
        this.playBomb(finalConfig.volume)
        break
      case 'combo':
        this.playCombo(finalConfig.volume)
        break
      case 'gameStart':
        this.playGameStart(finalConfig.volume)
        break
      case 'gameOver':
        this.playGameOver(finalConfig.volume)
        break
      case 'bonus':
        this.playBonus(finalConfig.volume)
        break
    }
  }

  public stopAll(): void {
    if (this.audioContext) {
      this.audioContext.suspend()
    }
  }

  public destroy(): void {
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    this.initialized = false
    SoundManager.instance = null
  }
}

export const soundManager = SoundManager.getInstance()
