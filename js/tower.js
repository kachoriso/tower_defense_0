/**
 * tower.js - タワークラス
 * タワーの動作と描画
 */

class Tower {
    /**
     * コンストラクタ
     * @param {string} type - タワータイプ
     * @param {number} x - X座標
     * @param {number} y - Y座標
     * @param {number} gridX - グリッドX座標
     * @param {number} gridY - グリッドY座標
     * @param {Game} game - ゲームインスタンス
     */
    constructor(type, x, y, gridX, gridY, game) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.gridX = gridX;
        this.gridY = gridY;
        this.game = game;
        
        this.level = 1;
        this.target = null;
        this.attackCooldown = 0;
        
        // タイプ別のステータス設定
        this.setStats(type, 1);
        
        console.log(`Tower created: ${type} at (${gridX}, ${gridY})`);
    }
    
    /**
     * タイプとレベル別ステータス設定
     * @param {string} type - タワータイプ
     * @param {number} level - レベル
     */
    setStats(type, level) {
        switch (type) {
            case 'basic':
                this.baseCost = 50;
                if (level === 1) {
                    this.damage = 10;
                    this.attackSpeed = 1.0;
                    this.range = 100;
                } else if (level === 2) {
                    this.damage = 20;
                    this.attackSpeed = 1.0;
                    this.range = 120;
                } else {
                    this.damage = 35;
                    this.attackSpeed = 1.0;
                    this.range = 140;
                }
                this.color = '#4299e1';
                this.projectileColor = '#4299e1';
                break;
                
            case 'sniper':
                this.baseCost = 100;
                if (level === 1) {
                    this.damage = 50;
                    this.attackSpeed = 2.5;
                    this.range = 200;
                } else if (level === 2) {
                    this.damage = 80;
                    this.attackSpeed = 2.5;
                    this.range = 240;
                } else {
                    this.damage = 120;
                    this.attackSpeed = 2.5;
                    this.range = 280;
                }
                this.color = '#ed8936';
                this.projectileColor = '#ed8936';
                break;
                
            case 'aoe':
                this.baseCost = 150;
                if (level === 1) {
                    this.damage = 15;
                    this.attackSpeed = 1.5;
                    this.range = 80;
                    this.aoeRange = 60;
                } else if (level === 2) {
                    this.damage = 25;
                    this.attackSpeed = 1.5;
                    this.range = 80;
                    this.aoeRange = 80;
                } else {
                    this.damage = 40;
                    this.attackSpeed = 1.5;
                    this.range = 80;
                    this.aoeRange = 100;
                }
                this.color = '#f56565';
                this.projectileColor = '#f56565';
                this.isAOE = true;
                break;
                
            case 'slow':
                this.baseCost = 80;
                if (level === 1) {
                    this.damage = 5;
                    this.attackSpeed = 0.5;
                    this.range = 90;
                    this.slowAmount = 0.5;
                    this.slowDuration = 3.0;
                } else if (level === 2) {
                    this.damage = 5;
                    this.attackSpeed = 0.5;
                    this.range = 90;
                    this.slowAmount = 0.7;
                    this.slowDuration = 4.0;
                } else {
                    this.damage = 5;
                    this.attackSpeed = 0.5;
                    this.range = 90;
                    this.slowAmount = 0.9;
                    this.slowDuration = 5.0;
                }
                this.color = '#48bb78';
                this.projectileColor = '#48bb78';
                this.isSlow = true;
                break;
                
            default:
                this.setStats('basic', level);
        }
    }
    
    /**
     * 更新処理
     * @param {number} deltaTime - 経過時間（秒）
     * @param {Array} enemies - 敵の配列
     */
    update(deltaTime, enemies) {
        // 攻撃クールダウンの更新
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        // ターゲットの検索
        this.target = this.findTarget(enemies);
        
        // 攻撃可能なら攻撃
        if (this.target && this.canAttack()) {
            this.attack(this.target);
        }
    }
    
    /**
     * ターゲットの検索
     * @param {Array} enemies - 敵の配列
     * @returns {Enemy|null} ターゲットまたはnull
     */
    findTarget(enemies) {
        let closestEnemy = null;
        let maxProgress = -1;
        
        for (const enemy of enemies) {
            const dist = distance(this.x, this.y, enemy.x, enemy.y);
            
            if (dist <= this.range) {
                // 射程内の敵の中で、最もゴールに近い敵を狙う
                if (enemy.currentWaypointIndex > maxProgress) {
                    maxProgress = enemy.currentWaypointIndex;
                    closestEnemy = enemy;
                }
            }
        }
        
        return closestEnemy;
    }
    
    /**
     * 攻撃可能か判定
     * @returns {boolean} 攻撃可能ならtrue
     */
    canAttack() {
        return this.attackCooldown <= 0;
    }
    
    /**
     * 攻撃処理
     * @param {Enemy} target - ターゲット
     */
    attack(target) {
        // クールダウンを設定
        this.attackCooldown = this.attackSpeed;
        
        // 弾丸を生成
        const projectile = new Projectile(
            this.x,
            this.y,
            target,
            this.damage,
            this.projectileColor,
            this
        );
        
        this.game.addProjectile(projectile);
    }
    
    /**
     * アップグレード処理
     */
    upgrade() {
        if (this.level < 3) {
            this.level++;
            this.setStats(this.type, this.level);
        }
    }
    
    /**
     * アップグレードコストの取得
     * @returns {number} コスト
     */
    getUpgradeCost() {
        const costs = {
            basic: [50, 75],
            sniper: [75, 100],
            aoe: [100, 125],
            slow: [60, 80]
        };
        
        const typeCosts = costs[this.type] || costs.basic;
        return typeCosts[this.level - 1] || 0;
    }
    
    /**
     * 売却価格の取得
     * @returns {number} 売却価格
     */
    getSellValue() {
        let totalCost = this.baseCost;
        const costs = {
            basic: [50, 75],
            sniper: [75, 100],
            aoe: [100, 125],
            slow: [60, 80]
        };
        
        const typeCosts = costs[this.type] || costs.basic;
        for (let i = 0; i < this.level - 1; i++) {
            totalCost += typeCosts[i];
        }
        
        return Math.floor(totalCost * 0.7);
    }
    
    /**
     * 描画処理
     * @param {CanvasRenderingContext2D} ctx - Canvas 2Dコンテキスト
     */
    draw(ctx) {
        // タワーの本体（円）
        const radius = 15 + this.level * 2;
        
        // グラデーション
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color));
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // 枠線
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // レベル表示
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.level, this.x, this.y);
        
        // ターゲットへの線（デバッグ用）
        if (this.target) {
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.target.x, this.target.y);
            ctx.stroke();
            ctx.globalAlpha = 1.0;
        }
    }
    
    /**
     * 色を暗くする
     * @param {string} color - 元の色
     * @returns {string} 暗い色
     */
    darkenColor(color) {
        // 簡易的な暗色化
        const colorMap = {
            '#4299e1': '#2c5aa0',
            '#ed8936': '#b85c1f',
            '#f56565': '#c23838',
            '#48bb78': '#2d8a52'
        };
        return colorMap[color] || color;
    }
}

console.log('tower.js loaded');

