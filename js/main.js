/**
 * main.js - エントリーポイント
 * ゲームの初期化と開始を行う
 */

// DOMContentLoadedイベントでゲームを初期化
document.addEventListener('DOMContentLoaded', () => {
    console.log('Tower Defense Zero - ゲームを初期化中...');
    
    // Canvasエレメントの取得
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
        console.error('Canvas要素が見つかりません');
        return;
    }

    // Canvas コンテキストの取得
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Canvas 2Dコンテキストの取得に失敗しました');
        return;
    }

    console.log('Canvas初期化完了:', canvas.width, 'x', canvas.height);

    // ゲームインスタンスの作成
    const game = new Game(canvas, ctx);
    game.init();
    game.start();

    console.log('ゲーム初期化完了');
    
    // グローバルスコープに追加（デバッグ用）
    window.game = game;
});

