import { Vector2D } from './utils.js';
import { CONFIG } from './config.js';

export class Physics {
    constructor() {
        this.bodies = [];
        this.G = CONFIG.physics.G;
        this.collisions = [];
        this.nBodyMode = true; // 默认启用全N体模拟
    }

    // 添加天体
    addBody(body) {
        this.bodies.push(body);
    }

    // 移除天体
    removeBody(body) {
        const index = this.bodies.indexOf(body);
        if (index > -1) {
            this.bodies.splice(index, 1);
        }
    }

    // 切换 N 体模式
    toggleNBodyMode() {
        this.nBodyMode = !this.nBodyMode;
        return this.nBodyMode;
    }

    // 获取 N 体模式状态
    getNBodyMode() {
        return this.nBodyMode;
    }

    // 计算所有天体间的引力
    calculateGravitationalForces() {
        for (let i = 0; i < this.bodies.length; i++) {
            const bodyA = this.bodies[i];
            if (!bodyA.isActive) continue;

            for (let j = i + 1; j < this.bodies.length; j++) {
                const bodyB = this.bodies[j];
                if (!bodyB.isActive) continue;

                // 计算距离
                const dx = bodyB.position.x - bodyA.position.x;
                const dy = bodyB.position.y - bodyA.position.y;
                const distanceSquared = dx * dx + dy * dy;
                const distance = Math.sqrt(distanceSquared);

                // 避免除以零和过于接近的天体
                if (distance < 1) continue;

                // 计算引力大小
                const forceMagnitude = this.G * bodyA.mass * bodyB.mass / distanceSquared;

                // 计算引力向量
                const forceX = forceMagnitude * dx / distance;
                const forceY = forceMagnitude * dy / distance;

                // 应用力到两个天体
                bodyA.applyForce(new Vector2D(forceX, forceY));
                bodyB.applyForce(new Vector2D(-forceX, -forceY));
            }

            // 如果是简化模式，只计算大行星的引力
            if (!this.nBodyMode) {
                this.calculateSimplifiedGravity(bodyA);
            }
        }
    }

    // 简化重力计算（仅考虑大行星）
    calculateSimplifiedGravity(body) {
        // 大行星总是在原点
        const dx = body.position.x;
        const dy = body.position.y;
        const distanceSquared = dx * dx + dy * dy;
        const distance = Math.sqrt(distanceSquared);

        if (distance > 0) {
            const forceMagnitude = this.G * CONFIG.planet.mass * body.mass / distanceSquared;
            const forceX = -dx / distance * forceMagnitude;
            const forceY = -dy / distance * forceMagnitude;
            body.applyForce(new Vector2D(forceX, forceY));
        }
    }

    // 检测所有碰撞
    detectCollisions() {
        this.collisions = [];

        for (let i = 0; i < this.bodies.length; i++) {
            const bodyA = this.bodies[i];
            if (!bodyA.isActive) continue;

            for (let j = i + 1; j < this.bodies.length; j++) {
                const bodyB = this.bodies[j];
                if (!bodyB.isActive) continue;

                if (bodyA.checkCollision(bodyB)) {
                    this.collisions.push({ bodyA, bodyB });
                }
            }
        }

        return this.collisions;
    }

    // 处理碰撞
    handleCollisions() {
        this.collisions.forEach(collision => {
            const { bodyA, bodyB } = collision;

            // 计算碰撞法线
            const normal = Vector2D.subtract(bodyB.position, bodyA.position).normalize();

            // 计算相对速度
            const relativeVelocity = Vector2D.subtract(bodyB.velocity, bodyA.velocity);

            // 计算速度在法线上的分量
            const velocityAlongNormal = relativeVelocity.dot(normal);

            // 如果物体正在分离，不处理碰撞
            if (velocityAlongNormal > 0) return;

            // 计算恢复系数（0 = 完全非弹性，1 = 完全弹性）
            const restitution = 0.5;

            // 计算冲量大小
            const impulseMagnitude = -(1 + restitution) * velocityAlongNormal / (1 / bodyA.mass + 1 / bodyB.mass);

            // 应用冲量
            const impulse = Vector2D.multiply(normal, impulseMagnitude);
            bodyA.velocity.subtract(Vector2D.multiply(impulse, 1 / bodyA.mass));
            bodyB.velocity.add(Vector2D.multiply(impulse, 1 / bodyB.mass));

            // 分离重叠的物体
            const overlap = bodyA.radius + bodyB.radius - Vector2D.distance(bodyA.position, bodyB.position);
            if (overlap > 0) {
                const separation = Vector2D.multiply(normal, overlap / 2);
                bodyA.position.subtract(separation);
                bodyB.position.add(separation);
            }
        });
    }

    // 更新所有天体
    update(deltaTime, timeSpeed = 1) {
        // 重置所有加速度
        this.bodies.forEach(body => {
            body.acceleration = new Vector2D();
        });

        // 计算引力
        this.calculateGravitationalForces();

        // 更新所有天体
        this.bodies.forEach(body => {
            body.update(deltaTime, timeSpeed);
        });

        // 检测和处理碰撞
        this.detectCollisions();
        this.handleCollisions();
    }

    // 绘制所有天体
    draw(context) {
        this.bodies.forEach(body => {
            body.draw(context);
        });
    }

    // 清除所有天体
    clear() {
        this.bodies = [];
        this.collisions = [];
    }

    // 获取所有天体
    getBodies() {
        return this.bodies;
    }

    // 获取特定类型的天体
    getBodiesByType(type) {
        return this.bodies.filter(body => body.type === type);
    }

    // 检查天体是否在画布范围内
    isBodyInBounds(body, bounds) {
        return (
            body.position.x > -bounds.width / 2 &&
            body.position.x < bounds.width / 2 &&
            body.position.y > -bounds.height / 2 &&
            body.position.y < bounds.height / 2
        );
    }
}