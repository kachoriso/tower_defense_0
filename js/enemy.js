/**
 * enemy.js - 敵クラス
 * 敵ユニットの動作と描画
 */

class Enemy {
    /**
     * コンストラクタ
     * @param {string} type - 敵のタイプ
     * @param {Array} path - 移動パス
     */
    constructor(type, path) {
        this.type = type;
        this.path = path;
        
        // 敵タイプ別のステータス設定
        this.setStats(type);
        
        // 位置情報
        this.x = path[0].x;
        this.y = path[0].y;
        this.currentWaypointIndex = 1;
        
        // ステータス効果
        this.slowEffect = 0; // 減速効果（0-1）
        this.slowDuration = 0; // 減速効果の残り時間
        
        // 描画用
        this.radius = this.size;
        
        // エフェクト用
        this.hitEffect = 0; // ヒットエフェクトの残り時間
    }
    
    /**
     * タイプ別ステータス設定
     * @param {string} type - 敵タイプ
     */
    setStats(type) {
        switch (type) {
            case 'basic':
                this.maxHp = 50;
                this.hp = 50;
                this.baseSpeed = 50; // ピクセル/秒
                this.goldReward = 10;
                this.damage = 1;
                this.color = '#4299e1'; // 青
                this.size = 8;
                break;
                
            case 'fast':
                this.maxHp = 30;
                this.hp = 30;
                this.baseSpeed = 100;
                this.goldReward = 15;
                this.damage = 1;
                this.color = '#f6e05e'; // 黄
                this.size = 7;
                break;
                
            case 'tank':
                this.maxHp = 200;
                this.hp = 200;
                this.baseSpeed = 30;
                this.goldReward = 30;
                this.damage = 3;
                this.color = '#805ad5'; // 紫
                this.size = 12;
                break;
                
            case 'boss':
                this.maxHp = 500;
                this.hp = 500;
                this.baseSpeed = 40;
                this.goldReward = 100;
                this.damage = 5;
                this.color = '#e53e3e'; // 赤
                this.size = 15;
                break;
                
            default:
                this.setStats('basic');
        }
    }
    
    /**
     * 更新処理
     * @param {number} deltaTime - 経過時間（秒）
     */
    update(deltaTime) {
        // 減速効果の更新
        if (this.slowDuration > 0) {
            this.slowDuration -= deltaTime;
            if (this.slowDuration <= 0) {
                this.slowEffect = 0;
            }
        }
        
        // ヒットエフェクトの更新
        if (this.hitEffect > 0) {
            this.hitEffect -= deltaTime;
            if (this.hitEffect < 0) {
                this.hitEffect = 0;
            }
        }
        
        // 現在の速度を計算（減速効果を適用）
        const currentSpeed = this.baseSpeed * (1 - this.slowEffect);
        
        // 次のウェイポイントへ移動
        if (this.currentWaypointIndex < this.path.length) {
            const target = this.path[this.currentWaypointIndex];
            const dx = target.x - this.x;
            const dy = target.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < currentSpeed * deltaTime) {
                // ウェイポイントに到達
                this.x = target.x;
                this.y = target.y;
                this.currentWaypointIndex++;
            } else {
                // ウェイポイントへ移動
                this.x += (dx / dist) * currentSpeed * deltaTime;
                this.y += (dy / dist) * currentSpeed * deltaTime;
            }
        }
    }
    
    /**
     * ダメージを受ける
     * @param {number} amount - ダメージ量
     */
    takeDamage(amount) {
        this.hp -= amount;
        if (this.hp < 0) {
            this.hp = 0;
        }
    }
    
    /**
     * 減速効果を適用
     * @param {number} amount - 減速率（0-1）
     * @param {number} duration - 持続時間（秒）
     */
    applySlow(amount, duration) {
        if (amount > this.slowEffect) {
            this.slowEffect = amount;
            this.slowDuration = duration;
        }
    }
    
    /**
     * 死亡判定
     * @returns {boolean} 死亡していればtrue
     */
    isDead() {
        return this.hp <= 0;
    }
    
    /**
     * ゴール到達判定
     * @returns {boolean} ゴールに到達していればtrue
     */
    reachedEnd() {
        return this.currentWaypointIndex >= this.path.length;
    }
    
    /**
     * 描画処理
     * @param {CanvasRenderingContext2D} ctx - Canvas 2Dコンテキスト
     */
    draw(ctx) {
        // ヒットエフェクト（点滅）
        let enemyColor = this.color;
        if (this.hitEffect > 0) {
            // 点滅させる
            const flash = Math.sin(this.hitEffect * 50) > 0;
            enemyColor = flash ? '#ffffff' : this.color;
        }
        
        // 敵の本体（円）
        ctx.fillStyle = enemyColor;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 枠線
        ctx.strokeStyle = this.hitEffect > 0 ? '#ffff00' : '#ffffff';
        ctx.lineWidth = this.hitEffect > 0 ? 3 : 2;
        ctx.stroke();
        
        // 減速エフェクト
        if (this.slowEffect > 0) {
            ctx.strokeStyle = '#48bb78';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 3, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // HPバー
        this.drawHealthBar(ctx);
    }
    
    /**
     * HPバーの描画
     * @param {CanvasRenderingContext2D} ctx - Canvas 2Dコンテキスト
     */
    drawHealthBar(ctx) {
        const barWidth = this.radius * 2.5;
        const barHeight = 4;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.radius - 10;
        
        // 背景（赤）
        ctx.fillStyle = '#4a5568';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // HP（緑）
        const hpWidth = (this.hp / this.maxHp) * barWidth;
        ctx.fillStyle = this.hp > this.maxHp * 0.5 ? '#48bb78' : 
                       this.hp > this.maxHp * 0.25 ? '#f6e05e' : '#f56565';
        ctx.fillRect(barX, barY, hpWidth, barHeight);
        
        // 枠線
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }
}

console.log('enemy.js loaded');

