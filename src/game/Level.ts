import { ACTUAL_TILE_SIZE, COLORS, COLS, ROWS } from './Constants';

export const TILE_TYPE = {
    EMPTY: 0,
    WALL: 1,
    PELLET: 2,
    POWER_PELLET: 3,
    GATE: 4
};

// 1 = Wall, 2 = Pellet, 3 = Power Pellet, 0 = Empty, 4 = Gate
// Classic Pac-Man Level 1 Layout (Simplified representation)
const LEVEL_1 = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 3, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 3, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 4, 4, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0], // Warp tunnel row
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1],
    [1, 3, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 2, 0, 0, 2, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 3, 1], // Pacman start pos is usually around here
    [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
    [1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 1, 1, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
];

// Pad rows if needed to match ROWS constant
while (LEVEL_1.length < ROWS) {
    LEVEL_1.push(new Array(COLS).fill(0));
}

export class Level {
    private map: number[][];
    private pelletCount: number = 0;

    constructor() {
        // Deep copy the level
        this.map = LEVEL_1.map(row => [...row]);
        this.countPellets();
    }

    private countPellets() {
        this.pelletCount = 0;
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (this.map[r][c] === TILE_TYPE.PELLET || this.map[r][c] === TILE_TYPE.POWER_PELLET) {
                    this.pelletCount++;
                }
            }
        }
    }

    public draw(ctx: CanvasRenderingContext2D) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const tile = this.map[r][c];
                const x = c * ACTUAL_TILE_SIZE;
                const y = r * ACTUAL_TILE_SIZE;

                if (tile === TILE_TYPE.WALL) {
                    ctx.fillStyle = COLORS.WALL;
                    ctx.fillRect(x, y, ACTUAL_TILE_SIZE, ACTUAL_TILE_SIZE);
                    // Inner black square to make it look like walls
                    ctx.fillStyle = COLORS.BACKGROUND;
                    ctx.fillRect(x + 4, y + 4, ACTUAL_TILE_SIZE - 8, ACTUAL_TILE_SIZE - 8);
                    // Inner blue line
                    ctx.strokeStyle = COLORS.WALL;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(x + 6, y + 6, ACTUAL_TILE_SIZE - 12, ACTUAL_TILE_SIZE - 12);

                } else if (tile === TILE_TYPE.PELLET) {
                    ctx.fillStyle = COLORS.PELLET;
                    ctx.beginPath();
                    ctx.arc(x + ACTUAL_TILE_SIZE / 2, y + ACTUAL_TILE_SIZE / 2, 2, 0, Math.PI * 2);
                    ctx.fill();
                } else if (tile === TILE_TYPE.POWER_PELLET) {
                    ctx.fillStyle = COLORS.POWER_PELLET;
                    ctx.beginPath();
                    ctx.arc(x + ACTUAL_TILE_SIZE / 2, y + ACTUAL_TILE_SIZE / 2, 6, 0, Math.PI * 2);
                    ctx.fill();
                } else if (tile === TILE_TYPE.GATE) {
                    ctx.fillStyle = COLORS.GATE;
                    ctx.fillRect(x, y + ACTUAL_TILE_SIZE / 2 - 2, ACTUAL_TILE_SIZE, 4);
                }
            }
        }
    }

    public getTile(col: number, row: number): number {
        if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
            return TILE_TYPE.EMPTY;
        }
        return this.map[row][col];
    }

    public isWall(col: number, row: number, isGhost: boolean = false): boolean {
        const tile = this.getTile(col, row);
        if (isGhost && tile === TILE_TYPE.GATE) return false;
        return tile === TILE_TYPE.WALL || tile === TILE_TYPE.GATE;
    }

    public getPelletCount(): number {
        return this.pelletCount;
    }

    public removePellet(col: number, row: number): number {
        const tile = this.getTile(col, row);
        if (tile === 2) { // Pellet
            this.map[row][col] = 0;
            this.pelletCount--;
            return 2;
        } else if (tile === 3) { // Power Pellet
            this.map[row][col] = 0;
            this.pelletCount--;
            return 3;
        }
        return 0;
    }

    public getCols(): number {
        return COLS;
    }
}
