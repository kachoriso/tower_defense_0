/**
 * game.js - ゲームループと状態管理
 * ゲーム全体のコントロールを行うメインクラス
 */

// ゲーム状態定数
const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    WAVE_PREPARATION: 'wave_preparation',
    GAME_OVER: 'game_over',
    VICTORY: 'victory'
};

/**
 * Gameクラス - ゲーム全体を管理
 */
class Game {
    /**
     * コンストラクタ
     * @param {HTMLCanvasElement} canvas - Canvasエレメント
     * @param {CanvasRenderingContext2D} ctx - Canvas 2Dコンテキスト
     */
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        
        // ゲーム状態
        this.state = GameState.MENU;
        
        // リソース
        this.hp = 20;
        this.maxHp = 20;
        this.gold = 200;
        this.currentWave = 0;
        this.totalWaves = 20;
        
        // 統計情報
        this.totalKills = 0;
        this.totalGoldEarned = 0;
        
        // エンティティ管理
        this.map = null;
        this.towers = [];
        this.enemies = [];
        this.projectiles = [];
        this.explosionEffects = []; // 爆発エフェクト
        
        // ウェーブ管理
        this.waveInProgress = false;
        this.waveEnemies = [];
        this.enemySpawnTimer = 0;
        this.enemySpawnInterval = 1.0; // 秒
        
        // 時間管理
        this.lastTime = 0;
        this.gameTime = 0;
        
        // UI管理
        this.ui = null;
        this.selectedTowerType = null;
        this.selectedTower = null;
        this.mouseX = 0;
        this.mouseY = 0;
        
        // アニメーションフレームID
        this.animationId = null;
        
        console.log('Game instance created');
    }
    
    /**
     * ゲームの初期化
     */
    init() {
        console.log('Initializing game...');
        
        // マップの初期化
        this.map = new Map(this.canvas.width, this.canvas.height);
        
        // UIの初期化
        this.ui = new UI(this);
        this.ui.init();
        
        // リソースの初期化
        this.hp = this.maxHp;
        this.gold = 200;
        this.currentWave = 0;
        this.totalKills = 0;
        this.totalGoldEarned = 0;
        
        // エンティティのクリア
        this.towers = [];
        this.enemies = [];
        this.projectiles = [];
        this.explosionEffects = [];
        
        // ウェーブのリセット
        this.waveInProgress = false;
        this.waveEnemies = [];
        this.enemySpawnTimer = 0;
        
        // 時間のリセット
        this.gameTime = 0;
        
        // UIの更新
        this.updateUI();
        
        console.log('Game initialized');
    }
    
    /**
     * ゲームの開始
     */
    start() {
        console.log('Starting game...');
        this.state = GameState.WAVE_PREPARATION;
        this.lastTime = performance.now();
        this.gameLoop();
    }
    
    /**
     * メインゲームループ
     */
    gameLoop() {
        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastTime) / 1000; // 秒に変換
        this.lastTime = currentTime;
        
        // 更新処理
        this.update(deltaTime);
        
        // 描画処理
        this.render();
        
        // 次のフレームをリクエスト
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }
    
    /**
     * ゲーム状態の更新
     * @param {number} deltaTime - 前フレームからの経過時間（秒）
     */
    update(deltaTime) {
        // 一時停止中は更新しない
        if (this.state === GameState.PAUSED || 
            this.state === GameState.GAME_OVER || 
            this.state === GameState.VICTORY) {
            return;
        }
        
        // ゲーム時間の更新
        this.gameTime += deltaTime;
        
        // ウェーブ進行中の処理
        if (this.waveInProgress) {
            this.updateWave(deltaTime);
        }
        
        // 敵の更新
        this.updateEnemies(deltaTime);
        
        // タワーの更新
        this.updateTowers(deltaTime);
        
        // 弾丸の更新
        this.updateProjectiles(deltaTime);
        
        // エフェクトの更新
        this.updateEffects(deltaTime);
        
        // ゲームオーバー判定
        if (this.hp <= 0) {
            this.gameOver();
        }
        
        // 勝利判定
        if (this.currentWave >= this.totalWaves && 
            !this.waveInProgress && 
            this.enemies.length === 0) {
            this.victory();
        }
    }
    
    /**
     * ウェーブの更新
     * @param {number} deltaTime - 経過時間
     */
    updateWave(deltaTime) {
        if (this.waveEnemies.length === 0) {
            // 全ての敵が出現済み
            if (this.enemies.length === 0) {
                // 全ての敵を倒した
                this.waveComplete();
            }
            return;
        }
        
        // 敵の出現タイマー
        this.enemySpawnTimer += deltaTime;
        if (this.enemySpawnTimer >= this.enemySpawnInterval) {
            this.enemySpawnTimer = 0;
            const enemyType = this.waveEnemies.shift();
            this.spawnEnemy(enemyType);
        }
    }
    
    /**
     * 敵の更新
     * @param {number} deltaTime - 経過時間
     */
    updateEnemies(deltaTime) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(deltaTime);
            
            // 死亡した敵の処理
            if (enemy.isDead()) {
                this.gold += enemy.goldReward;
                this.totalGoldEarned += enemy.goldReward;
                this.totalKills++;
                this.enemies.splice(i, 1);
                this.updateUI();
                continue;
            }
            
            // ゴールに到達した敵の処理
            if (enemy.reachedEnd()) {
                this.hp -= enemy.damage;
                this.enemies.splice(i, 1);
                this.updateUI();
            }
        }
    }
    
    /**
     * タワーの更新
     * @param {number} deltaTime - 経過時間
     */
    updateTowers(deltaTime) {
        for (const tower of this.towers) {
            tower.update(deltaTime, this.enemies);
        }
    }
    
    /**
     * 弾丸の更新
     * @param {number} deltaTime - 経過時間
     */
    updateProjectiles(deltaTime) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            projectile.update(deltaTime);
            
            if (projectile.hasReachedTarget()) {
                projectile.applyDamage();
                this.projectiles.splice(i, 1);
            }
        }
    }
    
    /**
     * エフェクトの更新
     * @param {number} deltaTime - 経過時間
     */
    updateEffects(deltaTime) {
        for (let i = this.explosionEffects.length - 1; i >= 0; i--) {
            const effect = this.explosionEffects[i];
            effect.time += deltaTime;
            
            if (effect.time >= effect.duration) {
                this.explosionEffects.splice(i, 1);
            }
        }
    }
    
    /**
     * 描画処理
     */
    render() {
        // 画面クリア
        this.ctx.fillStyle = '#2d2d2d';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // マップの描画
        if (this.map) {
            this.map.draw(this.ctx);
        }
        
        // タワーの描画
        for (const tower of this.towers) {
            tower.draw(this.ctx);
        }
        
        // 敵の描画
        for (const enemy of this.enemies) {
            enemy.draw(this.ctx);
        }
        
        // 弾丸の描画
        for (const projectile of this.projectiles) {
            projectile.draw(this.ctx);
        }
        
        // エフェクトの描画
        this.drawEffects();
        
        // 選択中タワータイプのプレビュー
        // WAVE_PREPARATION状態でも表示できるように修正
        if (this.selectedTowerType && 
            (this.state === GameState.PLAYING || this.state === GameState.WAVE_PREPARATION)) {
            this.drawTowerPreview();
        }
        
        // 選択中タワーの射程表示
        if (this.selectedTower) {
            this.drawTowerRange(this.selectedTower);
        }
    }
    
    /**
     * タワー配置プレビューの描画
     */
    drawTowerPreview() {
        const { gridX, gridY } = worldToGrid(this.mouseX, this.mouseY);
        const { x, y } = gridToWorld(gridX, gridY);
        
        const canPlace = this.map.canPlaceTower(gridX, gridY) && 
                        !this.getTowerAt(gridX, gridY);
        
        // プレビュー円
        this.ctx.globalAlpha = 0.5;
        this.ctx.fillStyle = canPlace ? '#48bb78' : '#f56565';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 15, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 射程範囲
        const towerData = this.getTowerData(this.selectedTowerType);
        this.ctx.strokeStyle = canPlace ? '#48bb78' : '#f56565';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(x, y, towerData.range, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.globalAlpha = 1.0;
    }
    
    /**
     * タワーの射程範囲描画
     * @param {Tower} tower - タワー
     */
    drawTowerRange(tower) {
        this.ctx.strokeStyle = '#667eea';
        this.ctx.lineWidth = 2;
        this.ctx.globalAlpha = 0.3;
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tower.range, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.globalAlpha = 1.0;
    }
    
    /**
     * ウェーブの開始
     */
    startWave() {
        if (this.waveInProgress || this.currentWave >= this.totalWaves) {
            return;
        }
        
        this.currentWave++;
        this.waveInProgress = true;
        this.state = GameState.PLAYING;
        this.waveEnemies = this.generateWaveEnemies(this.currentWave);
        this.enemySpawnTimer = 0;
        this.updateUI();
        
        console.log(`Wave ${this.currentWave} started with ${this.waveEnemies.length} enemies`);
    }
    
    /**
     * ウェーブの敵を生成
     * @param {number} waveNumber - ウェーブ番号
     * @returns {Array} 敵タイプの配列
     */
    generateWaveEnemies(waveNumber) {
        const enemies = [];
        
        if (waveNumber <= 3) {
            // Wave 1-3: 基本敵のみ
            const count = 10 + (waveNumber - 1) * 5;
            for (let i = 0; i < count; i++) {
                enemies.push('basic');
            }
        } else if (waveNumber <= 6) {
            // Wave 4-6: 基本敵 + 高速敵
            const count = 25 + (waveNumber - 4) * 5;
            for (let i = 0; i < count; i++) {
                enemies.push(Math.random() < 0.7 ? 'basic' : 'fast');
            }
        } else if (waveNumber <= 9) {
            // Wave 7-9: 基本敵 + 高速敵 + タンク敵
            const count = 30 + (waveNumber - 7) * 5;
            for (let i = 0; i < count; i++) {
                const rand = Math.random();
                if (rand < 0.5) enemies.push('basic');
                else if (rand < 0.8) enemies.push('fast');
                else enemies.push('tank');
            }
        } else if (waveNumber === 10) {
            // Wave 10: ボス1体 + 基本敵20体
            enemies.push('boss');
            for (let i = 0; i < 20; i++) {
                enemies.push('basic');
            }
        } else if (waveNumber <= 14) {
            // Wave 11-14: 全種類混合
            const count = 40 + (waveNumber - 11) * 5;
            for (let i = 0; i < count; i++) {
                const rand = Math.random();
                if (rand < 0.4) enemies.push('basic');
                else if (rand < 0.7) enemies.push('fast');
                else if (rand < 0.95) enemies.push('tank');
                else enemies.push('boss');
            }
        } else if (waveNumber === 15) {
            // Wave 15: ボス2体 + 混合40体
            enemies.push('boss', 'boss');
            for (let i = 0; i < 38; i++) {
                const rand = Math.random();
                if (rand < 0.3) enemies.push('basic');
                else if (rand < 0.6) enemies.push('fast');
                else enemies.push('tank');
            }
        } else if (waveNumber <= 19) {
            // Wave 16-19: 高難易度混合
            const count = 60 + (waveNumber - 16) * 5;
            for (let i = 0; i < count; i++) {
                const rand = Math.random();
                if (rand < 0.25) enemies.push('basic');
                else if (rand < 0.55) enemies.push('fast');
                else if (rand < 0.9) enemies.push('tank');
                else enemies.push('boss');
            }
        } else {
            // Wave 20: 最終ウェーブ - ボス5体 + 大量混合
            for (let i = 0; i < 5; i++) {
                enemies.push('boss');
            }
            for (let i = 0; i < 95; i++) {
                const rand = Math.random();
                if (rand < 0.2) enemies.push('basic');
                else if (rand < 0.5) enemies.push('fast');
                else enemies.push('tank');
            }
        }
        
        return enemies;
    }
    
    /**
     * 敵の出現
     * @param {string} type - 敵のタイプ
     */
    spawnEnemy(type) {
        const enemy = new Enemy(type, this.map.path);
        this.enemies.push(enemy);
    }
    
    /**
     * ウェーブ完了
     */
    waveComplete() {
        this.waveInProgress = false;
        this.state = GameState.WAVE_PREPARATION;
        this.updateUI(); // UI更新を追加
        console.log(`Wave ${this.currentWave} complete!`);
    }
    
    /**
     * タワーの配置
     * @param {string} type - タワータイプ
     * @param {number} gridX - グリッドX座標
     * @param {number} gridY - グリッドY座標
     * @returns {boolean} 配置成功したらtrue
     */
    placeTower(type, gridX, gridY) {
        // 配置可能かチェック
        if (!this.map.canPlaceTower(gridX, gridY)) {
            return false;
        }
        
        // 既にタワーがあるかチェック
        if (this.getTowerAt(gridX, gridY)) {
            return false;
        }
        
        // コストチェック
        const towerData = this.getTowerData(type);
        if (this.gold < towerData.cost) {
            return false;
        }
        
        // タワーを作成
        const { x, y } = gridToWorld(gridX, gridY);
        const tower = new Tower(type, x, y, gridX, gridY, this);
        
        // ゴールド消費
        this.gold -= towerData.cost;
        
        // タワーを追加
        this.towers.push(tower);
        
        // UIを更新
        this.updateUI();
        
        console.log(`Tower placed: ${type} at (${gridX}, ${gridY})`);
        return true;
    }
    
    /**
     * タワーのアップグレード
     * @param {Tower} tower - タワー
     * @returns {boolean} アップグレード成功したらtrue
     */
    upgradeTower(tower) {
        if (tower.level >= 3) {
            return false; // 最大レベル
        }
        
        const cost = tower.getUpgradeCost();
        if (this.gold < cost) {
            return false; // 資金不足
        }
        
        this.gold -= cost;
        tower.upgrade();
        this.updateUI();
        
        console.log(`Tower upgraded to level ${tower.level}`);
        return true;
    }
    
    /**
     * タワーの売却
     * @param {Tower} tower - タワー
     */
    sellTower(tower) {
        const sellValue = tower.getSellValue();
        this.gold += sellValue;
        
        // タワーを削除
        const index = this.towers.indexOf(tower);
        if (index > -1) {
            this.towers.splice(index, 1);
        }
        
        this.updateUI();
        console.log(`Tower sold for ${sellValue} gold`);
    }
    
    /**
     * 指定位置のタワーを取得
     * @param {number} gridX - グリッドX座標
     * @param {number} gridY - グリッドY座標
     * @returns {Tower|null} タワーまたはnull
     */
    getTowerAt(gridX, gridY) {
        return this.towers.find(t => t.gridX === gridX && t.gridY === gridY) || null;
    }
    
    /**
     * タワーデータの取得
     * @param {string} type - タワータイプ
     * @returns {object} タワーデータ
     */
    getTowerData(type) {
        const data = {
            basic: { cost: 50, range: 100 },
            sniper: { cost: 100, range: 200 },
            aoe: { cost: 150, range: 80 },
            slow: { cost: 80, range: 90 }
        };
        return data[type] || data.basic;
    }
    
    /**
     * 弾丸の追加
     * @param {Projectile} projectile - 弾丸
     */
    addProjectile(projectile) {
        this.projectiles.push(projectile);
    }
    
    /**
     * 爆発エフェクトの追加
     * @param {number} x - X座標
     * @param {number} y - Y座標
     * @param {number} radius - 範囲
     */
    addExplosionEffect(x, y, radius) {
        this.explosionEffects.push({
            x: x,
            y: y,
            radius: radius,
            time: 0,
            duration: 0.3 // 0.3秒間表示
        });
    }
    
    /**
     * エフェクトの描画
     */
    drawEffects() {
        for (const effect of this.explosionEffects) {
            const progress = effect.time / effect.duration;
            const alpha = 1 - progress;
            const currentRadius = effect.radius * (0.5 + progress * 0.5);
            
            // 爆発の輪
            this.ctx.strokeStyle = `rgba(255, 100, 50, ${alpha})`;
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.arc(effect.x, effect.y, currentRadius, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // 内側の光
            this.ctx.fillStyle = `rgba(255, 150, 50, ${alpha * 0.3})`;
            this.ctx.beginPath();
            this.ctx.arc(effect.x, effect.y, currentRadius * 0.7, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    /**
     * UIの更新
     */
    updateUI() {
        if (this.ui) {
            this.ui.update();
        }
    }
    
    /**
     * ゲームの一時停止
     */
    pause() {
        if (this.state === GameState.PLAYING) {
            this.state = GameState.PAUSED;
            console.log('Game paused');
        }
    }
    
    /**
     * ゲームの再開
     */
    resume() {
        if (this.state === GameState.PAUSED) {
            this.state = GameState.PLAYING;
            this.lastTime = performance.now();
            console.log('Game resumed');
        }
    }
    
    /**
     * ゲームオーバー
     */
    gameOver() {
        this.state = GameState.GAME_OVER;
        this.ui.showGameOver();
        console.log('Game Over');
    }
    
    /**
     * 勝利
     */
    victory() {
        this.state = GameState.VICTORY;
        this.ui.showVictory();
        console.log('Victory!');
    }
    
    /**
     * ゲームのリスタート
     */
    restart() {
        console.log('Restarting game...');
        this.init();
        this.start();
    }
}

console.log('game.js loaded');

