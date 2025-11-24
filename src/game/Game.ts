import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, Direction, ACTUAL_TILE_SIZE, UI_TEXT, GameState, PACMAN_START_X, PACMAN_START_Y, BLINKY_START_X, BLINKY_START_Y, PINKY_START_X, PINKY_START_Y, INKY_START_X, INKY_START_Y, CLYDE_START_X, CLYDE_START_Y, FRUIT_SPAWN_INTERVAL, FRUIT_DURATION, FRUIT_MIN_SCORE, FRUIT_SCORE_MULTIPLIER, GHOST_EAT_SCORE, FRIGHTENED_DURATION, GHOST_HOUSE_CENTER_X, GHOST_HOUSE_CENTER_Y } from './Constants';
import { InputHandler } from './Input';
import { Level } from './Level';
import { Pacman } from './Pacman';
import { Ghost, Blinky, Pinky, Inky, Clyde, GhostState } from './Ghost';
import { AudioController } from './Audio';

export class Game {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private lastTime: number = 0;
    private input: InputHandler;
    private level: Level;
    private pacman: Pacman;
    private ghosts: Ghost[] = [];
    private audio: AudioController;

    private score: number = 0;
    private lives: number = 3;
    private scoreElement: HTMLElement;
    private livesElement: HTMLElement;
    private gameOverElement: HTMLElement;
    private winElement: HTMLElement;
    private startScreenElement: HTMLElement;

    private frightenedTimer: number = 0;
    private gameState: GameState = GameState.START_SCREEN;

    // Fruit logic
    private fruitActive: boolean = false;
    private fruitTimer: number = 0;
    private fruitX: number = 12 * ACTUAL_TILE_SIZE; // Col 12 (valid path)
    private fruitY: number = 20 * ACTUAL_TILE_SIZE; // Row 20
    private fruitScore: number = 100;

    constructor() {
        this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        this.ctx = this.canvas.getContext('2d')!;
        this.scoreElement = document.getElementById('score')!;
        this.livesElement = document.getElementById('lives')!;
        this.gameOverElement = document.getElementById('game-over')!;
        this.winElement = document.getElementById('win-screen')!;
        this.startScreenElement = document.getElementById('start-screen')!;

        // Initialize UI Text
        this.scoreElement.innerText = `${UI_TEXT.SCORE_LABEL}${this.score}`;
        this.livesElement.innerText = `${UI_TEXT.LIVES_LABEL}${this.lives}`;
        this.gameOverElement.innerText = UI_TEXT.GAME_OVER_TEXT;
        this.winElement.innerText = UI_TEXT.WIN_TEXT;
        this.startScreenElement.innerText = UI_TEXT.START_TEXT;

        this.input = new InputHandler();
        this.level = new Level();
        this.audio = new AudioController();

        // Start position (Corrected to row 21 for Pacman)
        this.pacman = new Pacman(PACMAN_START_X, PACMAN_START_Y);

        const blinky = new Blinky();
        const pinky = new Pinky();
        const inky = new Inky();
        const clyde = new Clyde();

        // Set initial state for house ghosts
        pinky.state = GhostState.EXITING_HOUSE;
        inky.state = GhostState.EXITING_HOUSE;
        clyde.state = GhostState.EXITING_HOUSE;

        this.ghosts.push(blinky);
        this.ghosts.push(pinky);
        this.ghosts.push(inky);
        this.ghosts.push(clyde);

        // Resume audio context on user interaction
        window.addEventListener('keydown', () => {
            if (this.gameState === GameState.START_SCREEN) {
                this.resetGame();
            }
        });

        this.init();
    }

    private enterState(newState: GameState) {
        this.gameState = newState;

        // Hide all screens by default, show specific ones in switch
        this.gameOverElement.classList.add('hidden');
        this.winElement.classList.add('hidden');
        this.startScreenElement.classList.add('hidden');

        switch (newState) {
            case GameState.START_SCREEN:
                this.startScreenElement.classList.remove('hidden');
                break;
            case GameState.PLAYING:
                this.audio.resume();
                break;
            case GameState.DYING:
                this.audio.playDeath();
                break;
            case GameState.GAME_OVER:
                this.gameOverElement.classList.remove('hidden');
                break;
            case GameState.WIN:
                this.winElement.classList.remove('hidden');
                break;
        }
    }

    private init() {
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;

        // Start game loop
        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    private resetGame() {
        this.audio.playGameStart();
        this.enterState(GameState.PLAYING);
        this.score = 0;
        this.lives = 3;
        this.level = new Level(); // Reset pellets
        this.frightenedTimer = 0;
        this.fruitActive = false;
        this.fruitTimer = 0;

        // Reset UI
        this.scoreElement.innerText = `${UI_TEXT.SCORE_LABEL}${this.score}`;
        this.livesElement.innerText = `${UI_TEXT.LIVES_LABEL}${this.lives}`;

        this.resetPositions();
    }

    private resetPositions() {
        // Reset Pacman
        this.pacman.x = PACMAN_START_X * ACTUAL_TILE_SIZE;
        this.pacman.y = PACMAN_START_Y * ACTUAL_TILE_SIZE;
        this.pacman.direction = Direction.RIGHT;
        this.pacman.nextDirection = Direction.RIGHT;
        this.pacman.deathProgress = 0; // Reset animation

        // Reset Ghosts
        this.ghosts.forEach((g, idx) => {
            if (idx === 0) { // Blinky
                g.x = BLINKY_START_X * ACTUAL_TILE_SIZE;
                g.y = BLINKY_START_Y * ACTUAL_TILE_SIZE;
            } else if (idx === 1) { // Pinky
                g.x = PINKY_START_X * ACTUAL_TILE_SIZE;
                g.y = PINKY_START_Y * ACTUAL_TILE_SIZE;
                g.state = GhostState.EXITING_HOUSE;
            } else if (idx === 2) { // Inky
                g.x = INKY_START_X * ACTUAL_TILE_SIZE;
                g.y = INKY_START_Y * ACTUAL_TILE_SIZE;
                g.state = GhostState.EXITING_HOUSE;
            } else { // Clyde
                g.x = CLYDE_START_X * ACTUAL_TILE_SIZE;
                g.y = CLYDE_START_Y * ACTUAL_TILE_SIZE;
                g.state = GhostState.EXITING_HOUSE;
            }
            if (idx === 0) g.state = GhostState.SCATTER;
        });
    }

    private gameLoop(timestamp: number) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.update(deltaTime);
        this.draw();

        requestAnimationFrame((ts) => this.gameLoop(ts));
    }

    private update(deltaTime: number) {
        if (this.gameState === GameState.DYING) {
            const finished = this.pacman.updateDeath(deltaTime);
            if (finished) {
                this.lives--;
                this.livesElement.innerText = `${UI_TEXT.LIVES_LABEL}${this.lives}`;

                if (this.lives <= 0) {
                    this.enterState(GameState.GAME_OVER);
                } else {
                    this.enterState(GameState.PLAYING);
                    this.resetPositions();
                }
            }
            return;
        }

        if (this.gameState !== GameState.PLAYING) return;

        const dir = this.input.getDirection();
        if (dir !== Direction.NONE) {
            this.pacman.setNextDirection(dir);
        }

        const eatenItem = this.pacman.update(deltaTime, this.level);
        if (eatenItem === 2) { // Pellet
            this.score += 10;
            this.scoreElement.innerText = `${UI_TEXT.SCORE_LABEL}${this.score}`;
            this.audio.playWaka();
        } else if (eatenItem === 3) { // Power Pellet
            this.score += 50;
            this.scoreElement.innerText = `${UI_TEXT.SCORE_LABEL}${this.score}`;
            this.frightenedTimer = FRIGHTENED_DURATION;
            this.ghosts.forEach(g => g.state = GhostState.FRIGHTENED);
        }

        // Check Win Condition
        if (this.level.getPelletCount() === 0) {
            this.enterState(GameState.WIN);
        }

        // Fruit Spawning (simple timer based)
        if (!this.fruitActive) {
            this.fruitTimer += deltaTime;
            if (this.fruitTimer > FRUIT_SPAWN_INTERVAL) { // Spawn every 15s
                this.fruitActive = true;
                this.fruitTimer = 0;
                this.fruitScore = Math.floor(Math.random() * FRUIT_SCORE_MULTIPLIER + 1) * FRUIT_MIN_SCORE; // Random score 100-500
            }
        } else {
            this.fruitTimer += deltaTime;
            if (this.fruitTimer > FRUIT_DURATION) { // Despawn after 10s
                this.fruitActive = false;
                this.fruitTimer = 0;
            }

            // Check fruit collision
            const dist = Math.sqrt(Math.pow(this.pacman.x - this.fruitX, 2) + Math.pow(this.pacman.y - this.fruitY, 2));
            if (dist < ACTUAL_TILE_SIZE) {
                this.score += this.fruitScore;
                this.scoreElement.innerText = `${UI_TEXT.SCORE_LABEL}${this.score}`;
                this.fruitActive = false;
                this.fruitTimer = 0;
                this.audio.playEatGhost(); // Reuse sound for now
            }
        }

        if (this.frightenedTimer > 0) {
            this.frightenedTimer -= deltaTime;
            if (this.frightenedTimer <= 0) {
                this.ghosts.forEach(g => {
                    if (g.state === GhostState.FRIGHTENED) g.state = GhostState.SCATTER;
                });
            }
        }

        const blinky = this.ghosts[0];
        this.ghosts.forEach((ghost, _index) => {
            ghost.update(deltaTime, this.level, this.pacman, blinky);

            // Collision Detection
            const dist = Math.sqrt(Math.pow(this.pacman.x - ghost.x, 2) + Math.pow(this.pacman.y - ghost.y, 2));
            if (dist < ACTUAL_TILE_SIZE) { // Collision
                if (ghost.state === GhostState.FRIGHTENED) {
                    // Eat ghost
                    ghost.state = GhostState.EATEN;
                    this.score += GHOST_EAT_SCORE;
                    this.scoreElement.innerText = `${UI_TEXT.SCORE_LABEL}${this.score}`;
                    this.audio.playEatGhost();

                    // Send ghost home (simplified)
                    ghost.x = GHOST_HOUSE_CENTER_X * ACTUAL_TILE_SIZE;
                    ghost.y = GHOST_HOUSE_CENTER_Y * ACTUAL_TILE_SIZE;
                    ghost.state = GhostState.SCATTER; // Reset to SCATTER
                } else if (ghost.state !== GhostState.EATEN) {

                    // Game Over / Death
                    console.log("Collision with ghost!");
                    this.enterState(GameState.DYING);
                }
            }
        });
    }

    private draw() {
        // Clear screen
        this.ctx.fillStyle = COLORS.BACKGROUND;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.level.draw(this.ctx);

        // Draw Fruit
        if (this.fruitActive) {
            this.ctx.fillStyle = 'red'; // Cherry-ish
            this.ctx.beginPath();
            this.ctx.arc(this.fruitX + ACTUAL_TILE_SIZE / 2, this.fruitY + ACTUAL_TILE_SIZE / 2, 5, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.pacman.draw(this.ctx);
        this.ghosts.forEach(ghost => ghost.draw(this.ctx));
    }
}
