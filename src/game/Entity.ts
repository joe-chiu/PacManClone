import { ACTUAL_TILE_SIZE, Direction, TILE_SIZE, SCALE } from './Constants';
import { Level } from './Level';

export abstract class Entity {
    public x: number;
    public y: number;
    public direction: Direction = Direction.NONE;
    public nextDirection: Direction = Direction.NONE;
    public speed: number = 0;
    public radius: number;

    constructor(x: number, y: number, speed: number) {
        this.x = x;
        this.y = y;
        this.speed = speed;
        this.radius = (TILE_SIZE * SCALE) / 2;
    }

    abstract update(deltaTime: number, level: Level, pacman?: Entity, blinky?: Entity): number | void;
    abstract draw(ctx: CanvasRenderingContext2D): void;

    protected canMove(direction: Direction, level: Level): boolean {
        const tileX = Math.floor((this.x + this.radius) / ACTUAL_TILE_SIZE);
        const tileY = Math.floor((this.y + this.radius) / ACTUAL_TILE_SIZE);

        // Simple grid-based collision check for now
        // We need to check the next tile in the direction
        let nextTileX = tileX;
        let nextTileY = tileY;

        if (direction === Direction.LEFT) nextTileX -= 1;
        if (direction === Direction.RIGHT) nextTileX += 1;
        if (direction === Direction.UP) nextTileY -= 1;
        if (direction === Direction.DOWN) nextTileY += 1;

        // Check if centered enough to turn
        const centerX = tileX * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2;
        const centerY = tileY * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2;
        const dist = Math.sqrt(Math.pow(this.x + this.radius - centerX, 2) + Math.pow(this.y + this.radius - centerY, 2));

        if (dist > 5) { // Tolerance for turning
            // If we are not close to the center, we can only continue in current axis
            if (this.direction === Direction.LEFT || this.direction === Direction.RIGHT) {
                return direction === Direction.LEFT || direction === Direction.RIGHT;
            }
            if (this.direction === Direction.UP || this.direction === Direction.DOWN) {
                return direction === Direction.UP || direction === Direction.DOWN;
            }
        }

        return !level.isWall(nextTileX, nextTileY);
    }

    protected snapToGrid() {
        const tileX = Math.floor((this.x + this.radius) / ACTUAL_TILE_SIZE);
        const tileY = Math.floor((this.y + this.radius) / ACTUAL_TILE_SIZE);
        this.x = tileX * ACTUAL_TILE_SIZE;
        this.y = tileY * ACTUAL_TILE_SIZE;
    }
}
