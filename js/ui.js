/**
 * ui.js - UI管理クラス
 * ユーザーインターフェースの制御とイベント処理
 */

class UI {
    /**
     * コンストラクタ
     * @param {Game} game - ゲームインスタンス
     */
    constructor(game) {
        this.game = game;
        
        // UI要素の取得
        this.hpDisplay = document.getElementById('hp-display');
        this.goldDisplay = document.getElementById('gold-display');
        this.waveDisplay = document.getElementById('wave-display');
        
        this.startWaveBtn = document.getElementById('start-wave-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        
        this.towerButtons = document.querySelectorAll('.tower-btn');
        
        this.towerInfoPanel = document.getElementById('tower-info-panel');
        this.upgradeBtn = document.getElementById('upgrade-btn');
        this.sellBtn = document.getElementById('sell-btn');
        this.closePanelBtn = document.getElementById('close-panel-btn');
        
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.victoryScreen = document.getElementById('victory-screen');
        this.retryBtn = document.getElementById('retry-btn');
        this.menuBtn = document.getElementById('menu-btn');
        this.victoryRetryBtn = document.getElementById('victory-retry-btn');
        this.victoryMenuBtn = document.getElementById('victory-menu-btn');
        
        // アニメーション用
        this.lastGold = 0;
        this.lastHp = 0;
        this.goldChangeAnim = 0;
        this.hpChangeAnim = 0;
        
        console.log('UI instance created');
    }
    
    /**
     * UIの初期化
     */
    init() {
        // イベントリスナーの設定
        this.setupEventListeners();
        
        // 初期状態の更新
        this.update();
        
        console.log('UI initialized');
    }
    
    /**
     * イベントリスナーの設定
     */
    setupEventListeners() {
        // タワー選択ボタン
        this.towerButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const towerType = btn.dataset.towerType;
                // 既に選択中の同じタワーをクリックした場合は選択解除
                if (this.game.selectedTowerType === towerType) {
                    this.deselectTowerType();
                } else {
                    this.selectTowerType(towerType);
                }
            });
        });
        
        // ウェーブ開始ボタン
        this.startWaveBtn.addEventListener('click', () => {
            this.game.startWave();
            this.update();
        });
        
        // 一時停止ボタン
        this.pauseBtn.addEventListener('click', () => {
            if (this.game.state === GameState.PAUSED) {
                this.game.resume();
                this.pauseBtn.textContent = '一時停止';
            } else if (this.game.state === GameState.PLAYING) {
                this.game.pause();
                this.pauseBtn.textContent = '再開';
            }
        });
        
        // Canvas イベント
        this.game.canvas.addEventListener('mousemove', (e) => {
            this.onMouseMove(e);
        });
        
        this.game.canvas.addEventListener('click', (e) => {
            this.onMouseClick(e);
        });
        
        // 右クリックでタワー選択をキャンセル
        this.game.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault(); // コンテキストメニューを表示しない
            if (this.game.selectedTowerType) {
                this.deselectTowerType();
            }
        });
        
        // ESCキーでタワー選択をキャンセル
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' || e.key === 'Esc') {
                if (this.game.selectedTowerType) {
                    this.deselectTowerType();
                } else if (this.game.selectedTower) {
                    // タワー情報パネルも閉じる
                    this.game.selectedTower = null;
                    this.hideTowerInfo();
                }
            }
        });
        
        // タワー情報パネルのボタン
        this.upgradeBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // イベントバブリング防止
            if (this.game.selectedTower) {
                if (this.game.upgradeTower(this.game.selectedTower)) {
                    this.updateTowerInfo(this.game.selectedTower);
                }
            }
        });
        
        this.sellBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // イベントバブリング防止
            if (this.game.selectedTower) {
                this.game.sellTower(this.game.selectedTower);
                this.game.selectedTower = null;
                this.hideTowerInfo();
            }
        });
        
        this.closePanelBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // イベントバブリング防止
            this.game.selectedTower = null;
            this.hideTowerInfo();
        });
        
        // リトライボタン
        this.retryBtn.addEventListener('click', () => {
            this.hideGameOver();
            this.game.restart();
        });
        
        this.menuBtn.addEventListener('click', () => {
            this.hideGameOver();
            this.game.restart();
        });
        
        this.victoryRetryBtn.addEventListener('click', () => {
            this.hideVictory();
            this.game.restart();
        });
        
        this.victoryMenuBtn.addEventListener('click', () => {
            this.hideVictory();
            this.game.restart();
        });
    }
    
    /**
     * マウス移動イベント
     * @param {MouseEvent} e - マウスイベント
     */
    onMouseMove(e) {
        const rect = this.game.canvas.getBoundingClientRect();
        this.game.mouseX = e.clientX - rect.left;
        this.game.mouseY = e.clientY - rect.top;
    }
    
    /**
     * マウスクリックイベント
     * @param {MouseEvent} e - マウスイベント
     */
    onMouseClick(e) {
        const rect = this.game.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const { gridX, gridY } = worldToGrid(mouseX, mouseY);
        
        // タワー選択中の場合は配置を試みる
        if (this.game.selectedTowerType) {
            if (this.game.placeTower(this.game.selectedTowerType, gridX, gridY)) {
                // 配置成功
                this.deselectTowerType();
            }
        } else {
            // 既存タワーの選択を試みる
            const tower = this.game.getTowerAt(gridX, gridY);
            if (tower) {
                this.game.selectedTower = tower;
                this.showTowerInfo(tower);
            } else {
                this.game.selectedTower = null;
                this.hideTowerInfo();
            }
        }
    }
    
    /**
     * タワータイプの選択
     * @param {string} type - タワータイプ
     */
    selectTowerType(type) {
        // コストチェック
        const towerData = this.game.getTowerData(type);
        if (this.game.gold < towerData.cost) {
            return;
        }
        
        this.game.selectedTowerType = type;
        this.game.selectedTower = null;
        this.hideTowerInfo();
        
        // ボタンのハイライト
        this.towerButtons.forEach(btn => {
            if (btn.dataset.towerType === type) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
    }
    
    /**
     * タワータイプの選択解除
     */
    deselectTowerType() {
        this.game.selectedTowerType = null;
        
        this.towerButtons.forEach(btn => {
            btn.classList.remove('selected');
        });
    }
    
    /**
     * タワー情報パネルの表示
     * @param {Tower} tower - タワー
     */
    showTowerInfo(tower) {
        this.towerInfoPanel.classList.remove('hidden');
        this.updateTowerInfo(tower);
    }
    
    /**
     * タワー情報パネルの非表示
     */
    hideTowerInfo() {
        this.towerInfoPanel.classList.add('hidden');
    }
    
    /**
     * タワー情報の更新
     * @param {Tower} tower - タワー
     */
    updateTowerInfo(tower) {
        document.getElementById('tower-level').textContent = tower.level;
        document.getElementById('tower-damage').textContent = tower.damage;
        document.getElementById('tower-range').textContent = tower.range;
        document.getElementById('tower-speed').textContent = tower.attackSpeed.toFixed(1);
        
        // アップグレードボタン
        if (tower.level >= 3) {
            this.upgradeBtn.disabled = true;
            this.upgradeBtn.textContent = '最大レベル';
        } else {
            const cost = tower.getUpgradeCost();
            this.upgradeBtn.disabled = this.game.gold < cost;
            // ボタンのテキストを正しく更新
            const upgradeCostSpan = document.getElementById('upgrade-cost');
            if (upgradeCostSpan) {
                upgradeCostSpan.textContent = cost;
            }
            // ボタン全体のテキストも更新（念のため）
            this.upgradeBtn.innerHTML = `アップグレード (<span id="upgrade-cost">${cost}</span>G)`;
        }
        
        // 売却ボタン
        const sellValue = tower.getSellValue();
        document.getElementById('sell-value').textContent = sellValue;
    }
    
    /**
     * UI状態の更新
     */
    update() {
        // ゴールド変化アニメーション
        if (this.game.gold !== this.lastGold) {
            const diff = this.game.gold - this.lastGold;
            this.goldChangeAnim = 0.5; // 0.5秒間アニメーション
            
            // 変化量を表示（オプション）
            if (diff > 0) {
                this.goldDisplay.style.color = '#48bb78'; // 緑（増加）
            } else {
                this.goldDisplay.style.color = '#f56565'; // 赤（減少）
            }
            
            this.lastGold = this.game.gold;
            
            // 0.5秒後に元の色に戻す
            setTimeout(() => {
                this.goldDisplay.style.color = '#f6e05e';
            }, 500);
        }
        
        // HP変化アニメーション
        if (this.game.hp !== this.lastHp) {
            this.hpChangeAnim = 0.5;
            this.hpDisplay.style.color = '#ffffff';
            
            this.lastHp = this.game.hp;
            
            // 点滅効果
            setTimeout(() => {
                this.hpDisplay.style.color = '#f56565';
            }, 500);
        }
        
        // リソース表示
        this.hpDisplay.textContent = this.game.hp;
        this.goldDisplay.textContent = this.game.gold;
        this.waveDisplay.textContent = `${this.game.currentWave}/${this.game.totalWaves}`;
        
        // ウェーブ開始ボタン
        if (this.game.waveInProgress) {
            this.startWaveBtn.disabled = true;
            this.startWaveBtn.textContent = 'ウェーブ進行中...';
        } else if (this.game.currentWave >= this.game.totalWaves) {
            this.startWaveBtn.disabled = true;
            this.startWaveBtn.textContent = '全ウェーブ完了';
        } else {
            this.startWaveBtn.disabled = false;
            this.startWaveBtn.textContent = `ウェーブ ${this.game.currentWave + 1} 開始`;
        }
        
        // タワーボタンの有効/無効
        this.towerButtons.forEach(btn => {
            const towerType = btn.dataset.towerType;
            const towerData = this.game.getTowerData(towerType);
            btn.disabled = this.game.gold < towerData.cost;
        });
        
        // 選択中タワーの情報更新
        if (this.game.selectedTower) {
            this.updateTowerInfo(this.game.selectedTower);
        }
    }
    
    /**
     * ゲームオーバー画面の表示
     */
    showGameOver() {
        document.getElementById('final-wave').textContent = this.game.currentWave;
        document.getElementById('total-kills').textContent = this.game.totalKills;
        document.getElementById('total-gold').textContent = this.game.totalGoldEarned;
        
        this.gameOverScreen.classList.remove('hidden');
    }
    
    /**
     * ゲームオーバー画面の非表示
     */
    hideGameOver() {
        this.gameOverScreen.classList.add('hidden');
    }
    
    /**
     * 勝利画面の表示
     */
    showVictory() {
        document.getElementById('final-hp').textContent = this.game.hp;
        document.getElementById('victory-kills').textContent = this.game.totalKills;
        document.getElementById('victory-gold').textContent = this.game.totalGoldEarned;
        
        this.victoryScreen.classList.remove('hidden');
    }
    
    /**
     * 勝利画面の非表示
     */
    hideVictory() {
        this.victoryScreen.classList.add('hidden');
    }
}

console.log('ui.js loaded');

