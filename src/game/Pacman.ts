import { Entity } from './Entity';
import { COLORS, Direction, ACTUAL_TILE_SIZE, TARGET_FRAME_TIME } from './Constants';
import { Level } from './Level';

export class Pacman extends Entity {
    private mouthOpen: number = 0;
    private mouthSpeed: number = 0.02; // Slower animation
    private mouthOpening: boolean = true;
    private rotation: number = 0;
    public deathProgress: number = 0; // 0 to 1

    constructor(startX: number, startY: number) {
        super(startX * ACTUAL_TILE_SIZE, startY * ACTUAL_TILE_SIZE, 1.75); // Speed reduced by 30%
        this.direction = Direction.RIGHT;
        this.nextDirection = Direction.RIGHT;
    }

    update(deltaTime: number, level: Level): number {
        const timeScale = deltaTime / TARGET_FRAME_TIME;

        // Handle animation
        if (this.mouthOpening) {
            this.mouthOpen += this.mouthSpeed * timeScale;
            if (this.mouthOpen >= 0.25) this.mouthOpening = false;
        } else {
            this.mouthOpen -= this.mouthSpeed * timeScale;
            if (this.mouthOpen <= 0) this.mouthOpening = true;
        }

        // Try to change direction if queued
        if (this.nextDirection !== Direction.NONE && this.nextDirection !== this.direction) {
            // We need a more robust collision/turning check here. 
            // For now, let's just see if the tile in that direction is free

            // Calculate center of pacman
            const centerX = this.x + ACTUAL_TILE_SIZE / 2;
            const centerY = this.y + ACTUAL_TILE_SIZE / 2;

            const col = Math.floor(centerX / ACTUAL_TILE_SIZE);
            const row = Math.floor(centerY / ACTUAL_TILE_SIZE);

            // Calculate center of current tile
            const tileCenterX = col * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2;
            const tileCenterY = row * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2;

            const dist = Math.sqrt(Math.pow(centerX - tileCenterX, 2) + Math.pow(centerY - tileCenterY, 2));

            if (dist < 4) { // Close enough to center to turn
                let canTurn = false;
                if (this.nextDirection === Direction.LEFT && !level.isWall(col - 1, row)) canTurn = true;
                if (this.nextDirection === Direction.RIGHT && !level.isWall(col + 1, row)) canTurn = true;
                if (this.nextDirection === Direction.UP && !level.isWall(col, row - 1)) canTurn = true;
                if (this.nextDirection === Direction.DOWN && !level.isWall(col, row + 1)) canTurn = true;

                if (canTurn) {
                    this.direction = this.nextDirection;
                    // Snap to axis to prevent drifting
                    if (this.direction === Direction.UP || this.direction === Direction.DOWN) {
                        this.x = col * ACTUAL_TILE_SIZE;
                    } else {
                        this.y = row * ACTUAL_TILE_SIZE;
                    }
                }
            }
        }

        // Move
        const speed = this.speed * timeScale;

        // Check collision ahead
        const centerX = this.x + ACTUAL_TILE_SIZE / 2;
        const centerY = this.y + ACTUAL_TILE_SIZE / 2;
        const col = Math.floor(centerX / ACTUAL_TILE_SIZE);
        const row = Math.floor(centerY / ACTUAL_TILE_SIZE);

        if (this.direction === Direction.LEFT) {
            if (!level.isWall(col - 1, row) || centerX - (col * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2) > 0) {
                this.x -= speed;
                this.rotation = Math.PI;
            } else {
                // Snap to wall
                this.x = col * ACTUAL_TILE_SIZE;
            }
        } else if (this.direction === Direction.RIGHT) {
            if (!level.isWall(col + 1, row) || (col * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2) - centerX > 0) {
                this.x += speed;
                this.rotation = 0;
            } else {
                this.x = col * ACTUAL_TILE_SIZE;
            }
        } else if (this.direction === Direction.UP) {
            if (!level.isWall(col, row - 1) || centerY - (row * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2) > 0) {
                this.y -= speed;
                this.rotation = -Math.PI / 2;
            } else {
                this.y = row * ACTUAL_TILE_SIZE;
            }
        } else if (this.direction === Direction.DOWN) {
            if (!level.isWall(col, row + 1) || (row * ACTUAL_TILE_SIZE + ACTUAL_TILE_SIZE / 2) - centerY > 0) {
                this.y += speed;
                this.rotation = Math.PI / 2;
            } else {
                this.y = row * ACTUAL_TILE_SIZE;
            }
        }

        // Eat pellets
        const eatenItem = level.removePellet(col, row);

        // Wrap around
        if (this.x < -ACTUAL_TILE_SIZE) this.x = level.getCols() * ACTUAL_TILE_SIZE;
        if (this.x > level.getCols() * ACTUAL_TILE_SIZE) this.x = -ACTUAL_TILE_SIZE;

        return eatenItem;
    }

    updateDeath(deltaTime: number): boolean {
        // Return true when animation is done
        const timeScale = deltaTime / TARGET_FRAME_TIME;
        this.deathProgress += 0.015 * timeScale;

        if (this.deathProgress >= 1) {
            this.deathProgress = 1;
            return true;
        }
        return false;
    }

    draw(ctx: CanvasRenderingContext2D) {
        const centerX = this.x + ACTUAL_TILE_SIZE / 2;
        const centerY = this.y + ACTUAL_TILE_SIZE / 2;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);

        ctx.fillStyle = COLORS.PACMAN;
        ctx.beginPath();

        if (this.deathProgress > 0) {
            // Death animation: mouth opens until it consumes the whole circle
            // Start from current mouth open state? Or just force a specific animation?
            // Classic: mouth opens wider and wider until circle is gone.
            // Angle: 0 to PI
            const angle = this.deathProgress * Math.PI;
            ctx.arc(0, 0, ACTUAL_TILE_SIZE / 2 - 2, angle, Math.PI * 2 - angle);
        } else {
            ctx.arc(0, 0, ACTUAL_TILE_SIZE / 2 - 2, this.mouthOpen * Math.PI, (2 - this.mouthOpen) * Math.PI);
        }

        ctx.lineTo(0, 0);
        ctx.fill();

        ctx.restore();
    }

    public setNextDirection(dir: Direction) {
        this.nextDirection = dir;
    }
}
