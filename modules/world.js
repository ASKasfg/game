// Класс игрового мира
export class World {
    constructor(width, height, level) {
        this.width = width;
        this.height = height;
        this.level = level;
        this.grid = [];
        this.objects = []; // Массив объектов на карте
    }
    
    // Генерация мира
    generateWorld(player) {
        // Инициализация пустой сетки
        this.grid = [];
        this.objects = [];
        
        for (let y = 0; y < this.height; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                this.grid[y][x] = 'empty';
            }
        }
        
        // Установка начальной позиции игрока
        player.resetPosition();
        this.grid[player.y][player.x] = 'player';
        
        // Размещение объектов в зависимости от уровня
        this.placeObjects(player);
    }
    
    // Размещение объектов на карте
    placeObjects(player) {
        const objectCounts = {
            treasure: 5 + this.level * 2,
            trap: 3 + this.level,
            energy: 3,
            portal: 1
        };
        
        // Размещение сокровищ
        this.placeRandomObjects('treasure', objectCounts.treasure, player);
        
        // Размещение ловушек
        this.placeRandomObjects('trap', objectCounts.trap, player);
        
        // Размещение источников энергии
        this.placeRandomObjects('energy', objectCounts.energy, player);
        
        // Размещение портала (в противоположном углу от игрока)
        this.placePortal(player);
    }
    
    // Размещение случайных объектов
    placeRandomObjects(type, count, player) {
        let placed = 0;
        
        while (placed < count) {
            const x = Math.floor(Math.random() * this.width);
            const y = Math.floor(Math.random() * this.height);
            
            // Проверка, что клетка пуста и не является стартовой позицией игрока
            if (this.grid[y][x] === 'empty' && !(x === player.x && y === player.y)) {
                this.grid[y][x] = type;
                this.objects.push({x, y, type});
                placed++;
            }
        }
    }
    
    // Размещение портала
    placePortal(player) {
        // Портал размещается в противоположном углу от игрока
        const portalX = this.width - 1;
        const portalY = this.height - 1;
        
        // Если портал совпадает с игроком, ищем другую позицию
        if (portalX === player.x && portalY === player.y) {
            // Ищем свободную клетку рядом
            for (let y = this.height - 2; y < this.height; y++) {
                for (let x = this.width - 2; x < this.width; x++) {
                    if (this.grid[y][x] === 'empty') {
                        this.grid[y][x] = 'portal';
                        this.objects.push({x, y, type: 'portal'});
                        return;
                    }
                }
            }
        } else {
            this.grid[portalY][portalX] = 'portal';
            this.objects.push({x: portalX, y: portalY, type: 'portal'});
        }
    }
    
    // Проверка границ мира
    isWithinBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }
    
    // Получение типа клетки
    getCell(x, y) {
        if (!this.isWithinBounds(x, y)) return 'out_of_bounds';
        return this.grid[y][x];
    }
    
    // Обновление позиции игрока
    updatePlayerPosition(player) {
        // Очищаем старую позицию игрока
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.grid[y][x] === 'player') {
                    this.grid[y][x] = 'empty';
                }
            }
        }
        
        // Устанавливаем новую позицию
        this.grid[player.y][player.x] = 'player';
    }
    
    // Удаление объекта с карты
    removeObject(x, y) {
        if (this.isWithinBounds(x, y)) {
            this.grid[y][x] = 'empty';
            
            // Удаляем объект из массива объектов
            this.objects = this.objects.filter(obj => !(obj.x === x && obj.y === y));
        }
    }
    
    // Получение данных мира для отрисовки
    getGridData() {
        return this.grid;
    }
}