import { CONFIG } from './config.js';

export class GameModeManager {
    constructor(game) {
        this.game = game;
        this.modes = Object.values(CONFIG.modes);
        this.currentModeIndex = 0;
        this.currentMode = this.modes[this.currentModeIndex];
        this.modeTimer = 0;
        this.lastOrbitCount = 0;
    }

    // 切换游戏模式
    toggleMode() {
        this.currentModeIndex = (this.currentModeIndex + 1) % this.modes.length;
        this.currentMode = this.modes[this.currentModeIndex];
        this.modeTimer = 0;
        this.lastOrbitCount = 0;
        return this.currentMode;
    }

    // 获取当前游戏模式
    getCurrentMode() {
        return this.currentMode;
    }

    // 获取当前游戏模式名称
    getCurrentModeName() {
        const modeNames = {
            [CONFIG.modes.STABLE_ORBIT]: '稳定环绕',
            [CONFIG.modes.IMPACT_DESTROY]: '撞击摧毁',
            [CONFIG.modes.COLLECT_DEBRIS]: '收集碎片'
        };
        return modeNames[this.currentMode] || '未知模式';
    }

    // 更新游戏模式
    update() {
        this.modeTimer++;

        // 根据不同模式执行不同逻辑
        switch (this.currentMode) {
            case CONFIG.modes.STABLE_ORBIT:
                this.updateStableOrbitMode();
                break;
            case CONFIG.modes.IMPACT_DESTROY:
                this.updateImpactDestroyMode();
                break;
            case CONFIG.modes.COLLECT_DEBRIS:
                this.updateCollectDebrisMode();
                break;
        }

        // 检查碰撞并处理得分
        this.checkCollisions();
    }

    // 更新稳定环绕模式
    updateStableOrbitMode() {
        const satellites = this.game.physics.getBodiesByType('satellite');

        satellites.forEach(satellite => {
            // 每完成一圈轨道加分
            if (satellite.orbitsCompleted > this.lastOrbitCount) {
                this.game.addScore(CONFIG.scoring.orbitComplete);
                this.lastOrbitCount = satellite.orbitsCompleted;
            }
        });
    }

    // 更新撞击摧毁模式
    updateImpactDestroyMode() {
        // 该模式下撞击小行星得分更高
        // 碰撞检测在 checkCollisions 中处理
    }

    // 更新收集碎片模式
    updateCollectDebrisMode() {
        // 该模式下需要收集所有小行星
        // 碰撞检测在 checkCollisions 中处理
    }

    // 检查碰撞并处理得分
    checkCollisions() {
        const collisions = this.game.physics.detectCollisions();

        collisions.forEach(collision => {
            const { bodyA, bodyB } = collision;

            // 卫星与行星碰撞
            if ((bodyA.type === 'satellite' && bodyB.type === 'planet') ||
                (bodyA.type === 'planet' && bodyB.type === 'satellite')) {
                const satellite = bodyA.type === 'satellite' ? bodyA : bodyB;
                this.handleSatelliteDestroyed(satellite);
            }

            // 卫星与小行星碰撞
            if ((bodyA.type === 'satellite' && bodyB.type === 'asteroid') ||
                (bodyA.type === 'asteroid' && bodyB.type === 'satellite')) {
                const satellite = bodyA.type === 'satellite' ? bodyA : bodyB;
                const asteroid = bodyA.type === 'asteroid' ? bodyA : bodyB;
                this.handleSatelliteAsteroidCollision(satellite, asteroid);
            }

            // 小行星与行星碰撞
            if ((bodyA.type === 'asteroid' && bodyB.type === 'planet') ||
                (bodyA.type === 'planet' && bodyB.type === 'asteroid')) {
                const asteroid = bodyA.type === 'asteroid' ? bodyA : bodyB;
                this.handleAsteroidDestroyed(asteroid);
            }
        });
    }

    // 处理卫星被摧毁
    handleSatelliteDestroyed(satellite) {
        // 添加爆炸效果
        this.game.particleSystem.addExplosion(satellite.position, 30, '#ffff00');

        // 扣分
        this.game.addScore(CONFIG.scoring.satelliteLost);

        // 移除卫星
        satellite.explode();
        this.game.physics.removeBody(satellite);
    }

    // 处理卫星与小行星碰撞
    handleSatelliteAsteroidCollision(satellite, asteroid) {
        // 添加爆炸效果
        this.game.particleSystem.addExplosion(satellite.position, 40, '#ff6600');

        // 根据模式加分
        if (this.currentMode === CONFIG.modes.IMPACT_DESTROY) {
            this.game.addScore(CONFIG.scoring.asteroidImpact);
        } else if (this.currentMode === CONFIG.modes.COLLECT_DEBRIS) {
            this.game.addScore(CONFIG.scoring.asteroidCapture);
        }

        // 移除卫星和小行星
        satellite.explode();
        asteroid.explode();
        this.game.physics.removeBody(satellite);
        this.game.physics.removeBody(asteroid);

        // 检查是否完成收集碎片模式
        if (this.currentMode === CONFIG.modes.COLLECT_DEBRIS) {
            const remainingAsteroids = this.game.physics.getBodiesByType('asteroid').length;
            if (remainingAsteroids === 0) {
                // 所有小行星都被收集，获得额外奖励
                this.game.addScore(5000);
            }
        }
    }

    // 处理小行星被摧毁
    handleAsteroidDestroyed(asteroid) {
        // 添加爆炸效果
        this.game.particleSystem.addExplosion(asteroid.position, 50, '#888888');

        // 移除小行星
        asteroid.explode();
        this.game.physics.removeBody(asteroid);
    }

    // 获取当前模式的目标描述
    getModeObjective() {
        const objectives = {
            [CONFIG.modes.STABLE_ORBIT]: '维持最多卫星稳定轨道',
            [CONFIG.modes.IMPACT_DESTROY]: '故意碰撞小行星得分',
            [CONFIG.modes.COLLECT_DEBRIS]: '捕获所有小行星'
        };
        return objectives[this.currentMode] || '完成当前模式目标';
    }
}