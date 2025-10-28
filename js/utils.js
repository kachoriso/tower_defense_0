/**
 * utils.js - ユーティリティ関数
 * 汎用的な計算や判定を行う関数を提供
 */

/**
 * 2点間の距離を計算
 * @param {number} x1 - 点1のx座標
 * @param {number} y1 - 点1のy座標
 * @param {number} x2 - 点2のx座標
 * @param {number} y2 - 点2のy座標
 * @returns {number} 2点間の距離
 */
function distance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 2点間の角度を計算（ラジアン）
 * @param {number} x1 - 開始点のx座標
 * @param {number} y1 - 開始点のy座標
 * @param {number} x2 - 終了点のx座標
 * @param {number} y2 - 終了点のy座標
 * @returns {number} 角度（ラジアン）
 */
function angleBetween(x1, y1, x2, y2) {
    return Math.atan2(y2 - y1, x2 - x1);
}

/**
 * 線形補間
 * @param {number} start - 開始値
 * @param {number} end - 終了値
 * @param {number} t - 補間パラメータ（0.0～1.0）
 * @returns {number} 補間された値
 */
function lerp(start, end, t) {
    return start + (end - start) * t;
}

/**
 * 円同士の衝突判定
 * @param {number} x1 - 円1の中心x座標
 * @param {number} y1 - 円1の中心y座標
 * @param {number} r1 - 円1の半径
 * @param {number} x2 - 円2の中心x座標
 * @param {number} y2 - 円2の中心y座標
 * @param {number} r2 - 円2の半径
 * @returns {boolean} 衝突している場合true
 */
function circleCollision(x1, y1, r1, x2, y2, r2) {
    const dist = distance(x1, y1, x2, y2);
    return dist < (r1 + r2);
}

/**
 * 点が円内にあるか判定
 * @param {number} px - 点のx座標
 * @param {number} py - 点のy座標
 * @param {number} cx - 円の中心x座標
 * @param {number} cy - 円の中心y座標
 * @param {number} r - 円の半径
 * @returns {boolean} 円内にある場合true
 */
function pointInCircle(px, py, cx, cy, r) {
    const dist = distance(px, py, cx, cy);
    return dist <= r;
}

/**
 * ワールド座標をグリッド座標に変換
 * @param {number} x - ワールドx座標
 * @param {number} y - ワールドy座標
 * @param {number} tileSize - タイルサイズ（デフォルト: 40）
 * @returns {object} グリッド座標 {gridX, gridY}
 */
function worldToGrid(x, y, tileSize = 40) {
    return {
        gridX: Math.floor(x / tileSize),
        gridY: Math.floor(y / tileSize)
    };
}

/**
 * グリッド座標をワールド座標に変換（グリッドの中心）
 * @param {number} gridX - グリッドx座標
 * @param {number} gridY - グリッドy座標
 * @param {number} tileSize - タイルサイズ（デフォルト: 40）
 * @returns {object} ワールド座標 {x, y}
 */
function gridToWorld(gridX, gridY, tileSize = 40) {
    return {
        x: gridX * tileSize + tileSize / 2,
        y: gridY * tileSize + tileSize / 2
    };
}

/**
 * 有効なグリッド座標かチェック
 * @param {number} gridX - グリッドx座標
 * @param {number} gridY - グリッドy座標
 * @param {number} gridWidth - グリッドの幅
 * @param {number} gridHeight - グリッドの高さ
 * @returns {boolean} 有効な座標の場合true
 */
function isValidGridPosition(gridX, gridY, gridWidth, gridHeight) {
    return gridX >= 0 && gridX < gridWidth && gridY >= 0 && gridY < gridHeight;
}

/**
 * 値を指定範囲内にクランプ
 * @param {number} value - 値
 * @param {number} min - 最小値
 * @param {number} max - 最大値
 * @returns {number} クランプされた値
 */
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

/**
 * ランダムな整数を生成
 * @param {number} min - 最小値（含む）
 * @param {number} max - 最大値（含む）
 * @returns {number} ランダムな整数
 */
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * ランダムな要素を配列から取得
 * @param {Array} array - 配列
 * @returns {*} ランダムな要素
 */
function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

/**
 * 度をラジアンに変換
 * @param {number} degrees - 度
 * @returns {number} ラジアン
 */
function toRadians(degrees) {
    return degrees * Math.PI / 180;
}

/**
 * ラジアンを度に変換
 * @param {number} radians - ラジアン
 * @returns {number} 度
 */
function toDegrees(radians) {
    return radians * 180 / Math.PI;
}

console.log('utils.js loaded');

