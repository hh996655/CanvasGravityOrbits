import { Vector2D } from './utils.js';

export class TrailPoint {
    constructor(position, timestamp, brightness) {
        this.position = position.clone();
        this.timestamp = timestamp;
        this.brightness = brightness;
    }
}

export class TrailManager {
    constructor() {
        this.trails = new Map();
        this.defaultLength = 200;
        this.defaultFadeRate = 0.005;
    }

    // 为天体添加轨迹
    addTrail(body, length = this.defaultLength, fadeRate = this.defaultFadeRate) {
        this.trails.set(body, {
            points: [],
            length: length,
            fadeRate: fadeRate
        });
    }

    // 移除天体的轨迹
    removeTrail(body) {
        this.trails.delete(body);
    }

    // 更新所有轨迹
    update(currentTime) {
        this.trails.forEach((trail, body) => {
            if (!body.isActive) return;

            // 添加新的轨迹点
            trail.points.push(new TrailPoint(
                body.position,
                currentTime,
                1.0
            ));

            // 限制轨迹点数量
            while (trail.points.length > trail.length) {
                trail.points.shift();
            }

            // 更新轨迹点亮度
            trail.points.forEach(point => {
                const timeSinceAdded = currentTime - point.timestamp;
                point.brightness = Math.max(0, 1 - timeSinceAdded * trail.fadeRate);
            });
        });
    }

    // 绘制所有轨迹
    draw(context) {
        this.trails.forEach((trail, body) => {
            if (trail.points.length < 2) return;

            context.save();
            context.strokeStyle = body.color;
            context.lineWidth = 1;

            // 绘制轨迹线
            context.beginPath();
            context.moveTo(trail.points[0].position.x, trail.points[0].position.y);

            for (let i = 1; i < trail.points.length; i++) {
                const point = trail.points[i];
                context.globalAlpha = point.brightness * 0.5;
                context.lineTo(point.position.x, point.position.y);
            }

            context.stroke();
            context.restore();

            // 绘制轨迹点（可选）
            // this.drawTrailPoints(context, trail);
        });
    }

    // 绘制轨迹点（可选功能）
    drawTrailPoints(context, trail) {
        trail.points.forEach(point => {
            context.save();
            context.globalAlpha = point.brightness * 0.3;
            context.fillStyle = '#ffffff';
            context.beginPath();
            context.arc(point.position.x, point.position.y, 0.5, 0, Math.PI * 2);
            context.fill();
            context.restore();
        });
    }

    // 清除所有轨迹
    clear() {
        this.trails.clear();
    }

    // 获取轨迹数量
    getTrailCount() {
        return this.trails.size;
    }

    // 检查天体是否有轨迹
    hasTrail(body) {
        return this.trails.has(body);
    }

    // 获取天体的轨迹信息
    getTrail(body) {
        return this.trails.get(body);
    }
}