// Класс пользовательского интерфейса
export class UI {
    constructor(game) {
        this.game = game;
        this.gameGrid = document.getElementById('game-grid');
        this.gameLog = document.getElementById('game-log');
        this.helpModal = document.getElementById('help-modal');
        this.gameOverModal = document.getElementById('game-over-modal');
        
        // Элементы статистики
        this.healthBar = document.getElementById('health-bar');
        this.healthValue = document.getElementById('health-value');
        this.energyBar = document.getElementById('energy-bar');
        this.energyValue = document.getElementById('energy-value');
        this.treasureValue = document.getElementById('treasure-value');
        this.stepsValue = document.getElementById('steps-value');
        this.levelValue = document.getElementById('level-value');
        
        // Кнопки
        this.btnUp = document.getElementById('btn-up');
        this.btnDown = document.getElementById('btn-down');
        this.btnLeft = document.getElementById('btn-left');
        this.btnRight = document.getElementById('btn-right');
        this.btnRest = document.getElementById('btn-rest');
        this.btnNewGame = document.getElementById('btn-new-game');
        this.btnHelp = document.getElementById('btn-help');
        this.btnPlayAgain = document.getElementById('btn-play-again');
        
        // Закрытие модальных окон
        this.closeHelp = document.getElementById('close-help');
        this.closeGameOver = document.getElementById('close-game-over');
        
        // Привязка контекста для обработчиков событий
        this.handleButtonClick = this.handleButtonClick.bind(this);
        this.showHelpModal = this.showHelpModal.bind(this);
        this.hideHelpModal = this.hideHelpModal.bind(this);
        this.showGameOverModal = this.showGameOverModal.bind(this);
        this.hideGameOverModal = this.hideGameOverModal.bind(this);
        this.startNewGame = this.startNewGame.bind(this);
    }
    
    // Инициализация UI
    init() {
        this.renderWorld();
        this.updateStats();
        this.setupEventListeners();
    }
    
    // Настройка обработчиков событий
    setupEventListeners() {
        // Кнопки управления
        this.btnUp.addEventListener('click', () => this.handleButtonClick('up'));
        this.btnDown.addEventListener('click', () => this.handleButtonClick('down'));
        this.btnLeft.addEventListener('click', () => this.handleButtonClick('left'));
        this.btnRight.addEventListener('click', () => this.handleButtonClick('right'));
        
        // Действия
        this.btnRest.addEventListener('click', () => this.handleButtonClick('rest'));
        this.btnNewGame.addEventListener('click', () => this.startNewGame());
        this.btnHelp.addEventListener('click', this.showHelpModal);
        this.btnPlayAgain.addEventListener('click', () => this.startNewGame());
        
        // Модальные окна
        this.closeHelp.addEventListener('click', this.hideHelpModal);
        this.closeGameOver.addEventListener('click', this.hideGameOverModal);
        
        // Закрытие модальных окон при клике вне их
        window.addEventListener('click', (event) => {
            if (event.target === this.helpModal) {
                this.hideHelpModal();
            }
            if (event.target === this.gameOverModal) {
                this.hideGameOverModal();
            }
        });
    }
    
    // Обработка нажатий кнопок
    handleButtonClick(action) {
        const gameState = this.game.getGameState();
        
        if (!gameState.isGameActive) return;
        
        switch(action) {
            case 'up':
                this.game.movePlayer(0, -1);
                break;
            case 'down':
                this.game.movePlayer(0, 1);
                break;
            case 'left':
                this.game.movePlayer(-1, 0);
                break;
            case 'right':
                this.game.movePlayer(1, 0);
                break;
            case 'rest':
                this.game.rest();
                break;
        }
        
        this.updateUI();
    }
    
    // Обновление всего UI
    updateUI() {
        this.renderWorld();
        this.updateStats();
        this.updateLog();
        
        // Проверка состояния игры
        const gameState = this.game.getGameState();
        if (!gameState.isGameActive) {
            const gameResult = this.game.endGame(false);
            this.showGameOverModal(gameResult);
        }
    }
    
    // Отрисовка игрового мира
    renderWorld() {
        const gameState = this.game.getGameState();
        const gridData = gameState.world.getGridData();
        
        // Очистка сетки
        this.gameGrid.innerHTML = '';
        
        // Создание клеток сетки
        for (let y = 0; y < gridData.length; y++) {
            for (let x = 0; x < gridData[y].length; x++) {
                const cell = document.createElement('div');
                cell.className = `cell ${gridData[y][x]}`;
                cell.dataset.x = x;
                cell.dataset.y = y;
                
                // Добавление символа в клетку
                let cellSymbol = '.';
                switch(gridData[y][x]) {
                    case 'player': cellSymbol = 'P'; break;
                    case 'treasure': cellSymbol = 'T'; break;
                    case 'trap': cellSymbol = 'X'; break;
                    case 'energy': cellSymbol = 'E'; break;
                    case 'portal': cellSymbol = 'O'; break;
                }
                
                cell.textContent = cellSymbol;
                this.gameGrid.appendChild(cell);
            }
        }
    }
    
    // Обновление статистики
    updateStats() {
        const gameState = this.game.getGameState();
        const player = gameState.player;
        
        // Обновление значений
        this.healthValue.textContent = player.health;
        this.energyValue.textContent = player.energy;
        this.treasureValue.textContent = player.treasure;
        this.stepsValue.textContent = player.steps;
        this.levelValue.textContent = gameState.currentLevel;
        
        // Обновление полосок прогресса
        this.healthBar.style.width = `${player.health}%`;
        this.energyBar.style.width = `${player.energy}%`;
        
        // Изменение цвета полоски здоровья в зависимости от значения
        if (player.health < 30) {
            this.healthBar.style.background = 'linear-gradient(90deg, #ff416c, #ff4b2b)';
        } else if (player.health < 60) {
            this.healthBar.style.background = 'linear-gradient(90deg, #ffb347, #ffcc33)';
        }
    }
    
    // Обновление журнала событий
    updateLog() {
        const gameState = this.game.getGameState();
        const logEntries = gameState.logEntries;
        
        // Очистка журнала
        this.gameLog.innerHTML = '';
        
        // Добавление записей
        logEntries.forEach(entry => {
            const logEntry = document.createElement('div');
            logEntry.className = `log-entry ${entry.type}`;
            logEntry.textContent = `[${entry.timestamp}] ${entry.message}`;
            this.gameLog.appendChild(logEntry);
        });
        
        // Прокрутка вниз
        this.gameLog.scrollTop = this.gameLog.scrollHeight;
    }
    
    // Показать модальное окно помощи
    showHelpModal() {
        this.helpModal.style.display = 'flex';
    }
    
    // Скрыть модальное окно помощи
    hideHelpModal() {
        this.helpModal.style.display = 'none';
    }
    
    // Показать модальное окно окончания игры
    showGameOverModal(gameResult) {
        const gameOverTitle = document.getElementById('game-over-title');
        const finalTreasure = document.getElementById('final-treasure');
        const finalLevel = document.getElementById('final-level');
        const finalHealth = document.getElementById('final-health');
        const finalScore = document.getElementById('final-score');
        
        // Установка заголовка
        if (gameResult.isWin) {
            gameOverTitle.innerHTML = '<i class="fas fa-trophy"></i> Победа!';
        } else {
            gameOverTitle.innerHTML = '<i class="fas fa-skull"></i> Игра окончена';
        }
        
        // Установка значений
        finalTreasure.textContent = gameResult.treasure;
        finalLevel.textContent = gameResult.level - 1;
        finalHealth.textContent = gameResult.health;
        finalScore.textContent = gameResult.score;
        
        // Показ модального окна
        this.gameOverModal.style.display = 'flex';
    }
    
    // Скрыть модальное окно окончания игры
    hideGameOverModal() {
        this.gameOverModal.style.display = 'none';
    }
    
    // Начать новую игру
    startNewGame() {
        this.hideGameOverModal();
        this.hideHelpModal();
        this.game.newGame();
        this.updateUI();
    }
}