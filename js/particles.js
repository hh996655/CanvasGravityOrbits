import { Vector2D, random } from './utils.js';

export class Particle {
    constructor(options) {
        this.position = options.position || new Vector2D();
        this.velocity = options.velocity || new Vector2D();
        this.acceleration = new Vector2D();
        this.lifeTime = options.lifeTime || 1;
        this.maxLifeTime = this.lifeTime;
        this.color = options.color || '#ffffff';
        this.size = options.size || 2;
        this.fadeOut = options.fadeOut !== false;
        this.gravity = options.gravity || 0;
    }

    // 应用力
    applyForce(force) {
        this.acceleration.add(force);
    }

    // 更新粒子
    update(deltaTime, timeSpeed = 1) {
        // 应用重力
        if (this.gravity > 0) {
            this.applyForce(new Vector2D(0, this.gravity));
        }

        // 更新速度和位置
        this.velocity.add(Vector2D.multiply(this.acceleration, deltaTime * timeSpeed));
        this.position.add(Vector2D.multiply(this.velocity, deltaTime * timeSpeed));

        // 重置加速度
        this.acceleration = new Vector2D();

        // 减少生命值
        this.lifeTime -= deltaTime * timeSpeed;

        // 返回是否仍然存活
        return this.lifeTime > 0;
    }

    // 绘制粒子
    draw(context) {
        if (this.lifeTime <= 0) return;

        // 计算透明度
        let alpha = 1;
        if (this.fadeOut) {
            alpha = this.lifeTime / this.maxLifeTime;
        }

        context.save();
        context.globalAlpha = alpha;
        context.fillStyle = this.color;

        // 绘制粒子
        context.beginPath();
        context.arc(this.position.x, this.position.y, this.size, 0, Math.PI * 2);
        context.fill();
        context.closePath();

        context.restore();
    }

    // 检查是否存活
    isAlive() {
        return this.lifeTime > 0;
    }
}

export class ParticleSystem {
    constructor() {
        this.particles = [];
        this.emitter = null;
    }

    // 添加粒子
    addParticle(options) {
        this.particles.push(new Particle(options));
    }

    // 添加多个粒子
    addParticles(count, options) {
        for (let i = 0; i < count; i++) {
            // 为每个粒子添加随机变化
            const particleOptions = {
                ...options,
                position: options.position.clone(),
                velocity: options.velocity ? options.velocity.clone().add(Vector2D.random(-5, 5)) : Vector2D.random(-20, 20),
                lifeTime: options.lifeTime ? random(options.lifeTime * 0.8, options.lifeTime * 1.2) : random(0.5, 2),
                size: options.size ? random(options.size * 0.5, options.size * 1.5) : random(1, 4)
            };
            this.addParticle(particleOptions);
        }
    }

    // 添加爆炸效果
    addExplosion(position, count = 50, color = '#ff6600') {
        this.addParticles(count, {
            position: position,
            velocity: new Vector2D(0, 0),
            lifeTime: 1,
            color: color,
            size: 3
        });
    }

    // 添加火焰尾迹效果
    addFlameTrail(position, direction, count = 5) {
        this.addParticles(count, {
            position: position.clone().subtract(direction.clone().normalize().multiply(10)),
            velocity: direction.clone().multiply(-0.5).add(Vector2D.random(-5, 5)),
            lifeTime: 0.5,
            color: '#ffaa00',
            size: 2
        });
    }

    // 添加尘埃尾迹效果
    addDustTrail(position, direction, count = 3) {
        this.addParticles(count, {
            position: position.clone().subtract(direction.clone().normalize().multiply(5)),
            velocity: direction.clone().multiply(-0.3).add(Vector2D.random(-3, 3)),
            lifeTime: 1,
            color: '#888888',
            size: 1
        });
    }

    // 更新所有粒子
    update(deltaTime, timeSpeed = 1) {
        // 过滤掉死亡的粒子
        this.particles = this.particles.filter(particle => {
            return particle.update(deltaTime, timeSpeed);
        });
    }

    // 绘制所有粒子
    draw(context) {
        this.particles.forEach(particle => {
            particle.draw(context);
        });
    }

    // 清除所有粒子
    clear() {
        this.particles = [];
    }

    // 获取粒子数量
    getParticleCount() {
        return this.particles.length;
    }
}