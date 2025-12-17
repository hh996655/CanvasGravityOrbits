export const CONFIG = {
    // 画布设置
    canvas: {
        width: 800,
        height: 800
    },

    // 物理常数
    physics: {
        G: 6.674e-11 * 1e10, // 引力常数（缩放）
        timeStep: 0.016,       // 固定时间步长 (~60fps)
        damping: 0.9999         // 速度阻尼（防止能量无限增加）
    },

    // 大行星设置
    planet: {
        mass: 1e6,
        radius: 80,
        color: '#4a9eff',
        gradientColors: ['#1a5f99', '#4a9eff', '#8ac4ff']
    },

    // 小行星设置
    asteroid: {
        count: 5,
        minMass: 10,
        maxMass: 50,
        minRadius: 5,
        maxRadius: 15,
        color: '#888888'
    },

    // 卫星设置
    satellite: {
        mass: 1,
        radius: 4,
        color: '#ffff00',
        trailLength: 200
    },

    // 粒子系统设置
    particles: {
        emissionRate: 10,
        maxParticles: 800,
        lifeTime: 2,
        fadeOut: true
    },

    // 游戏模式
    modes: {
        STABLE_ORBIT: 'stable_orbit',
        IMPACT_DESTROY: 'impact_destroy',
        COLLECT_DEBRIS: 'collect_debris'
    },

    // 分数设置
    scoring: {
        orbitComplete: 100,
        asteroidImpact: 500,
        asteroidCapture: 1000,
        satelliteLost: -50
    },

    // 时间加速设置
    timeSpeed: {
        min: 0.25,
        max: 8,
        step: 0.25
    }
};