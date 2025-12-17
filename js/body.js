import { Vector2D } from './utils.js';
import { CONFIG } from './config.js';

export class CelestialBody {
    constructor(options) {
        this.position = options.position || new Vector2D();
        this.velocity = options.velocity || new Vector2D();
        this.acceleration = new Vector2D();
        this.mass = options.mass || 1;
        this.radius = options.radius || 10;
        this.color = options.color || '#ffffff';
        this.type = options.type || 'body';
        this.trail = [];
        this.trailLength = options.trailLength || 100;
        this.orbitsCompleted = 0;
        this.lastAngle = 0;
        this.isActive = true;
        this.creationTime = Date.now();
    }

    // 应用力
    applyForce(force) {
        const acceleration = Vector2D.multiply(force, 1 / this.mass);
        this.acceleration.add(acceleration);
    }

    // 更新位置和速度（使用 Verlet 积分）
    update(deltaTime, timeSpeed = 1) {
        if (!this.isActive) return;

        // 保存旧位置用于 Verlet 积分
        const oldPosition = this.position.clone();

        // 应用阻尼
        this.velocity.multiply(CONFIG.physics.damping);

        // 更新位置
        this.position.add(Vector2D.multiply(this.velocity, deltaTime * timeSpeed));

        // 更新速度
        this.velocity.add(Vector2D.multiply(this.acceleration, deltaTime * timeSpeed));

        // 重置加速度
        this.acceleration = new Vector2D();

        // 更新轨迹
        this.updateTrail();

        // 更新轨道计数
        this.updateOrbitCount();

        return oldPosition;
    }

    // 更新轨迹
    updateTrail() {
        this.trail.push(this.position.clone());
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }
    }

    // 更新轨道完成计数
    updateOrbitCount() {
        const angle = Math.atan2(this.position.y, this.position.x);
        if (this.lastAngle > Math.PI / 2 && angle < -Math.PI / 2) {
            this.orbitsCompleted++;
        }
        this.lastAngle = angle;
    }

    // 预测未来轨道
    predictOrbit(steps = 200, timeStep = CONFIG.physics.timeStep, timeSpeed = 1) {
        const predicted = [];
        let pos = this.position.clone();
        let vel = this.velocity.clone();
        let acc = new Vector2D();

        for (let i = 0; i < steps; i++) {
            predicted.push(pos.clone());

            // 简化的重力计算（仅考虑大行星）
            const dx = pos.x;
            const dy = pos.y;
            const distanceSquared = dx * dx + dy * dy;
            const distance = Math.sqrt(distanceSquared);

            if (distance > 0) {
                const forceMagnitude = CONFIG.physics.G * CONFIG.planet.mass / distanceSquared;
                acc.x = -dx / distance * forceMagnitude;
                acc.y = -dy / distance * forceMagnitude;
            }

            vel.add(Vector2D.multiply(acc, timeStep * timeSpeed));
            pos.add(Vector2D.multiply(vel, timeStep * timeSpeed));
        }

        return predicted;
    }

    // 绘制天体
    draw(context) {
        if (!this.isActive) return;

        // 绘制轨迹
        this.drawTrail(context);

        // 绘制天体
        if (this.type === 'planet') {
            this.drawPlanet(context);
        } else {
            this.drawSimpleBody(context);
        }
    }

    // 绘制行星（带渐变）
    drawPlanet(context) {
        const gradient = context.createRadialGradient(
            this.position.x - this.radius / 3,
            this.position.y - this.radius / 3,
            0,
            this.position.x,
            this.position.y,
            this.radius
        );

        CONFIG.planet.gradientColors.forEach((color, index) => {
            gradient.addColorStop(index / (CONFIG.planet.gradientColors.length - 1), color);
        });

        context.beginPath();
        context.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = gradient;
        context.fill();
        context.strokeStyle = '#ffffff';
        context.lineWidth = 1;
        context.stroke();
        context.closePath();
    }

    // 绘制简单天体
    drawSimpleBody(context) {
        context.beginPath();
        context.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = this.color;
        context.fill();
        context.strokeStyle = '#ffffff';
        context.lineWidth = 0.5;
        context.stroke();
        context.closePath();
    }

    // 绘制轨迹
    drawTrail(context) {
        if (this.trail.length < 2) return;

        context.strokeStyle = this.color;
        context.lineWidth = 1;
        context.globalAlpha = 0.5;

        context.beginPath();
        context.moveTo(this.trail[0].x, this.trail[0].y);

        for (let i = 1; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            context.globalAlpha = 0.1 + alpha * 0.4;
            context.lineTo(this.trail[i].x, this.trail[i].y);
        }

        context.stroke();
        context.globalAlpha = 1;
        context.closePath();
    }

    // 检查与其他天体的碰撞
    checkCollision(other) {
        const distance = Vector2D.distance(this.position, other.position);
        return distance < this.radius + other.radius;
    }

    // 爆炸效果
    explode() {
        this.isActive = false;
        this.trail = [];
    }

    // 获取速度大小
    getSpeed() {
        return this.velocity.length();
    }

    // 获取动能
    getKineticEnergy() {
        return 0.5 * this.mass * this.velocity.lengthSquared();
    }
}