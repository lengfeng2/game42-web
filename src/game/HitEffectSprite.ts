import { Container, Text, TextStyle, Graphics } from 'pixi.js'
import type { HitEffect } from '@/types/game'

type OnComplete = () => void

export class HitEffectSprite {
  private container: Container
  private effect: HitEffect
  private text: Text
  private particlesContainer: Container
  private animationFrame: number | null = null

  constructor(effect: HitEffect) {
    this.effect = effect
    this.container = new Container()
    this.container.x = effect.x
    this.container.y = effect.y
    
    this.particlesContainer = new Container()
    this.text = this.createText()
    
    this.container.addChild(this.particlesContainer)
    this.container.addChild(this.text)
  }

  private createText(): Text {
    let fillColor: number
    let fontSize: number
    let textContent: string

    if (this.effect.type === 'combo') {
      fillColor = 0xFFD700
      fontSize = 36
      textContent = this.effect.points > 0 ? `+${this.effect.points} 连击!` : `${this.effect.points}`
    } else if (this.effect.points > 0) {
      fillColor = 0x00FF00
      fontSize = 28
      textContent = `+${this.effect.points}`
    } else {
      fillColor = 0xFF0000
      fontSize = 28
      textContent = `${this.effect.points}`
    }

    const style = new TextStyle({
      fontFamily: 'Arial',
      fontSize: fontSize,
      fontWeight: 'bold',
      fill: fillColor,
      stroke: 0x000000,
      strokeThickness: 4,
      dropShadow: true,
      dropShadowColor: 0x000000,
      dropShadowBlur: 4
    })

    const text = new Text(textContent, style)
    text.anchor.set(0.5)
    text.alpha = 0
    return text
  }

  public play(onComplete: OnComplete): void {
    let startTime: number | null = null
    const duration = 800

    if (this.effect.type === 'hit' || this.effect.type === 'combo') {
      this.createHitParticles()
    } else {
      this.createMissEffect()
    }

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)

      this.text.alpha = 1 - progress
      this.text.y = -30 - progress * 60
      this.text.scale.set(1 + progress * 0.5)

      if (progress < 1) {
        this.animationFrame = requestAnimationFrame(animate)
      } else {
        onComplete()
      }
    }

    this.animationFrame = requestAnimationFrame(animate)
  }

  private createHitParticles(): void {
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const particle = new Graphics()
      
      const color = this.effect.type === 'combo' ? 0xFFD700 : 0xFFFF00
      particle.beginFill(color)
      particle.drawCircle(0, 0, 5)
      particle.endFill()
      
      const startX = Math.cos(angle) * 20
      const startY = Math.sin(angle) * 20
      particle.x = startX
      particle.y = startY
      
      this.particlesContainer.addChild(particle)
      
      let progress = 0
      const animateParticle = () => {
        progress += 0.05
        if (progress >= 1) {
          particle.destroy()
          return
        }
        
        const dist = 20 + progress * 40
        particle.x = Math.cos(angle) * dist
        particle.y = Math.sin(angle) * dist
        particle.alpha = 1 - progress
        particle.scale.set(1 - progress * 0.5)
        
        requestAnimationFrame(animateParticle)
      }
      
      requestAnimationFrame(animateParticle)
    }
  }

  private createMissEffect(): void {
    const boom = new Graphics()
    boom.beginFill(0xFF0000, 0.5)
    boom.drawCircle(0, 0, 30)
    boom.endFill()
    this.particlesContainer.addChild(boom)
    
    let progress = 0
    const animate = () => {
      progress += 0.08
      if (progress >= 1) {
        boom.destroy()
        return
      }
      
      boom.scale.set(1 + progress)
      boom.alpha = 0.5 * (1 - progress)
      requestAnimationFrame(animate)
    }
    
    requestAnimationFrame(animate)
  }

  public getDisplayObject(): Container {
    return this.container
  }

  public destroy(): void {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame)
    }
    this.particlesContainer.destroy()
    this.text.destroy()
    this.container.destroy()
  }
}
