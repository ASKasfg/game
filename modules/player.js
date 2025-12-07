// Класс игрока
export class Player {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.health = 100;
        this.energy = 100;
        this.treasure = 0;
        this.steps = 0;
    }
    
    // Сброс позиции игрока
    resetPosition() {
        this.x = 0;
        this.y = 0;
    }
    
    // Обновление здоровья
    updateHealth(amount) {
        this.health = Math.max(0, Math.min(100, this.health + amount));
        return this.health;
    }
    
    // Обновление энергии
    updateEnergy(amount) {
        this.energy = Math.max(0, Math.min(100, this.energy + amount));
        return this.energy;
    }
}