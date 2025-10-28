/**
 * projectile.js - 弾丸クラス
 * タワーから発射される弾丸の動作と描画
 */

class Projectile {
    /**
     * コンストラクタ
     * @param {number} x - 開始X座標
     * @param {number} y - 開始Y座標
     * @param {Enemy} target - ターゲット敵
     * @param {number} damage - ダメージ量
     * @param {string} color - 弾丸の色
     * @param {Tower} tower - 発射したタワー
     */
    constructor(x, y, target, damage, color, tower) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.color = color;
        this.tower = tower;
        
        this.speed = 300; // ピクセル/秒
        this.radius = 4;
        this.reached = false;
    }
    
    /**
     * 更新処理
     * @param {number} deltaTime - 経過時間（秒）
     */
    update(deltaTime) {
        if (this.reached || !this.target || this.target.isDead()) {
            this.reached = true;
            return;
        }
        
        // ターゲットへの方向と距離を計算
        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // ターゲットに到達したか判定
        if (dist < this.speed * deltaTime) {
            this.x = this.target.x;
            this.y = this.target.y;
            this.reached = true;
        } else {
            // ターゲットへ移動
            this.x += (dx / dist) * this.speed * deltaTime;
            this.y += (dy / dist) * this.speed * deltaTime;
        }
    }
    
    /**
     * ターゲット到達判定
     * @returns {boolean} 到達していればtrue
     */
    hasReachedTarget() {
        return this.reached;
    }
    
    /**
     * ダメージ適用
     */
    applyDamage() {
        if (!this.target || this.target.isDead()) {
            return;
        }
        
        // ヒットエフェクトフラグを設定
        this.target.hitEffect = 0.2; // 0.2秒間点滅
        
        // AOEタワーの場合
        if (this.tower.isAOE) {
            this.applyAOEDamage();
            // AOEエフェクトを追加
            if (this.tower.game) {
                this.tower.game.addExplosionEffect(this.target.x, this.target.y, this.tower.aoeRange);
            }
        }
        // 減速タワーの場合
        else if (this.tower.isSlow) {
            this.target.takeDamage(this.damage);
            this.target.applySlow(this.tower.slowAmount, this.tower.slowDuration);
        }
        // 通常ダメージ
        else {
            this.target.takeDamage(this.damage);
        }
    }
    
    /**
     * 範囲ダメージの適用
     */
    applyAOEDamage() {
        const enemies = this.tower.game.enemies;
        
        for (const enemy of enemies) {
            const dist = distance(this.target.x, this.target.y, enemy.x, enemy.y);
            
            if (dist <= this.tower.aoeRange) {
                enemy.takeDamage(this.damage);
                enemy.hitEffect = 0.2;
            }
        }
    }
    
    /**
     * 描画処理
     * @param {CanvasRenderingContext2D} ctx - Canvas 2Dコンテキスト
     */
    draw(ctx) {
        // トレイル効果（軌跡）
        if (this.target && !this.reached) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.3;
            ctx.lineCap = 'round';
            
            // 弾丸から少し後ろにトレイル
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > 0) {
                const trailLength = 15;
                const trailX = this.x - (dx / dist) * trailLength;
                const trailY = this.y - (dy / dist) * trailLength;
                
                ctx.beginPath();
                ctx.moveTo(trailX, trailY);
                ctx.lineTo(this.x, this.y);
                ctx.stroke();
            }
            ctx.globalAlpha = 1.0;
        }
        
        // 弾丸本体（グロー効果）
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 2);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();
        
        // 弾丸コア
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 光沢効果
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x - 1, this.y - 1, this.radius / 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

console.log('projectile.js loaded');

