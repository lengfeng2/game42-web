import { Container, Graphics, Text, TextStyle, DisplayObject } from 'pixi.js'
import type { Mole, MoleType } from '@/types/game'

interface MoleConfig {
  type: MoleType
  color: number
  borderColor: number
  eyeColor: number
  noseColor: number
}

type OnHit = (moleId: string, x: number, y: number) => void

const MOLE_CONFIGS: Record<MoleType, MoleConfig> = {
  normal: { type: 'normal', color: 0x8B4513, borderColor: 0x5D2906, eyeColor: 0x000000, noseColor: 0xFF69B4 },
  gold: { type: 'gold', color: 0xFFD700, borderColor: 0xB8860B, eyeColor: 0x000000, noseColor: 0xFF4500 },
  bonus: { type: 'bonus', color: 0x00FF00, borderColor: 0x008000, eyeColor: 0x000000, noseColor: 0xFF00FF },
  bomb: { type: 'bomb', color: 0x1a1a1a, borderColor: 0x000000, eyeColor: 0xFF0000, noseColor: 0xFF4500 },
  special: { type: 'special', color: 0xFF00FF, borderColor: 0x800080, eyeColor: 0xFFFFFF, noseColor: 0x00FFFF }
}

export class MoleSprite {
  private container: Container
  private mole: Mole
  private graphics: Graphics
  private text: Text
  private isVisible: boolean = false
  private onHit?: OnHit
  private animationFrame: number | null = null
  private startY: number
  private targetY: number

  constructor(mole: Mole, x: number, y: number, onHit?: OnHit) {
    this.mole = mole
    this.onHit = onHit
    this.container = new Container()
    this.graphics = new Graphics()
    this.container.x = x
    this.startY = y
    this.targetY = y - 60
    this.container.y = this.startY

    this.text = this.createPointsText()
    this.createMoleShape()
    
    this.container.addChild(this.graphics)
    this.container.addChild(this.text)

    this.setupInteraction()
  }

  private createPointsText(): Text {
    const config = MOLE_CONFIGS[this.mole.type]
    const style = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 16,
      fontWeight: 'bold',
      fill: this.mole.points > 0 ? 0xFFFFFF : 0xFF0000,
      stroke: 0x000000,
      strokeThickness: 2
    })

    const text = new Text(this.mole.points > 0 ? `+${this.mole.points}` : `${this.mole.points}`, style)
    text.anchor.set(0.5)
    text.y = -80
    text.alpha = 0
    return text
  }

  private createMoleShape(): void {
    const config = MOLE_CONFIGS[this.mole.type]
    const bodyRadius = 50
    const headRadius = 40

    this.graphics.clear()

    this.graphics.beginFill(config.color)
    this.graphics.drawCircle(0, 0, bodyRadius)
    this.graphics.endFill()

    this.graphics.beginFill(config.color)
    this.graphics.drawCircle(0, -30, headRadius)
    this.graphics.endFill()

    this.graphics.lineStyle(4, config.borderColor)
    this.graphics.beginFill(config.color)
    this.graphics.drawCircle(-25, -60, 15)
    this.graphics.drawCircle(25, -60, 15)
    this.graphics.endFill()

    this.graphics.beginFill(config.eyeColor)
    this.graphics.drawCircle(-15, -35, 8)
    this.graphics.drawCircle(15, -35, 8)
    this.graphics.endFill()

    this.graphics.beginFill(0xFFFFFF)
    this.graphics.drawCircle(-13, -37, 3)
    this.graphics.drawCircle(17, -37, 3)
    this.graphics.endFill()

    this.graphics.beginFill(config.noseColor)
    this.graphics.drawCircle(0, -20, 10)
    this.graphics.endFill()

    this.graphics.lineStyle(2, config.borderColor)
    this.graphics.moveTo(-8, -10)
    this.graphics.quadraticCurveTo(0, -5, 8, -10)

    if (this.mole.type === 'bomb') {
      this.graphics.lineStyle(3, 0x8B4513)
      this.graphics.moveTo(0, -70)
      this.graphics.lineTo(0, -90)
      
      this.graphics.beginFill(0xFF4500)
      this.graphics.drawCircle(0, -95, 8)
      this.graphics.endFill()
      
      this.graphics.beginFill(0xFFFF00)
      this.graphics.drawCircle(0, -95, 4)
      this.graphics.endFill()

      const sparkText = new Text('💣', new TextStyle({ fontSize: 24 }))
      sparkText.anchor.set(0.5)
      sparkText.y = -50
      this.graphics.addChild(sparkText)
    }

    if (this.mole.type === 'gold') {
      const crown = new Text('👑', new TextStyle({ fontSize: 28 }))
      crown.anchor.set(0.5)
      crown.y = -85
      this.graphics.addChild(crown)
    }

    if (this.mole.type === 'bonus') {
      const star = new Text('⭐', new TextStyle({ fontSize: 24 }))
      star.anchor.set(0.5)
      star.y = -85
      this.graphics.addChild(star)
    }

    if (this.mole.type === 'special') {
      const rainbow = new Text('🌈', new TextStyle({ fontSize: 24 }))
      rainbow.anchor.set(0.5)
      rainbow.y = -85
      this.graphics.addChild(rainbow)
    }
  }

  private setupInteraction(): void {
    this.graphics.interactive = true
    this.graphics.cursor = 'pointer'

    this.graphics.on('pointerdown', () => {
      if (!this.isVisible) return
      const globalPos = this.graphics.toGlobal({ x: 0, y: 0 })
      this.onHit?.(this.mole.id, globalPos.x, globalPos.y)
    })

    this.graphics.on('pointerover', () => {
      if (!this.isVisible) return
      this.graphics.scale.set(1.05)
    })

    this.graphics.on('pointerout', () => {
      this.graphics.scale.set(1)
    })
  }

  public appear(): void {
    this.isVisible = true
    this.container.alpha = 1
    
    const animate = () => {
      if (!this.isVisible) return
      
      const diff = this.targetY - this.container.y
      if (Math.abs(diff) > 0.5) {
        this.container.y += diff * 0.2
        this.animationFrame = requestAnimationFrame(animate)
      } else {
        this.container.y = this.targetY
        this.playIdleAnimation()
      }
    }
    
    animate()
  }

  private playIdleAnimation(): void {
    if (!this.isVisible) return
    
    let bouncePhase = 0
    const bounce = () => {
      if (!this.isVisible) return
      
      bouncePhase += 0.1
      const bounceOffset = Math.sin(bouncePhase) * 2
      this.graphics.y = bounceOffset
      
      this.animationFrame = requestAnimationFrame(bounce)
    }
    
    bounce()
  }

  public disappear(callback: () => void): void {
    this.isVisible = false
    
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
      this.animationFrame = null
    }

    const animate = () => {
      const diff = this.startY - this.container.y
      if (Math.abs(diff) > 0.5) {
        this.container.y += diff * 0.3
        this.container.alpha = Math.max(0, this.container.alpha - 0.05)
        this.animationFrame = requestAnimationFrame(animate)
      } else {
        this.container.y = this.startY
        this.container.alpha = 0
        callback()
      }
    }
    
    animate()
  }

  public getDisplayObject(): Container {
    return this.container
  }

  public destroy(): void {
    this.isVisible = false
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
    }
    this.graphics.destroy()
    this.text.destroy()
    this.container.destroy()
  }
}
