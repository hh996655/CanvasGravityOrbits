// 2D 向量工具类
export class Vector2D {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    // 向量加法
    add(vector) {
        this.x += vector.x;
        this.y += vector.y;
        return this;
    }

    // 向量减法
    subtract(vector) {
        this.x -= vector.x;
        this.y -= vector.y;
        return this;
    }

    // 数乘
    multiply(scalar) {
        this.x *= scalar;
        this.y *= scalar;
        return this;
    }

    // 数除
    divide(scalar) {
        if (scalar !== 0) {
            this.x /= scalar;
            this.y /= scalar;
        }
        return this;
    }

    // 点积
    dot(vector) {
        return this.x * vector.x + this.y * vector.y;
    }

    // 长度（模）
    length() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    // 长度平方（避免开方，用于比较）
    lengthSquared() {
        return this.x * this.x + this.y * this.y;
    }

    // 归一化（单位向量）
    normalize() {
        const len = this.length();
        if (len !== 0) {
            this.x /= len;
            this.y /= len;
        }
        return this;
    }

    // 限制向量长度
    limit(max) {
        if (this.lengthSquared() > max * max) {
            this.normalize().multiply(max);
        }
        return this;
    }

    // 夹角（弧度）
    angle() {
        return Math.atan2(this.y, this.x);
    }

    // 旋转
    rotate(angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const x = this.x * cos - this.y * sin;
        const y = this.x * sin + this.y * cos;
        this.x = x;
        this.y = y;
        return this;
    }

    // 克隆向量
    clone() {
        return new Vector2D(this.x, this.y);
    }

    // 静态方法：向量加法
    static add(vector1, vector2) {
        return new Vector2D(vector1.x + vector2.x, vector1.y + vector2.y);
    }

    // 静态方法：向量减法
    static subtract(vector1, vector2) {
        return new Vector2D(vector1.x - vector2.x, vector1.y - vector2.y);
    }

    // 静态方法：数乘
    static multiply(vector, scalar) {
        return new Vector2D(vector.x * scalar, vector.y * scalar);
    }

    // 静态方法：两点间距离
    static distance(vector1, vector2) {
        const dx = vector1.x - vector2.x;
        const dy = vector1.y - vector2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // 静态方法：创建随机向量
    static random(min = 0, max = 1) {
        return new Vector2D(
            Math.random() * (max - min) + min,
            Math.random() * (max - min) + min
        );
    }
}

// 工具函数：随机数生成
export function random(min, max) {
    return Math.random() * (max - min) + min;
}

// 工具函数：角度转弧度
export function degreesToRadians(degrees) {
    return degrees * Math.PI / 180;
}

// 工具函数：弧度转角度
export function radiansToDegrees(radians) {
    return radians * 180 / Math.PI;
}

// 工具函数：夹紧值在范围内
export function clamp(value, min, max) {
    return Math.max(min, Math.min(value, max));
}

// 工具函数：线性插值
export function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
}

// 工具函数：映射值到新范围
export function map(value, start1, stop1, start2, stop2) {
    return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
}