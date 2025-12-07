import { Player } from './player.js';
import { World } from './world.js';

// Основной класс игры
export class Game {
    constructor() {
        this.player = null;
        this.world = null;
        this.isGameActive = false;
        this.currentLevel = 1;
        this.maxLevels = 5;
        this.logEntries = [];
        
        // Обработчики событий для клавиатуры
        this.handleKeyDown = this.handleKeyDown.bind(this);
    }
    
    // Инициализация игры
    init() {
        this.player = new Player();
        this.world = new World(10, 10, this.currentLevel);
        this.isGameActive = true;
        
        // Генерация мира
        this.world.generateWorld(this.player);
        
        // Добавление начального сообщения в журнал
        this.addLogEntry('Добро пожаловать на Adventure Island!', 'info');
        this.addLogEntry('Используйте стрелки для перемещения. Собирайте сокровища и избегайте ловушек!', 'info');
        
        // Добавление обработчика событий клавиатуры
        document.addEventListener('keydown', this.handleKeyDown);
    }
    
    // Обработка нажатий клавиш
    handleKeyDown(event) {
        if (!this.isGameActive) return;
        
        switch(event.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.movePlayer(0, -1);
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.movePlayer(0, 1);
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.movePlayer(-1, 0);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.movePlayer(1, 0);
                break;
            case ' ':
                // Пробел для отдыха
                this.rest();
                event.preventDefault();
                break;
        }
    }
    
    // Движение игрока
    movePlayer(dx, dy) {
        if (!this.isGameActive) return false;
        
        // Проверка наличия энергии
        if (this.player.energy <= 0) {
            this.addLogEntry('У вас нет энергии для движения! Отдохните.', 'warning');
            return false;
        }
        
        const newX = this.player.x + dx;
        const newY = this.player.y + dy;
        
        // Проверка границ мира
        if (!this.world.isWithinBounds(newX, newY)) {
            this.addLogEntry('Вы не можете выйти за границы острова!', 'warning');
            return false;
        }
        
        // Перемещение игрока
        this.player.x = newX;
        this.player.y = newY;
        this.player.steps++;
        this.player.energy -= 5;
        
        // Проверка содержимого клетки
        const cellType = this.world.getCell(newX, newY);
        this.handleCellInteraction(cellType);
        
        // Обновление позиции игрока в мире
        this.world.updatePlayerPosition(this.player);
        
        // Проверка состояния игры
        this.checkGameStatus();
        
        return true;
    }
    
    // Обработка взаимодействия с клеткой
    handleCellInteraction(cellType) {
        switch(cellType) {
            case 'treasure':
                this.player.treasure += 10;
                this.addLogEntry(`Вы нашли сокровище! +10 к сокровищам (Всего: ${this.player.treasure})`, 'success');
                this.world.removeObject(this.player.x, this.player.y);
                break;
                
            case 'trap':
                this.player.health -= 20;
                this.addLogEntry('Ой! Вы наступили на ловушку! -20 здоровья', 'danger');
                this.world.removeObject(this.player.x, this.player.y);
                break;
                
            case 'energy':
                this.player.energy = Math.min(100, this.player.energy + 30);
                this.addLogEntry(`Вы нашли источник энергии! +30 энергии (Всего: ${this.player.energy})`, 'success');
                this.world.removeObject(this.player.x, this.player.y);
                break;
                
            case 'portal':
                this.nextLevel();
                break;
                
            default:
                // Пустая клетка
                this.addLogEntry(`Вы переместились на [${this.player.x}, ${this.player.y}]`, 'info');
                break;
        }
    }
    
    // Отдых игрока (восстановление энергии)
    rest() {
        if (!this.isGameActive) return;
        
        const energyGain = 30;
        this.player.energy = Math.min(100, this.player.energy + energyGain);
        this.player.steps++;
        
        this.addLogEntry(`Вы отдохнули и восстановили ${energyGain} энергии (Всего: ${this.player.energy})`, 'success');
    }
    
    // Переход на следующий уровень
    nextLevel() {
        this.currentLevel++;
        
        if (this.currentLevel > this.maxLevels) {
            this.addLogEntry('Поздравляем! Вы прошли все уровни Adventure Island!', 'success');
            this.endGame(true);
            return;
        }
        
        this.addLogEntry(`Вы прошли через портал! Добро пожаловать на уровень ${this.currentLevel}`, 'success');
        
        // Сохранение здоровья и сокровищ игрока
        const savedHealth = this.player.health;
        const savedTreasure = this.player.treasure;
        
        // Создание нового мира
        this.world = new World(10, 10, this.currentLevel);
        this.world.generateWorld(this.player);
        
        // Восстановление здоровья и сокровищ
        this.player.health = savedHealth;
        this.player.treasure = savedTreasure;
        this.player.energy = 100;
        
        // Обновление позиции игрока
        this.world.updatePlayerPosition(this.player);
    }
    
    // Проверка состояния игры
    checkGameStatus() {
        // Проверка здоровья
        if (this.player.health <= 0) {
            this.addLogEntry('Ваше здоровье закончилось! Игра окончена.', 'danger');
            this.endGame(false);
            return;
        }
        
        // Проверка энергии
        if (this.player.energy <= 0) {
            this.addLogEntry('Ваша энергия на нуле! Вам нужен отдых.', 'warning');
        }
    }
    
    // Завершение игры
    endGame(isWin) {
        this.isGameActive = false;
        
        // Удаление обработчика клавиатуры
        document.removeEventListener('keydown', this.handleKeyDown);
        
        // Возвращаем состояние игры для UI
        return {
            isWin,
            level: this.currentLevel,
            treasure: this.player.treasure,
            health: this.player.health,
            steps: this.player.steps,
            score: this.calculateScore(isWin)
        };
    }
    
    // Расчет финального счета
    calculateScore(isWin) {
        let score = this.player.treasure * 10;
        score += (this.currentLevel - 1) * 500;
        score += this.player.health * 2;
        score += isWin ? 1000 : 0;
        
        return score;
    }
    
    // Добавление записи в журнал
    addLogEntry(message, type = 'info') {
        this.logEntries.push({
            message,
            type,
            timestamp: new Date().toLocaleTimeString()
        });
        
        // Ограничение журнала последними 20 записями
        if (this.logEntries.length > 20) {
            this.logEntries.shift();
        }
    }
    
    // Получение состояния игры для UI
    getGameState() {
        return {
            player: this.player,
            world: this.world,
            isGameActive: this.isGameActive,
            currentLevel: this.currentLevel,
            logEntries: this.logEntries
        };
    }
    
    // Начало новой игры
    newGame() {
        this.currentLevel = 1;
        this.logEntries = [];
        this.init();
    }
}