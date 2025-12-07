// Основной файл игры, импортирующий модули
import { Game } from './modules/game.js';
import { UI } from './modules/ui.js';

// Инициализация игры после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    const ui = new UI(game);
    
    // Инициализация игры
    game.init();
    ui.init();
    
    console.log('Adventure Island запущена!');
});