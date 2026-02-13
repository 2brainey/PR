import { TILE_SIZE, TILE_PROPS, TILES } from './constants.js';
import Input from './input.js';
import Player from './player.js';
import Level from './level.js';

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d', { alpha: false });
        this.input = new Input();
        this.level = new Level();
        this.player = new Player(100, 300);
        
        this.state = 'dashboard';
        this.camera = { x: 0, y: 0, zoom: 1 };
        this.selectedTile = null;
        this.contextTarget = null;
        this.timer = 0; this.startTime = 0;
        
        this.customPresets = { custom1: 1.2, custom2: 1.5, custom3: 2.0 };
        
        this.initEditorTools();
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        this.renderDashPreview();
        this.level.createDefault();
        requestAnimationFrame(t => this.loop(t));
        
        // Listen for canvas clicks for editor context menu
        this.canvas.addEventListener('click', (e) => {
            if(this.state==='editor' && this.selectedTile===null) {
                const r = this.canvas.getBoundingClientRect();
                const wx = ((e.clientX-r.left)/this.camera.zoom) + this.camera.x;
                const wy = ((e.clientY-r.top)/this.camera.zoom) + this.camera.y;
                const tx = Math.floor(wx/TILE_SIZE), ty = Math.floor(wy/TILE_SIZE);
                if(this.level.getTile(tx,ty)!==TILES.EMPTY) this.openContextMenu(tx,ty,e.clientX,e.clientY);
                else this.closeContextMenu();
            } else this.closeContextMenu();
        });
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.ctx.imageSmoothingEnabled = false;
    }

    renderDashPreview() {
        const c = document.getElementById('playerPreviewCanvas');
        const ctx = c.getContext('2d');
        ctx.clearRect(0,0,c.width,c.height);
        ctx.save();
        ctx.scale(2,2);
        this.player.draw(ctx, 5, 10);
        ctx.restore();
    }

    updateStat(s, v) { 
        this.player.stats[s] = parseInt(v); 
        document.getElementById(`val-${s}`).textContent = v; 
    }

    // STATE SWITCHING
    exitToDash() { 
        this.state='dashboard'; 
        document.getElementById('dashboard').classList.remove('hidden');
        document.getElementById('editor-ui').classList.add('hidden');
        document.getElementById('game-hud').classList.add('hidden');
    }
    openEditor() {
        this.state='editor';
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('editor-ui').classList.remove('hidden');
        this.camera.zoom = 1; this.updateZoomDisplay();
        this.selectedTile = null; this.highlightTool(null);
    }
    playDemoLevel() { this.level.clear(); this.testLevel(); }
    testLevel() {
        this.state='play';
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('editor-ui').classList.add('hidden');
        document.getElementById('game-hud').classList.remove('hidden');
        this.restartLevel();
    }
    stopTest() {
        this.state='editor';
        document.getElementById('editor-ui').classList.remove('hidden');
        document.getElementById('game-hud').classList.add('hidden');
        document.getElementById('level-complete').classList.add('hidden');
    }
    restartLevel() {
        this.player.reset();
        this.player.pos = {...this.level.startPos};
        this.startTime = Date.now();
        this.timer = 0;
        document.getElementById('level-complete').classList.add('hidden');
    }
    finishLevel() {
        if(this.player.finished) return;
        this.player.finished = true;
        document.getElementById('final-time').textContent = document.getElementById('timer').textContent;
        document.getElementById('level-complete').classList.remove('hidden');
    }

    // EDITOR ACTIONS
    undo() { if(this.state === 'editor') this.level.undo(); }
    redo() { if(this.state === 'editor') this.level.redo(); }
    
    newLevel() {
        if(confirm("Create new level? Unsaved changes will be lost.")) {
            this.level.clear();
            document.getElementById('set-name').value = "New Level";
            this.applySettings();
        }
    }

    saveLevel() {
        const name = this.level.settings.name;
        const data = this.level.serialize();
        const saved = JSON.parse(localStorage.getItem('tp_levels') || '{}');
        saved[name] = data;
        localStorage.setItem('tp_levels', JSON.stringify(saved));
        alert(`Level "${name}" saved!`);
    }

    openLoadModal() {
        const list = document.getElementById('load-list');
        list.innerHTML = '';
        const saved = JSON.parse(localStorage.getItem('tp_levels') || '{}');
        const names = Object.keys(saved);
        if(names.length === 0) list.innerHTML = '<div style="padding:10px; color:#666;">No saved levels found.</div>';
        
        names.forEach(name => {
            const div = document.createElement('div');
            div.className = 'saved-level-item';
            div.innerHTML = `<span>${name}</span>`;
            div.onclick = () => {
                this.level.deserialize(saved[name]);
                document.getElementById('set-name').value = name;
                this.closeLoadModal();
            };
            list.appendChild(div);
        });
        document.getElementById('load-modal').classList.remove('hidden');
    }
    closeLoadModal() { document.getElementById('load-modal').classList.add('hidden'); }

    // ZOOM
    handleZoomChange(val) {
        if (val.startsWith('custom')) {
            this.camera.zoom = this.customPresets[val];
        } else {
            this.camera.zoom = parseInt(val) / 100;
        }
        this.updateZoomDisplay();
        document.getElementById('zoom-dropdown').selectedIndex = 0;
    }

    updateZoomDisplay() {
        document.getElementById('zoom-display').textContent = Math.round(this.camera.zoom * 100) + '%';
    }

    // TOOLS
    initEditorTools() {
        const p = document.getElementById('tile-palette');
        const mkBtn = (html, id, click) => {
            const d = document.createElement('div'); d.className = 'tile-btn'; d.id = id; d.innerHTML = html;
            d.onclick = () => { click(); this.highlightTool(d); }; return d;
        };
        
        const hand = mkBtn('✋', 'tool-hand', () => this.selectedTile=null);
        hand.classList.add('active'); p.appendChild(hand);

        [TILES.BASIC_BROWN, TILES.BASIC_WHITE, TILES.BASIC_CROSS, TILES.BASIC_CAGE, TILES.BRICK, TILES.ICE, TILES.FINISH, TILES.ITEM_1UP, TILES.ITEM_INF, TILES.ARROW_U, TILES.ARROW_D, TILES.ARROW_L, TILES.ARROW_R, TILES.START].forEach(t => {
            const btn = document.createElement('div'); btn.className='tile-btn';
            const c = document.createElement('canvas'); c.width=40; c.height=40; c.style.width='32px'; c.style.height='32px';
            TILE_PROPS[t].draw(c.getContext('2d'),0,0);
            btn.appendChild(c); btn.onclick=()=>{ this.selectedTile=t; this.highlightTool(btn); };
            p.appendChild(btn);
        });

        p.appendChild(mkBtn('❌', 'tool-erase', () => this.selectedTile=TILES.EMPTY));
    }
    highlightTool(el) {
        document.querySelectorAll('.tile-btn').forEach(b => b.classList.remove('active'));
        if(el) el.classList.add('active'); else document.getElementById('tool-hand').classList.add('active');
    }

    // CTX MENU
    openContextMenu(tx,ty,mx,my) {
        const m = document.getElementById('context-menu');
        this.contextTarget = {x:tx, y:ty};
        m.style.left=mx+'px'; m.style.top=my+'px'; m.classList.remove('hidden');
    }
    closeContextMenu() { document.getElementById('context-menu').classList.add('hidden'); this.contextTarget=null; }
    deleteContextBlock() { 
        if(this.contextTarget) this.level.setTile(this.contextTarget.x, this.contextTarget.y, TILES.EMPTY); 
        this.closeContextMenu(); 
    }

    toggleSettingsModal() { document.getElementById('settings-modal').classList.toggle('hidden'); }
    applySettings() {
        this.level.settings.name = document.getElementById('set-name').value;
        this.level.settings.timeLimit = parseInt(document.getElementById('set-time').value);
        this.toggleSettingsModal();
    }

    // MAIN LOOP
    update() {
        if(this.state==='play') {
            this.player.update(this.level, this.input);
            if(!this.player.finished) {
                const d = Date.now()-this.startTime;
                document.getElementById('timer').textContent = `${Math.floor(d/60000).toString().padStart(2,'0')}:${Math.floor((d%60000)/1000).toString().padStart(2,'0')}.${Math.floor((d%1000)/10).toString().padStart(2,'0')}`;
            }
            const tx = this.player.pos.x - this.canvas.width/2 + 12;
            const ty = this.player.pos.y - this.canvas.height/2 + 12;
            this.camera.x += (tx - this.camera.x)*0.1;
            this.camera.y += (ty - this.camera.y)*0.1;
        } else if(this.state==='editor') {
            const s = 10/this.camera.zoom;
            if(this.input.keys['ArrowRight']||this.input.keys['KeyD']) this.camera.x+=s;
            if(this.input.keys['ArrowLeft']||this.input.keys['KeyA']) this.camera.x-=s;
            if(this.input.keys['ArrowDown']||this.input.keys['KeyS']) this.camera.y+=s;
            if(this.input.keys['ArrowUp']||this.input.keys['KeyW']) this.camera.y-=s;

            if(this.input.wheel!==0) {
                const z = this.camera.zoom - this.input.wheel*0.001;
                this.camera.zoom = Math.max(0.1, Math.min(3, z));
                this.input.wheel = 0;
                this.updateZoomDisplay();
            }

            if(this.input.mouse.down && !this.input.keys['Space']) {
                const wx = (this.input.mouse.screenX/this.camera.zoom) + this.camera.x;
                const wy = (this.input.mouse.screenY/this.camera.zoom) + this.camera.y;
                const tx = Math.floor(wx/TILE_SIZE);
                const ty = Math.floor(wy/TILE_SIZE);
                if(this.selectedTile!==null) {
                    const exist = this.level.getTile(tx,ty);
                    if(exist===TILES.EMPTY || this.selectedTile===TILES.EMPTY) this.level.setTile(tx,ty,this.selectedTile);
                }
            }
        }
    }

    draw() {
        this.ctx.fillStyle='#1a1a24'; this.ctx.fillRect(0,0,this.canvas.width,this.canvas.height);
        this.ctx.save();
        this.ctx.scale(this.camera.zoom, this.camera.zoom);
        this.ctx.translate(-this.camera.x, -this.camera.y);

        const sx = Math.floor(this.camera.x/TILE_SIZE), sy = Math.floor(this.camera.y/TILE_SIZE);
        const ex = sx + Math.floor(this.canvas.width/this.camera.zoom/TILE_SIZE)+2;
        const ey = sy + Math.floor(this.canvas.height/this.camera.zoom/TILE_SIZE)+2;

        if(this.state==='editor') {
            this.ctx.strokeStyle='rgba(255,255,255,0.05)'; this.ctx.lineWidth=1; this.ctx.beginPath();
            for(let x=sx;x<=ex;x++){this.ctx.moveTo(x*TILE_SIZE,sy*TILE_SIZE);this.ctx.lineTo(x*TILE_SIZE,ey*TILE_SIZE);}
            for(let y=sy;y<=ey;y++){this.ctx.moveTo(sx*TILE_SIZE,y*TILE_SIZE);this.ctx.lineTo(ex*TILE_SIZE,y*TILE_SIZE);}
            this.ctx.stroke();
        }

        for(let y=sy; y<=ey; y++) {
            for(let x=sx; x<=ex; x++) {
                const t = this.level.getTile(x,y);
                if(t!==TILES.EMPTY) {
                    if(TILE_PROPS[t]) TILE_PROPS[t].draw(this.ctx,x*TILE_SIZE,y*TILE_SIZE);
                    if(t===TILES.ITEM_INF && this.level.isCooldown(x,y)) { this.ctx.fillStyle='rgba(0,0,0,0.5)'; this.ctx.fillRect(x*TILE_SIZE,y*TILE_SIZE,40,40); }
                }
            }
        }

        if(this.state==='play') this.player.draw(this.ctx);
        else { this.ctx.globalAlpha=0.5; this.ctx.fillStyle='white'; this.ctx.fillRect(this.level.startPos.x,this.level.startPos.y,24,24); this.ctx.globalAlpha=1.0; }
        
        this.ctx.restore();
    }

    loop() { this.update(); this.draw(); requestAnimationFrame(()=>this.loop()); }
}

// IMPORTANT: Expose game to window for HTML event handlers
window.game = new Game();