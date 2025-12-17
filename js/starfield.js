import { Vector2D, random } from './utils.js';

export class Star {
    constructor(x, y, size, brightness, twinkleSpeed) {
        this.position = new Vector2D(x, y);
        this.size = size;
        this.baseBrightness = brightness;
        this.currentBrightness = brightness;
        this.twinkleSpeed = twinkleSpeed;
        this.twinklePhase = random(0, Math.PI * 2);
    }

    // 更新恒星
    update() {
        // 闪烁效果
        this.twinklePhase += this.twinkleSpeed;
        this.currentBrightness = this.baseBrightness * (0.5 + Math.sin(this.twinklePhase) * 0.5);
    }

    // 绘制恒星
    draw(context) {
        context.save();
        context.globalAlpha = this.currentBrightness;
        context.fillStyle = '#ffffff';

        // 绘制恒星
        context.beginPath();
        context.arc(this.position.x, this.position.y, this.size, 0, Math.PI * 2);
        context.fill();
        context.closePath();

        context.restore();
    }
}

export class Starfield {
    constructor() {
        this.stars = [];
        this.width = 0;
        this.height = 0;
    }

    // 初始化星空
    init(width, height) {
        this.width = width;
        this.height = height;

        // 生成随机恒星
        const starCount = random(50, 100);
        for (let i = 0; i < starCount; i++) {
            const x = random(0, this.width);
            const y = random(0, this.height);
            const size = random(0.5, 2);
            const brightness = random(0.3, 1);
            const twinkleSpeed = random(0.01, 0.05);

            this.stars.push(new Star(x, y, size, brightness, twinkleSpeed));
        }
    }

    // 更新所有恒星
    update() {
        this.stars.forEach(star => {
            star.update();
        });
    }

    // 绘制所有恒星
    draw(context) {
        this.stars.forEach(star => {
            star.draw(context);
        });
    }

    // 重置星空
    reset() {
        this.stars = [];
        this.init(this.width, this.height);
    }

    // 获取恒星数量
    getStarCount() {
        return this.stars.length;
    }
}