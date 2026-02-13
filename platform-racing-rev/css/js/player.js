import { TILE_SIZE, BASE, STAT_MULTIPLIERS, TILES } from './constants.js';

export default class Player {
    constructor(x, y) {
        this.startPos = { x, y };
        this.pos = { x, y };
        this.vel = { x: 0, y: 0 };
        this.size = { w: 24, h: 79 };
        this.grounded = false;
        this.finished = false;
        this.item = null;
        this.itemActiveTimer = 0;
        this.stats = { speed: 50, accel: 50, jump: 50 };
        this.parts = { head: '#ffccaa', body: '#3366cc', feet: '#333333', hat: '#ff5555' };
    }

    reset() {
        this.pos.x = this.startPos.x; this.pos.y = this.startPos.y;
        this.vel.x = 0; this.vel.y = 0;
        this.finished = false; this.item = null; this.itemActiveTimer = 0;
        this.updateUI();
    }

    getPhys() {
        const s = this.stats;
        let sm = this.itemActiveTimer > 0 ? 1.5 : 1;
        return {
            maxSpeed: (BASE.SPEED + (s.speed/100)*STAT_MULTIPLIERS.SPEED)*sm,
            accel: (BASE.ACCEL + (s.accel/100)*STAT_MULTIPLIERS.ACCEL)*sm,
            jumpForce: BASE.JUMP + (s.jump / 100) * STAT_MULTIPLIERS.JUMP
        };
    }

    update(level, input) {
        if(this.finished) return;
        const phys = this.getPhys();
        const GRAVITY = 0.6;
        let FRICTION = 0.85;

        const cx = this.pos.x + this.size.w/2;
        const cy = this.pos.y + this.size.h/2;
        const ct = level.getTileAtPixel(cx,cy);
        
        if(ct===TILES.ARROW_R) this.vel.x+=1.5;
        else if(ct===TILES.ARROW_L) this.vel.x-=1.5;
        else if(ct===TILES.ARROW_U) this.vel.y-=1.5;
        else if(ct===TILES.ARROW_D) this.vel.y+=1.5;

        if(input.keys['ArrowRight']||input.keys['KeyD']) { if(this.vel.x<phys.maxSpeed) this.vel.x+=phys.accel; }
        if(input.keys['ArrowLeft']||input.keys['KeyA']) { if(this.vel.x>-phys.maxSpeed) this.vel.x-=phys.accel; }
        if((input.keys['ArrowUp']||input.keys['KeyW']) && this.grounded) { this.vel.y=phys.jumpForce; this.grounded=false; }
        if(input.keys['Space']) this.useItem();

        this.vel.y += GRAVITY;
        if(this.grounded && level.getTileAtPixel(cx, this.pos.y + this.size.h + 2)===TILES.ICE) FRICTION=0.98;
        this.vel.x *= FRICTION;

        this.pos.x+=this.vel.x; this.checkCol(level,'x');
        this.pos.y+=this.vel.y; this.grounded=false; this.checkCol(level,'y');
        
        if(this.itemActiveTimer>0) this.itemActiveTimer--;
        if(this.pos.y > level.height*TILE_SIZE+500) this.reset();
    }

    checkCol(level, axis) {
        const l=Math.floor(this.pos.x/TILE_SIZE);
        const r=Math.floor((this.pos.x + this.size.w - 0.01)/TILE_SIZE);
        const t=Math.floor(this.pos.y/TILE_SIZE);
        const b=Math.floor((this.pos.y + this.size.h - 0.01)/TILE_SIZE);
        
        for(let y=t; y<=b; y++) {
            for(let x=l; x<=r; x++) {
                let tile = level.getTile(x,y);
                if(tile===TILES.EMPTY || tile>=10) continue;
                if(tile===TILES.FINISH) { window.game.finishLevel(); return; }
                if(tile!==TILES.EMPTY) {
                    if(tile===TILES.BRICK && axis==='y' && this.vel.y<0) { level.setTile(x,y,TILES.EMPTY); this.vel.y=0; this.pos.y=(y+1)*TILE_SIZE; continue; }
                    if((tile===TILES.ITEM_1UP||tile===TILES.ITEM_INF) && axis==='y' && this.vel.y<0) { this.handleItem(level,x,y,tile); this.vel.y=0; this.pos.y=(y+1)*TILE_SIZE; continue; }
                    if(axis==='x') {
                        if(this.vel.x>0) this.pos.x = x*TILE_SIZE - this.size.w; 
                        else if(this.vel.x<0) this.pos.x = (x+1)*TILE_SIZE;
                        this.vel.x=0;
                    } else {
                        if(this.vel.y>0) { 
                            this.pos.y = y*TILE_SIZE - this.size.h; 
                            this.grounded=true; 
                            this.vel.y=0; 
                        }
                        else if(this.vel.y<0) { 
                            this.pos.y = (y+1)*TILE_SIZE; 
                            this.vel.y=0; 
                        }
                    }
                }
            }
        }
    }

    handleItem(level, x, y, type) {
        if(type===TILES.ITEM_1UP) { level.setTile(x,y,TILES.USED); this.giveItem(); }
        else if(type===TILES.ITEM_INF && !level.isCooldown(x,y)) { level.startCooldown(x,y); this.giveItem(); }
    }
    giveItem() { this.item='LIGHTNING'; this.updateUI(); }
    useItem() { if(this.item==='LIGHTNING') { this.itemActiveTimer=120; this.item=null; this.updateUI(); } }
    updateUI() {
        const s = document.getElementById('item-slot');
        s.innerHTML = this.item ? '⚡' : '';
        s.style.borderColor = this.item ? '#ff0' : 'rgba(255,255,255,0.5)';
    }

    draw(ctx, px=this.pos.x, py=this.pos.y) {
        const w = this.size.w; 
        const h = this.size.h;
        if(this.itemActiveTimer>0 && Math.random()>0.5) ctx.globalAlpha=0.5;

        // Feet
        ctx.fillStyle = this.parts.feet;
        ctx.fillRect(px + 2, py + h - 6, 8, 6);
        ctx.fillRect(px + w - 10, py + h - 6, 8, 6);
        // Body
        ctx.fillStyle = this.parts.body;
        ctx.fillRect(px + 4, py + 10, w - 8, h - 14);
        // Head
        ctx.fillStyle = this.parts.head;
        ctx.beginPath();
        ctx.arc(px + w/2, py + 8, 7, 0, Math.PI*2);
        ctx.fill();
        // Hat
        ctx.fillStyle = this.parts.hat;
        ctx.fillRect(px + 2, py - 4, w - 4, 6);
        ctx.fillRect(px + 6, py - 10, w - 12, 6);

        ctx.globalAlpha=1.0;
    }
}