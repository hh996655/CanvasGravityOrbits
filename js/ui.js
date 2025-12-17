import { CONFIG } from './config.js';

export class UI {
    constructor(game) {
        this.game = game;
        this.font = '16px Arial';
        this.textColor = '#ffffff';
        this.shadowColor = '#000000';
    }

    // 绘制 UI
    draw(context) {
        // 设置字体
        context.font = this.font;
        context.fillStyle = this.textColor;
        context.shadowColor = this.shadowColor;
        context.shadowBlur = 5;
        context.lineWidth = 2;

        // 绘制左上角信息
        this.drawTopLeftInfo(context);

        // 绘制右上角信息
        this.drawTopRightInfo(context);

        // 绘制底部信息
        this.drawBottomInfo(context);

        // 绘制暂停提示
        if (this.game.isPaused) {
            this.drawPauseMessage(context);
        }

        // 重置阴影
        context.shadowColor = 'transparent';
        context.shadowBlur = 0;
    }

    // 绘制左上角信息
    drawTopLeftInfo(context) {
        const padding = 10;
        let y = padding + 20;

        // 当前选中卫星的速度
        const satellites = this.game.physics.getBodiesByType('satellite');
        if (satellites.length > 0) {
            const speed = satellites[0].getSpeed().toFixed(2);
            context.fillText(`速度: ${speed} m/s`, padding, y);
            y += 20;
        }

        // 轨道数
        const totalOrbits = satellites.reduce((sum, satellite) => sum + satellite.orbitsCompleted, 0);
        context.fillText(`轨道数: ${totalOrbits}`, padding, y);
        y += 20;

        // 分数
        context.fillText(`分数: ${this.game.getScore()}`, padding, y);
        y += 20;

        // 最高分
        context.fillText(`最高分: ${this.game.getHighScore()}`, padding, y);
    }

    // 绘制右上角信息
    drawTopRightInfo(context) {
        const padding = 10;
        const canvasWidth = CONFIG.canvas.width;
        let y = padding + 20;

        // 当前模式
        const modeName = this.game.modeManager.getCurrentModeName();
        const modeTextWidth = context.measureText(modeName).width;
        context.fillText(modeName, canvasWidth - modeTextWidth - padding, y);
        y += 20;

        // 时间倍速
        const timeSpeedText = `倍速: ${this.game.timeSpeed}x`;
        const timeSpeedTextWidth = context.measureText(timeSpeedText).width;
        context.fillText(timeSpeedText, canvasWidth - timeSpeedTextWidth - padding, y);
    }

    // 绘制底部信息
    drawBottomInfo(context) {
        const padding = 10;
        const canvasHeight = CONFIG.canvas.height;

        // 控制提示
        const controlsText = '按 H 查看帮助 | P 暂停 | R 重置 | M 切换模式 | +/- 加速/减速';
        const textWidth = context.measureText(controlsText).width;
        const x = (CONFIG.canvas.width - textWidth) / 2;
        const y = canvasHeight - padding;

        context.fillText(controlsText, x, y);

        // 当前模式目标
        const objectiveText = this.game.modeManager.getModeObjective();
        const objectiveTextWidth = context.measureText(objectiveText).width;
        const objectiveX = (CONFIG.canvas.width - objectiveTextWidth) / 2;
        const objectiveY = canvasHeight - padding - 20;

        context.fillText(objectiveText, objectiveX, objectiveY);
    }

    // 绘制暂停提示
    drawPauseMessage(context) {
        const message = '游戏已暂停';
        const textWidth = context.measureText(message).width;
        const x = (CONFIG.canvas.width - textWidth) / 2;
        const y = CONFIG.canvas.height / 2;

        context.font = '32px Arial';
        context.fillStyle = '#ff6600';
        context.fillText(message, x, y);
        context.font = this.font;
        context.fillStyle = this.textColor;
    }

    // 显示消息提示
    showMessage(message, duration = 2000) {
        // 可以实现临时消息显示
        console.log(message);
    }

    // 更新 UI（如果需要动态更新）
    update() {
        // 目前不需要额外更新
    }
}