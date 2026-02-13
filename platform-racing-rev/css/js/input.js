export default class Input {
    constructor() {
        this.keys = {};
        this.mouse = { x: 0, y: 0, screenX: 0, screenY: 0, down: false, rightDown: false };
        this.wheel = 0;
        
        window.addEventListener('keydown', e => { 
            this.keys[e.code] = true; 
            if(['Space','ArrowUp','ArrowDown'].includes(e.code)) e.preventDefault(); 
            // Access window.game for shortcuts
            if((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') window.game.undo();
            if((e.ctrlKey || e.metaKey) && e.code === 'KeyY') window.game.redo();
        });
        window.addEventListener('keyup', e => this.keys[e.code] = false);
        const c = document.getElementById('gameCanvas');
        c.addEventListener('mousedown', e => { if(e.button===0)this.mouse.down=true; if(e.button===2)this.mouse.rightDown=true; });
        window.addEventListener('mouseup', e => { if(e.button===0)this.mouse.down=false; if(e.button===2)this.mouse.rightDown=false; });
        c.addEventListener('mousemove', e => { const r=c.getBoundingClientRect(); this.mouse.screenX=e.clientX-r.left; this.mouse.screenY=e.clientY-r.top; });
        c.addEventListener('wheel', e => { e.preventDefault(); this.wheel = e.deltaY; }, {passive:false});
        c.addEventListener('contextmenu', e => e.preventDefault());
    }
}