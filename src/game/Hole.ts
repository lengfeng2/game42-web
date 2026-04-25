import { Container, Graphics, Circle } from 'pixi.js'

export class Hole {
  private container: Container
  public x: number
  public y: number
  public index: number
  private graphics: Graphics

  constructor(x: number, y: number, index: number) {
    this.x = x
    this.y = y
    this.index = index
    this.container = new Container()
    this.graphics = new Graphics()
    
    this.createHole()
  }

  private createHole(): void {
    const outerRadius = 80
    const innerRadius = 65
    const depth = 15

    this.graphics.beginFill(0x2a1a0a)
    this.graphics.drawCircle(this.x, this.y + 5, outerRadius)
    this.graphics.endFill()

    this.graphics.beginFill(0x1a0a00)
    this.graphics.drawCircle(this.x, this.y + 10, innerRadius)
    this.graphics.endFill()

    this.graphics.beginFill(0x3d2a1a)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      const radius = outerRadius - 5
      const cx = this.x + Math.cos(angle) * radius
      const cy = this.y + Math.sin(angle) * radius
      this.graphics.drawCircle(cx, cy, 8)
    }
    this.graphics.endFill()

    this.graphics.beginFill(0x251505)
    this.graphics.drawEllipse(this.x, this.y + innerRadius - 10, innerRadius - 5, 15)
    this.graphics.endFill()

    this.container.addChild(this.graphics)
  }

  public getDisplayObject(): Container {
    return this.container
  }

  public destroy(): void {
    this.graphics.destroy()
    this.container.destroy()
  }
}
