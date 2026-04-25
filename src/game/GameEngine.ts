import { Application, Container, Graphics, Text, TextStyle, Texture, Sprite } from 'pixi.js'
import type { Mole, MoleType, HitEffect } from '@/types/game'
import { Hole } from './Hole'
import { MoleSprite } from './MoleSprite'
import { HitEffectSprite } from './HitEffectSprite'

interface GameEngineConfig {
  width: number
  height: number
}

type OnMoleHit = (moleId: string, x: number, y: number) => void

export class GameEngine {
  private app: Application
  private container: Container
  private holes: Hole[] = []
  private moleSprites: Map<string, MoleSprite> = new Map()
  private hitEffectSprites: HitEffectSprite[] = []
  private background: Graphics
  private scoreText: Text
  private timeText: Text
  private comboText: Text
  private onMoleHit?: OnMoleHit

  private readonly holePositions: Array<{ x: number; y: number }> = [
    { x: 150, y: 250 }, { x: 400, y: 250 }, { x: 650, y: 250 },
    { x: 150, y: 400 }, { x: 400, y: 400 }, { x: 650, y: 400 },
    { x: 150, y: 550 }, { x: 400, y: 550 }, { x: 650, y: 550 }
  ]

  constructor(config: GameEngineConfig) {
    this.app = new Application({
      width: config.width,
      height: config.height,
      backgroundColor: 0x2d5a27,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    })

    this.container = new Container()
    this.app.stage.addChild(this.container)

    this.background = this.createBackground()
    this.container.addChild(this.background)

    this.scoreText = this.createStatusText('分数: 0', { x: 20, y: 20 })
    this.timeText = this.createStatusText('时间: 60s', { x: config.width - 200, y: 20 })
    this.comboText = this.createStatusText('', { x: config.width / 2, y: 20, anchor: 0.5 })
    this.comboText.style.fill = 0xffd700

    this.createHoles()
  }

  private createBackground(): Graphics {
    const graphics = new Graphics()
    
    const gradientTexture = this.createGradientTexture()
    const bgSprite = new Sprite(gradientTexture)
    bgSprite.width = this.app.screen.width
    bgSprite.height = this.app.screen.height
    
    graphics.beginFill(0x4a7c3d)
    graphics.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
    graphics.endFill()

    for (let i = 0; i < 50; i++) {
      const x = Math.random() * this.app.screen.width
      const y = Math.random() * this.app.screen.height
      graphics.beginFill(0x3d6833, 0.3)
      graphics.drawCircle(x, y, 20 + Math.random() * 30)
      graphics.endFill()
    }

    return graphics
  }

  private createGradientTexture(): Texture {
    const graphics = new Graphics()
    graphics.beginLinearGradientFill([0x5a8c4d, 0x3d6833], [0, 1], 0, 0, 0, this.app.screen.height)
    graphics.drawRect(0, 0, this.app.screen.width, this.app.screen.height)
    graphics.endFill()
    return graphics.generateTexture()
  }

  private createStatusText(text: string, position: { x: number; y: number; anchor?: number }): Text {
    const style = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 28,
      fontWeight: 'bold',
      fill: 0xffffff,
      stroke: 0x000000,
      strokeThickness: 4,
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowBlur: 4,
      dropShadowAngle: Math.PI / 6,
      dropShadowDistance: 6
    })

    const textSprite = new Text(text, style)
    textSprite.x = position.x
    textSprite.y = position.y
    if (position.anchor) {
      textSprite.anchor.set(position.anchor)
    }
    this.container.addChild(textSprite)
    return textSprite
  }

  private createHoles(): void {
    this.holePositions.forEach((pos, index) => {
      const hole = new Hole(pos.x, pos.y, index)
      this.holes.push(hole)
      this.container.addChild(hole.getDisplayObject())
    })
  }

  public getView(): HTMLCanvasElement {
    return this.app.view as HTMLCanvasElement
  }

  public setOnMoleHit(callback: OnMoleHit): void {
    this.onMoleHit = callback
  }

  public updateScore(score: number): void {
    this.scoreText.text = `分数: ${score}`
  }

  public updateTime(time: number): void {
    this.timeText.text = `时间: ${time}s`
  }

  public updateCombo(count: number, multiplier: number): void {
    if (count >= 3) {
      this.comboText.text = `连击 x${count} (${multiplier}x)`
      this.comboText.style.fill = count >= 10 ? 0xff4444 : count >= 5 ? 0xffaa00 : 0xffff00
    } else {
      this.comboText.text = ''
    }
  }

  public showMole(mole: Mole): void {
    if (this.moleSprites.has(mole.id)) return

    const hole = this.holes[mole.holeIndex]
    if (!hole) return

    const moleSprite = new MoleSprite(
      mole,
      hole.x,
      hole.y,
      (moleId: string, x: number, y: number) => {
        this.onMoleHit?.(moleId, x, y)
      }
    )

    this.moleSprites.set(mole.id, moleSprite)
    this.container.addChild(moleSprite.getDisplayObject())
    moleSprite.appear()
  }

  public hideMole(moleId: string): void {
    const moleSprite = this.moleSprites.get(moleId)
    if (!moleSprite) return

    moleSprite.disappear(() => {
      this.container.removeChild(moleSprite.getDisplayObject())
      moleSprite.destroy()
      this.moleSprites.delete(moleId)
    })
  }

  public showHitEffect(effect: HitEffect): void {
    const effectSprite = new HitEffectSprite(effect)
    this.hitEffectSprites.push(effectSprite)
    this.container.addChild(effectSprite.getDisplayObject())
    effectSprite.play(() => {
      this.container.removeChild(effectSprite.getDisplayObject())
      effectSprite.destroy()
      const index = this.hitEffectSprites.indexOf(effectSprite)
      if (index !== -1) {
        this.hitEffectSprites.splice(index, 1)
      }
    })
  }

  public resize(width: number, height: number): void {
    this.app.renderer.resize(width, height)
  }

  public destroy(): void {
    this.app.destroy(true, { children: true, texture: true, baseTexture: true })
  }

  public clearAllMoles(): void {
    this.moleSprites.forEach((moleSprite, id) => {
      this.container.removeChild(moleSprite.getDisplayObject())
      moleSprite.destroy()
    })
    this.moleSprites.clear()
  }
}
