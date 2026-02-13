export const TILE_SIZE = 40;

export const BASE = { SPEED: 6, ACCEL: 0.4, JUMP: -12 };
export const STAT_MULTIPLIERS = { SPEED: 8, ACCEL: 0.8, JUMP: -6 };

export const TILES = {
    EMPTY: 0,
    BASIC_BROWN: 1, BASIC_WHITE: 2, BASIC_CROSS: 3, BASIC_CAGE: 4,
    BRICK: 5, FINISH: 6, ICE: 7,
    ITEM_1UP: 8, ITEM_INF: 9,
    ARROW_U: 10, ARROW_D: 11, ARROW_L: 12, ARROW_R: 13,
    START: 14, USED: 99
};

function drawArrow(ctx,x,y,rot) { ctx.save(); ctx.translate(x+20,y+20); ctx.rotate(rot); ctx.fillStyle='#ddd'; ctx.fillRect(-20,-20,40,40); ctx.fillStyle='#000'; ctx.beginPath(); ctx.moveTo(0,-10); ctx.lineTo(8,5); ctx.lineTo(4,5); ctx.lineTo(4,15); ctx.lineTo(-4,15); ctx.lineTo(-4,5); ctx.lineTo(-8,5); ctx.fill(); ctx.restore(); }

export const TILE_PROPS = {
    [TILES.BASIC_BROWN]: { name: 'Basic Brown', draw: (ctx,x,y) => { ctx.fillStyle='#b4826e'; ctx.fillRect(x,y,40,40); ctx.strokeStyle='#8a5e4d'; ctx.lineWidth=2; ctx.strokeRect(x+2,y+2,36,36); } },
    [TILES.BASIC_WHITE]: { name: 'Basic White', draw: (ctx,x,y) => { ctx.fillStyle='#e6e6e6'; ctx.fillRect(x,y,40,40); ctx.fillStyle='#fff'; ctx.fillRect(x+2,y+2,36,36); } },
    [TILES.BASIC_CROSS]: { name: 'Cross Block', draw: (ctx,x,y) => { ctx.fillStyle='#a0503c'; ctx.fillRect(x,y,40,40); ctx.strokeStyle='#c0705a'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+40,y+40); ctx.moveTo(x+40,y); ctx.lineTo(x,y+40); ctx.stroke(); ctx.strokeRect(x+2,y+2,36,36); } },
    [TILES.BASIC_CAGE]: { name: 'Cage Block', draw: (ctx,x,y) => { ctx.fillStyle='#c8aa82'; ctx.fillRect(x,y,40,40); ctx.fillStyle='#a08060'; for(let i=1;i<4;i++){ ctx.fillRect(x+i*10-2,y,4,40); ctx.fillRect(x,y+i*10-2,40,4); } } },
    [TILES.BRICK]: { name: 'Brick', draw: (ctx,x,y) => { ctx.fillStyle='#b87359'; ctx.fillRect(x,y,40,40); ctx.fillStyle='#612e1d'; ctx.fillRect(x,y+9,40,2); ctx.fillRect(x,y+19,40,2); ctx.fillRect(x,y+29,40,2); ctx.fillRect(x+20,y,2,9); ctx.fillRect(x+10,y+9,2,10); ctx.fillRect(x+30,y+9,2,10); ctx.fillRect(x+20,y+19,2,10); ctx.fillRect(x+10,y+29,2,11); ctx.fillRect(x+30,y+29,2,11); } },
    [TILES.FINISH]: { name: 'Finish', draw: (ctx,x,y) => { ctx.fillStyle='#fff'; ctx.fillRect(x,y,40,40); ctx.fillStyle='#000'; ctx.fillRect(x,y,20,20); ctx.fillRect(x+20,y+20,20,20); } },
    [TILES.ICE]: { name: 'Ice', draw: (ctx,x,y) => { let g=ctx.createLinearGradient(x,y,x+40,y+40); g.addColorStop(0,'#e0f0ff'); g.addColorStop(1,'#a0d0ff'); ctx.fillStyle=g; ctx.fillRect(x,y,40,40); ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.moveTo(x,y+40); ctx.lineTo(x,y); ctx.lineTo(x+40,y); ctx.fill(); } },
    [TILES.ITEM_1UP]: { name: 'Item (1-Use)', draw: (ctx,x,y) => { ctx.fillStyle='#f1c40f'; ctx.fillRect(x,y,40,40); ctx.strokeStyle='#c29d0b'; ctx.lineWidth=2; ctx.strokeRect(x+2,y+2,36,36); ctx.fillStyle='red'; ctx.font='bold 28px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('?',x+20,y+22); } },
    [TILES.ITEM_INF]: { name: 'Item (Inf)', draw: (ctx,x,y) => { ctx.fillStyle='#f1c40f'; ctx.fillRect(x,y,40,40); ctx.strokeStyle='#c29d0b'; ctx.lineWidth=2; ctx.strokeRect(x+2,y+2,36,36); ctx.fillStyle='blue'; ctx.font='bold 28px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('?',x+20,y+22); } },
    [TILES.USED]: { name: 'Used', draw: (ctx,x,y) => { ctx.fillStyle='#7a6a5d'; ctx.fillRect(x,y,40,40); ctx.strokeStyle='#5a4a3d'; ctx.strokeRect(x+2,y+2,36,36); } },
    [TILES.ARROW_U]: { name: 'Boost Up', draw: (ctx,x,y) => drawArrow(ctx,x,y,0) },
    [TILES.ARROW_D]: { name: 'Boost Down', draw: (ctx,x,y) => drawArrow(ctx,x,y,Math.PI) },
    [TILES.ARROW_L]: { name: 'Boost Left', draw: (ctx,x,y) => drawArrow(ctx,x,y,-Math.PI/2) },
    [TILES.ARROW_R]: { name: 'Boost Right', draw: (ctx,x,y) => drawArrow(ctx,x,y,Math.PI/2) },
    [TILES.START]: { name: 'Start', draw: (ctx,x,y) => { ctx.fillStyle='rgba(0,255,0,0.3)'; ctx.fillRect(x,y,40,40); ctx.font='20px sans-serif'; ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText('S',x+20,y+25); } }
};