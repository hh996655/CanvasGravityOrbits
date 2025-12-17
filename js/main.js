import { CONFIG } from './config.js';
import { Physics } from './physics.js';
import { CelestialBody } from './body.js';
import { Vector2D, random } from './utils.js';
import { Launcher } from './launcher.js';
import { ParticleSystem } from './particles.js';
import { GameModeManager } from './modes.js';
import { UI } from './ui.js';
import { Starfield } from './starfield.js';

class Game {
    constructor() {
        // 获取画布和上下文
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // 设置画布尺寸
        this.canvas.width = CONFIG.canvas.width;
        this.canvas.height = CONFIG.canvas.height;

        // 游戏状态
        this.isPaused = false;
        this.timeSpeed = 1;
        this.lastTime = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('highScore') || 0;

        // 初始化游戏组件
        this.physics = new Physics();
        this.particleSystem = new ParticleSystem();
        this.modeManager = new GameModeManager(this);
        this.ui = new UI(this);
        this.starfield = new Starfield();

        // 初始化发射系统
        this.launcher = new Launcher(this);

        // 初始化场景
        this.initScene();

        // 绑定事件监听器
        this.bindEvents();

        // 开始游戏循环
        this.gameLoop();
    }

    // 初始化场景
    initScene() {
        // 创建大行星（位于画布中心）
        const planet = new CelestialBody({
            position: new Vector2D(CONFIG.canvas.width / 2, CONFIG.canvas.height / 2),
            velocity: new Vector2D(0, 0),
            mass: CONFIG.planet.mass,
            radius: CONFIG.planet.radius,
            color: CONFIG.planet.color,
            type: 'planet',
            trailLength: 0
        });
        this.physics.addBody(planet);

        // 创建随机小行星
        for (let i = 0; i < CONFIG.asteroid.count; i++) {
            this.createRandomAsteroid();
        }

        // 初始化星空背景
        this.starfield.init(CONFIG.canvas.width, CONFIG.canvas.height);
    }

    // 创建随机小行星
    createRandomAsteroid() {
        // 在行星周围随机位置生成
        const angle = random(0, Math.PI * 2);
        const distance = random(CONFIG.planet.radius + 50, CONFIG.canvas.width / 2 - 50);
        const x = CONFIG.canvas.width / 2 + Math.cos(angle) * distance;
        const y = CONFIG.canvas.height / 2 + Math.sin(angle) * distance;

        // 计算初始速度（使小行星进入轨道）
        const speed = Math.sqrt(CONFIG.physics.G * CONFIG.planet.mass / distance);
        const velocityX = -Math.sin(angle) * speed;
        const velocityY = Math.cos(angle) * speed;

        const asteroid = new CelestialBody({
            position: new Vector2D(x, y),
            velocity: new Vector2D(velocityX, velocityY),
            mass: random(CONFIG.asteroid.minMass, CONFIG.asteroid.maxMass),
            radius: random(CONFIG.asteroid.minRadius, CONFIG.asteroid.maxRadius),
            color: CONFIG.asteroid.color,
            type: 'asteroid',
            trailLength: 50
        });

        this.physics.addBody(asteroid);
    }

    // 创建卫星
    createSatellite(position, velocity) {
        const satellite = new CelestialBody({
            position: position,
            velocity: velocity,
            mass: CONFIG.satellite.mass,
            radius: CONFIG.satellite.radius,
            color: CONFIG.satellite.color,
            type: 'satellite',
            trailLength: CONFIG.satellite.trailLength
        });

        this.physics.addBody(satellite);
        return satellite;
    }

    // 绑定事件监听器
    bindEvents() {
        // 鼠标事件
        this.canvas.addEventListener('mousedown', (e) => this.launcher.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.launcher.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.launcher.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.launcher.handleMouseLeave(e));

        // 触摸事件
        this.canvas.addEventListener('touchstart', (e) => this.launcher.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.launcher.handleTouchMove(e));
        this.canvas.addEventListener('touchend', (e) => this.launcher.handleTouchEnd(e));

        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // 帮助面板
        const helpPanel = document.getElementById('help');
        helpPanel.addEventListener('click', () => {
            helpPanel.classList.remove('show');
        });
    }

    // 处理键盘输入
    handleKeyDown(e) {
        switch (e.key) {
            case 'p':
            case 'P':
                this.togglePause();
                break;
            case 'r':
            case 'R':
                this.reset();
                break;
            case 'm':
            case 'M':
                this.modeManager.toggleMode();
                break;
            case '+':
            case '=':
                this.increaseTimeSpeed();
                break;
            case '-':
            case '_':
                this.decreaseTimeSpeed();
                break;
            case 'h':
            case 'H':
                document.getElementById('help').classList.toggle('show');
                break;
        }
    }

    // 切换暂停状态
    togglePause() {
        this.isPaused = !this.isPaused;
    }

    // 重置游戏
    reset() {
        this.physics.clear();
        this.particleSystem.clear();
        this.score = 0;
        this.timeSpeed = 1;
        this.isPaused = false;
        this.initScene();
    }

    // 增加时间速度
    increaseTimeSpeed() {
        this.timeSpeed = Math.min(this.timeSpeed + CONFIG.timeSpeed.step, CONFIG.timeSpeed.max);
    }

    // 减少时间速度
    decreaseTimeSpeed() {
        this.timeSpeed = Math.max(this.timeSpeed - CONFIG.timeSpeed.step, CONFIG.timeSpeed.min);
    }

    // 游戏循环
    gameLoop(currentTime = 0) {
        // 计算 deltaTime
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // 清除画布
        this.ctx.fillStyle = '#0a0a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制星空背景
        this.starfield.update();
        this.starfield.draw(this.ctx);

        // 如果游戏没有暂停，更新游戏状态
        if (!this.isPaused) {
            // 更新物理系统
            this.physics.update(deltaTime, this.timeSpeed);

            // 更新粒子系统
            this.particleSystem.update(deltaTime, this.timeSpeed);

            // 更新游戏模式
            this.modeManager.update();

            // 更新发射系统
            this.launcher.update();
        }

        // 绘制所有元素
        this.physics.draw(this.ctx);
        this.particleSystem.draw(this.ctx);
        this.launcher.draw(this.ctx);

        // 绘制 UI
        this.ui.draw(this.ctx);

        // 请求下一次动画帧
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    // 添加分数
    addScore(points) {
        this.score += points;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore);
        }
    }

    // 获取当前分数
    getScore() {
        return this.score;
    }

    // 获取最高分
    getHighScore() {
        return this.highScore;
    }
}

// 启动游戏
window.addEventListener('load', () => {
    new Game();
});