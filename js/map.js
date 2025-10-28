/**
 * map.js - マップとパス管理
 * ゲームマップとパスの生成・描画を行う
 */

class Map {
    /**
     * コンストラクタ
     * @param {number} width - マップの幅
     * @param {number} height - マップの高さ
     */
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.tileSize = 40;
        this.gridWidth = Math.floor(width / this.tileSize);
        this.gridHeight = Math.floor(height / this.tileSize);
        
        // パスのデータ（グリッド座標）
        this.pathGrid = [];
        
        // パスのワールド座標（敵が辿る座標）
        this.path = [];
        
        // グリッドデータ（0: 配置可能, 1: パス, 2: 配置不可）
        this.grid = [];
        
        this.generatePath();
        
        console.log('Map created:', this.gridWidth, 'x', this.gridHeight);
    }
    
    /**
     * パスの生成
     */
    generatePath() {
        // グリッドの初期化
        for (let y = 0; y < this.gridHeight; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.gridWidth; x++) {
                this.grid[y][x] = 0; // 全て配置可能
            }
        }
        
        // シンプルなS字パスを作成
        this.pathGrid = [
            { x: 0, y: 7 },    // スタート（左中央）
            { x: 5, y: 7 },
            { x: 5, y: 3 },
            { x: 10, y: 3 },
            { x: 10, y: 10 },
            { x: 15, y: 10 },
            { x: 15, y: 5 },
            { x: 20, y: 5 },   // ゴール（右側）
        ];
        
        // パスグリッドをワールド座標に変換
        this.path = [];
        for (const point of this.pathGrid) {
            const worldPos = gridToWorld(point.x, point.y, this.tileSize);
            this.path.push(worldPos);
        }
        
        // パス上のグリッドをマーク
        for (let i = 0; i < this.pathGrid.length - 1; i++) {
            const start = this.pathGrid[i];
            const end = this.pathGrid[i + 1];
            
            if (start.x === end.x) {
                // 縦方向
                const minY = Math.min(start.y, end.y);
                const maxY = Math.max(start.y, end.y);
                for (let y = minY; y <= maxY; y++) {
                    this.grid[y][start.x] = 1;
                }
            } else {
                // 横方向
                const minX = Math.min(start.x, end.x);
                const maxX = Math.max(start.x, end.x);
                for (let x = minX; x <= maxX; x++) {
                    this.grid[start.y][x] = 1;
                }
            }
        }
        
        console.log('Path generated with', this.path.length, 'waypoints');
    }
    
    /**
     * パスタイルか判定
     * @param {number} gridX - グリッドX座標
     * @param {number} gridY - グリッドY座標
     * @returns {boolean} パスタイルならtrue
     */
    isPathTile(gridX, gridY) {
        if (!isValidGridPosition(gridX, gridY, this.gridWidth, this.gridHeight)) {
            return false;
        }
        return this.grid[gridY][gridX] === 1;
    }
    
    /**
     * タワー配置可能か判定
     * @param {number} gridX - グリッドX座標
     * @param {number} gridY - グリッドY座標
     * @returns {boolean} 配置可能ならtrue
     */
    canPlaceTower(gridX, gridY) {
        if (!isValidGridPosition(gridX, gridY, this.gridWidth, this.gridHeight)) {
            return false;
        }
        return this.grid[gridY][gridX] === 0;
    }
    
    /**
     * パス上の座標を取得
     * @param {number} index - インデックス
     * @returns {object|null} 座標オブジェクトまたはnull
     */
    getPathAtIndex(index) {
        if (index >= 0 && index < this.path.length) {
            return this.path[index];
        }
        return null;
    }
    
    /**
     * マップの描画
     * @param {CanvasRenderingContext2D} ctx - Canvas 2Dコンテキスト
     */
    draw(ctx) {
        // グリッドの描画
        for (let y = 0; y < this.gridHeight; y++) {
            for (let x = 0; x < this.gridWidth; x++) {
                const worldPos = gridToWorld(x, y, this.tileSize);
                
                if (this.grid[y][x] === 1) {
                    // パスタイル
                    ctx.fillStyle = '#4a4a4a';
                } else {
                    // 配置可能タイル
                    ctx.fillStyle = '#2d2d2d';
                }
                
                ctx.fillRect(
                    x * this.tileSize,
                    y * this.tileSize,
                    this.tileSize - 1,
                    this.tileSize - 1
                );
            }
        }
        
        // パスの描画（線で繋ぐ）
        if (this.path.length > 1) {
            ctx.strokeStyle = '#5a5a5a';
            ctx.lineWidth = 30;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            ctx.beginPath();
            ctx.moveTo(this.path[0].x, this.path[0].y);
            for (let i = 1; i < this.path.length; i++) {
                ctx.lineTo(this.path[i].x, this.path[i].y);
            }
            ctx.stroke();
        }
        
        // スタート地点のマーカー
        if (this.path.length > 0) {
            const start = this.path[0];
            ctx.fillStyle = '#48bb78';
            ctx.beginPath();
            ctx.arc(start.x, start.y, 15, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('S', start.x, start.y);
        }
        
        // ゴール地点のマーカー
        if (this.path.length > 1) {
            const end = this.path[this.path.length - 1];
            ctx.fillStyle = '#f56565';
            ctx.beginPath();
            ctx.arc(end.x, end.y, 15, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('G', end.x, end.y);
        }
    }
}

console.log('map.js loaded');

