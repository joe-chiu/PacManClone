import { Entity } from './Entity';
import { COLORS, Direction, ACTUAL_TILE_SIZE, TARGET_FRAME_TIME, GHOST_SPEED, BLINKY_START_X, BLINKY_START_Y, PINKY_START_X, PINKY_START_Y, INKY_START_X, INKY_START_Y, CLYDE_START_X, CLYDE_START_Y, CLYDE_SHY_DISTANCE, CLYDE_SCATTER_X, CLYDE_SCATTER_Y } from './Constants';
import { Level } from './Level';
import { Pacman } from './Pacman';

export enum GhostState {
    SCATTER,
    CHASE,
    FRIGHTENED,
    EATEN,
    EXITING_HOUSE
}

export abstract class Ghost extends Entity {
    public state: GhostState = GhostState.SCATTER;
    public color: string;
    public targetX: number = 0;
    public targetY: number = 0;
    public frightenedColor: string = '#0000FF'; // Blue
    public eatenColor: string = 'transparent'; // Eyes only (handled in draw)

    constructor(x: number, y: number, color: string, speed: number) {
        super(x * ACTUAL_TILE_SIZE, y * ACTUAL_TILE_SIZE, speed);
        this.color = color;
        this.direction = Direction.LEFT; // Initial direction
    }

    abstract getTarget(pacman: Pacman, blinky?: Ghost): { x: number, y: number };

    update(deltaTime: number, level: Level, pacman?: Entity, blinky?: Entity) {
        if (!pacman) return;

        // Simple movement logic for now: try to move towards target
        // In a real game, this uses a specific tile targeting system

        let target = this.getTarget(pacman as Pacman, blinky as Ghost);

        // Override target if exiting house
        if (this.state === GhostState.EXITING_HOUSE) {
            target = { x: 13 * ACTUAL_TILE_SIZE, y: 11 * ACTUAL_TILE_SIZE };

            // Check if we reached the exit target
            const distToExit = Math.sqrt(Math.pow(this.x - target.x, 2) + Math.pow(this.y - target.y, 2));
            if (distToExit < 2) {
                this.state = GhostState.SCATTER; // Or CHASE, simplified to SCATTER for now
                this.direction = Direction.LEFT; // Force a direction to start
            }
        }

        this.targetX = target.x;
        this.targetY = target.y;

        // Move
        // For this clone, we'll implement a simplified AI:
        // At each intersection, choose the direction that minimizes distance to target

        const centerX = this.x + ACTUAL_TILE_SIZE / 2;
        const centerY = this.y + ACTUAL_TILE_SIZE / 2;
        const col = Math.floor(centerX / ACTUAL_TILE_SIZE);
        const row = Math.floor(centerY / ACTUAL_TILE_SIZE);

        // Check if we are at the center of a tile (intersection check)
        const tileCenterX = col * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2;
        const tileCenterY = row * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2;
        const dist = Math.sqrt(Math.pow(centerX - tileCenterX, 2) + Math.pow(centerY - tileCenterY, 2));

        if (dist < 2) { // At intersection
            // Get available directions (excluding reverse)
            const availableDirs: Direction[] = [];
            if (this.direction !== Direction.DOWN && !level.isWall(col, row - 1, true)) availableDirs.push(Direction.UP);
            if (this.direction !== Direction.UP && !level.isWall(col, row + 1, true)) availableDirs.push(Direction.DOWN);
            if (this.direction !== Direction.RIGHT && !level.isWall(col - 1, row, true)) availableDirs.push(Direction.LEFT);
            if (this.direction !== Direction.LEFT && !level.isWall(col + 1, row, true)) availableDirs.push(Direction.RIGHT);

            if (availableDirs.length > 0) {
                // Choose best direction
                let bestDir = availableDirs[0];

                if (this.state === GhostState.FRIGHTENED) {
                    // Pick random direction
                    bestDir = availableDirs[Math.floor(Math.random() * availableDirs.length)];
                } else {
                    // Standard targeting
                    let minDist = Infinity;

                    for (const dir of availableDirs) {
                        let nextCol = col;
                        let nextRow = row;
                        if (dir === Direction.UP) nextRow--;
                        if (dir === Direction.DOWN) nextRow++;
                        if (dir === Direction.LEFT) nextCol--;
                        if (dir === Direction.RIGHT) nextCol++;

                        const distToTarget = Math.sqrt(Math.pow(nextCol * ACTUAL_TILE_SIZE - this.targetX, 2) + Math.pow(nextRow * ACTUAL_TILE_SIZE - this.targetY, 2));
                        if (distToTarget < minDist) {
                            minDist = distToTarget;
                            bestDir = dir;
                        }
                    }
                }
                this.direction = bestDir;

                // Snap to grid to ensure clean turning
                if (this.direction === Direction.UP || this.direction === Direction.DOWN) {
                    this.x = col * ACTUAL_TILE_SIZE;
                } else {
                    this.y = row * ACTUAL_TILE_SIZE;
                }
            } else {
                // Dead end (shouldn't happen in standard map except at start, or if reverse is needed)
                // Reverse direction
                if (this.direction === Direction.UP) this.direction = Direction.DOWN;
                else if (this.direction === Direction.DOWN) this.direction = Direction.UP;
                else if (this.direction === Direction.LEFT) this.direction = Direction.RIGHT;
                else if (this.direction === Direction.RIGHT) this.direction = Direction.LEFT;
            }
        }

        // Apply movement
        const timeScale = deltaTime / TARGET_FRAME_TIME;
        const speed = this.speed * timeScale;
        if (this.direction === Direction.UP) this.y -= speed;
        else if (this.direction === Direction.DOWN) this.y += speed;
        else if (this.direction === Direction.LEFT) this.x -= speed;
        else if (this.direction === Direction.RIGHT) this.x += speed;

        // Wrap around
        if (this.x < -ACTUAL_TILE_SIZE) this.x = level.getCols() * ACTUAL_TILE_SIZE;
        if (this.x > level.getCols() * ACTUAL_TILE_SIZE) this.x = -ACTUAL_TILE_SIZE;
    }

    draw(ctx: CanvasRenderingContext2D) {
        const centerX = this.x + ACTUAL_TILE_SIZE / 2;
        const centerY = this.y + ACTUAL_TILE_SIZE / 2;

        ctx.fillStyle = this.state === GhostState.FRIGHTENED ? this.frightenedColor : this.color;

        // Draw body (dome + legs)
        ctx.beginPath();
        ctx.arc(centerX, centerY - 2, ACTUAL_TILE_SIZE / 2 - 2, Math.PI, 0);
        ctx.lineTo(centerX + ACTUAL_TILE_SIZE / 2 - 2, centerY + ACTUAL_TILE_SIZE / 2 - 2);
        // Legs (simplified)
        ctx.lineTo(centerX - ACTUAL_TILE_SIZE / 2 + 2, centerY + ACTUAL_TILE_SIZE / 2 - 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(centerX - 4, centerY - 4, 4, 0, Math.PI * 2);
        ctx.arc(centerX + 4, centerY - 4, 4, 0, Math.PI * 2);
        ctx.fill();

        // Pupils
        ctx.fillStyle = 'blue';
        ctx.beginPath();
        let pupilOffsetX = 0;
        let pupilOffsetY = 0;
        if (this.direction === Direction.UP) pupilOffsetY = -2;
        if (this.direction === Direction.DOWN) pupilOffsetY = 2;
        if (this.direction === Direction.LEFT) pupilOffsetX = -2;
        if (this.direction === Direction.RIGHT) pupilOffsetX = 2;

        ctx.arc(centerX - 4 + pupilOffsetX, centerY - 4 + pupilOffsetY, 2, 0, Math.PI * 2);
        ctx.arc(centerX + 4 + pupilOffsetX, centerY - 4 + pupilOffsetY, 2, 0, Math.PI * 2);
        ctx.fill();
    }
}

export class Blinky extends Ghost {
    constructor() {
        super(BLINKY_START_X, BLINKY_START_Y, COLORS.BLINKY, GHOST_SPEED);
    }

    getTarget(pacman: Pacman): { x: number, y: number } {
        return { x: pacman.x, y: pacman.y };
    }
}

export class Pinky extends Ghost {
    constructor() {
        super(PINKY_START_X, PINKY_START_Y, COLORS.PINKY, GHOST_SPEED);
    }

    getTarget(pacman: Pacman): { x: number, y: number } {
        // Target 4 tiles ahead of Pacman
        let targetX = pacman.x;
        let targetY = pacman.y;

        if (pacman.direction === Direction.UP) targetY -= 4 * ACTUAL_TILE_SIZE;
        if (pacman.direction === Direction.DOWN) targetY += 4 * ACTUAL_TILE_SIZE;
        if (pacman.direction === Direction.LEFT) targetX -= 4 * ACTUAL_TILE_SIZE;
        if (pacman.direction === Direction.RIGHT) targetX += 4 * ACTUAL_TILE_SIZE;

        return { x: targetX, y: targetY };
    }
}

export class Inky extends Ghost {
    constructor() {
        super(INKY_START_X, INKY_START_Y, COLORS.INKY, GHOST_SPEED);
    }

    getTarget(pacman: Pacman, blinky?: Ghost): { x: number, y: number } {
        if (!blinky) return { x: pacman.x, y: pacman.y };

        // Vector from Blinky to 2 tiles ahead of Pacman, doubled
        // Simplified: just target Pacman for now to avoid complexity errors
        return { x: pacman.x, y: pacman.y };
    }
}

export class Clyde extends Ghost {
    constructor() {
        super(CLYDE_START_X, CLYDE_START_Y, COLORS.CLYDE, GHOST_SPEED);
    }

    getTarget(pacman: Pacman): { x: number, y: number } {
        const dist = Math.sqrt(Math.pow(this.x - pacman.x, 2) + Math.pow(this.y - pacman.y, 2));
        if (dist > CLYDE_SHY_DISTANCE * ACTUAL_TILE_SIZE) {
            return { x: pacman.x, y: pacman.y };
        } else {
            return { x: CLYDE_SCATTER_X * ACTUAL_TILE_SIZE, y: CLYDE_SCATTER_Y * ACTUAL_TILE_SIZE }; // Scatter corner (bottom left)
        }
    }
}
