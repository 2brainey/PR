import { TILE_SIZE, TILES } from './constants.js';

export default class Level {
    constructor() {
        this.tiles = new Map();
        this.cooldowns = new Map();
        this.startPos = { x: 100, y: 300 };
        this.settings = { name: "New Level", timeLimit: 300 };
        this.history = [];
        this.historyIndex = -1;
        this.height = 100; // Default height fallback
    }

    getKey(x, y) { return `${x},${y}`; }
    
    _set(x, y, type) {
        const k = this.getKey(x,y);
        if(type===TILES.EMPTY) this.tiles.delete(k);
        else {
            this.tiles.set(k, type);
            if(type===TILES.START) this.startPos = {x:x*TILE_SIZE, y:y*TILE_SIZE};
        }
    }

    setTile(x, y, type, record=true) {
        const oldType = this.getTile(x, y);
        if (oldType === type) return;

        if (record) {
            if (this.historyIndex < this.history.length - 1) {
                this.history = this.history.slice(0, this.historyIndex + 1);
            }
            this.history.push({ x, y, old: oldType, new: type });
            this.historyIndex++;
            if(this.history.length > 50) {
                this.history.shift();
                this.historyIndex--;
            }
        }
        this._set(x, y, type);
    }

    undo() {
        if (this.historyIndex >= 0) {
            const act = this.history[this.historyIndex];
            this._set(act.x, act.y, act.old);
            this.historyIndex--;
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const act = this.history[this.historyIndex];
            this._set(act.x, act.y, act.new);
        }
    }

    getTile(x, y) { return this.tiles.get(this.getKey(x,y)) || TILES.EMPTY; }
    getTileAtPixel(px, py) { return this.getTile(Math.floor(px/TILE_SIZE), Math.floor(py/TILE_SIZE)); }
    isCooldown(x, y) { return (this.cooldowns.get(this.getKey(x,y)) || 0) > Date.now(); }
    startCooldown(x, y) { this.cooldowns.set(this.getKey(x,y), Date.now()+5000); }
    
    clear() { 
        this.tiles.clear(); 
        this.history = []; 
        this.historyIndex = -1; 
        this.createDefault(); 
    }
    
    createDefault() {
        for(let x=0; x<25; x++) this._set(x, 15, TILES.BASIC_BROWN);
        this._set(2, 14, TILES.START);
        this._set(22, 14, TILES.FINISH);
    }

    serialize() {
        return JSON.stringify({
            tiles: Array.from(this.tiles.entries()),
            settings: this.settings,
            startPos: this.startPos
        });
    }

    deserialize(json) {
        const data = JSON.parse(json);
        this.tiles = new Map(data.tiles);
        this.settings = data.settings;
        this.startPos = data.startPos;
        this.history = [];
        this.historyIndex = -1;
    }
}