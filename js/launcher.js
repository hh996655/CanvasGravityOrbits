import { Vector2D } from './utils.js';
import { CONFIG } from './config.js';

export class Launcher {
    constructor(game) {
        this.game = game;
        this.isDragging = false;
        this.startPosition = new Vector2D();
        this.currentPosition = new Vector2D();
        this.predictedOrbit = [];
    }

    // 处理鼠标按下事件
    handleMouseDown(e) {
        const rect = this.game.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // 检查是否在行星范围内
        const planet = this.game.physics.getBodiesByType('planet')[0];
        const distance = Vector2D.distance(new Vector2D(x, y), planet.position);

        if (distance <= planet.radius) {
            this.isDragging = true;
            this.startPosition = new Vector2D(x, y);
            this.currentPosition = new Vector2D(x, y);
            this.updatePredictedOrbit();
        }
    }

    // 处理鼠标移动事件
    handleMouseMove(e) {
        if (this.isDragging) {
            const rect = this.game.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.currentPosition = new Vector2D(x, y);
            this.updatePredictedOrbit();
        }
    }

    // 处理鼠标释放事件
    handleMouseUp(e) {
        if (this.isDragging) {
            this.launch();
            this.isDragging = false;
            this.predictedOrbit = [];
        }
    }

    // 处理鼠标离开事件
    handleMouseLeave(e) {
        if (this.isDragging) {
            this.launch();
            this.isDragging = false;
            this.predictedOrbit = [];
        }
    }

    // 处理触摸开始事件
    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        const rect = this.game.canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;

        // 检查是否在行星范围内
        const planet = this.game.physics.getBodiesByType('planet')[0];
        const distance = Vector2D.distance(new Vector2D(x, y), planet.position);

        if (distance <= planet.radius) {
            this.isDragging = true;
            this.startPosition = new Vector2D(x, y);
            this.currentPosition = new Vector2D(x, y);
            this.updatePredictedOrbit();
        }
    }

    // 处理触摸移动事件
    handleTouchMove(e) {
        e.preventDefault();
        if (this.isDragging) {
            const touch = e.touches[0];
            const rect = this.game.canvas.getBoundingClientRect();
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            this.currentPosition = new Vector2D(x, y);
            this.updatePredictedOrbit();
        }
    }

    // 处理触摸结束事件
    handleTouchEnd(e) {
        e.preventDefault();
        if (this.isDragging) {
            this.launch();
            this.isDragging = false;
            this.predictedOrbit = [];
        }
    }

    // 更新预测轨道
    updatePredictedOrbit() {
        // 计算初始速度
        const velocity = Vector2D.subtract(this.startPosition, this.currentPosition);
        velocity.multiply(0.1); // 调整速度缩放

        // 创建临时卫星用于预测轨道
        const tempSatellite = {
            position: this.startPosition.clone(),
            velocity: velocity.clone()
        };

        // 预测轨道
        this.predictedOrbit = this.predictOrbit(tempSatellite);
    }

    // 预测轨道（简化版本）
    predictOrbit(satellite, steps = 300) {
        const predicted = [];
        let pos = satellite.position.clone();
        let vel = satellite.velocity.clone();

        for (let i = 0; i < steps; i++) {
            predicted.push(pos.clone());

            // 计算行星引力
            const dx = pos.x - CONFIG.canvas.width / 2;
            const dy = pos.y - CONFIG.canvas.height / 2;
            const distanceSquared = dx * dx + dy * dy;
            const distance = Math.sqrt(distanceSquared);

            if (distance > 0) {
                const forceMagnitude = CONFIG.physics.G * CONFIG.planet.mass / distanceSquared;
                const accX = -dx / distance * forceMagnitude;
                const accY = -dy / distance * forceMagnitude;

                vel.x += accX * 0.016;
                vel.y += accY * 0.016;
            }

            pos.x += vel.x * 0.016;
            pos.y += vel.y * 0.016;

            // 检查是否超出画布
            if (
                pos.x < -100 ||
                pos.x > CONFIG.canvas.width + 100 ||
                pos.y < -100 ||
                pos.y > CONFIG.canvas.height + 100
            ) {
                break;
            }
        }

        return predicted;
    }

    // 发射卫星
    launch() {
        // 计算初始速度
        const velocity = Vector2D.subtract(this.startPosition, this.currentPosition);
        velocity.multiply(0.1); // 调整速度缩放

        // 创建卫星
        const satellite = this.game.createSatellite(this.startPosition.clone(), velocity);

        // 添加发射粒子效果
        this.addLaunchParticles(this.startPosition, velocity);
    }

    // 添加发射粒子效果
    addLaunchParticles(position, velocity) {
        const direction = velocity.clone().normalize();

        for (let i = 0; i < 20; i++) {
            const particleVelocity = direction.clone()
                .multiply(random(50, 150))
                .add(Vector2D.random(-20, 20));

            this.game.particleSystem.addParticle({
                position: position.clone(),
                velocity: particleVelocity,
                lifeTime: random(0.5, 1.5),
                color: '#ff6600',
                size: random(2, 4)
            });
        }
    }

    // 更新
    update() {
        // 不需要额外更新
    }

    // 绘制
    draw(context) {
        // 绘制拖拽线和预测轨道
        if (this.isDragging) {
            // 绘制拖拽线
            context.beginPath();
            context.moveTo(this.startPosition.x, this.startPosition.y);
            context.lineTo(this.currentPosition.x, this.currentPosition.y);
            context.strokeStyle = '#ffffff';
            context.lineWidth = 2;
            context.stroke();
            context.closePath();

            // 绘制预测轨道
            if (this.predictedOrbit.length > 1) {
                context.beginPath();
                context.moveTo(this.predictedOrbit[0].x, this.predictedOrbit[0].y);

                for (let i = 1; i < this.predictedOrbit.length; i++) {
                    const alpha = i / this.predictedOrbit.length;
                    context.globalAlpha = alpha * 0.8;
                    context.lineTo(this.predictedOrbit[i].x, this.predictedOrbit[i].y);
                }

                context.strokeStyle = '#ffffff';
                context.lineWidth = 1;
                context.setLineDash([5, 5]);
                context.stroke();
                context.setLineDash([]);
                context.globalAlpha = 1;
                context.closePath();
            }
        }
    }
}