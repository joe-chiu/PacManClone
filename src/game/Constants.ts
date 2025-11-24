export const TILE_SIZE = 24; // Adjusted for better screen fit
export const SCALE = 1;
export const ACTUAL_TILE_SIZE = TILE_SIZE * SCALE;

export const COLS = 28;
export const ROWS = 31;

export const CANVAS_WIDTH = COLS * ACTUAL_TILE_SIZE;
export const CANVAS_HEIGHT = ROWS * ACTUAL_TILE_SIZE;

export const FPS = 60;
export const TARGET_FRAME_TIME = 1000 / FPS;

export const PACMAN_START_X = 13;
export const PACMAN_START_Y = 21;

export const GHOST_SPEED = 1.4;

export const BLINKY_START_X = 13;
export const BLINKY_START_Y = 11;

export const PINKY_START_X = 13;
export const PINKY_START_Y = 13;

export const INKY_START_X = 11;
export const INKY_START_Y = 13;

export const CLYDE_START_X = 15;
export const CLYDE_START_Y = 13;
export const CLYDE_SHY_DISTANCE = 8;
export const CLYDE_SCATTER_X = 0;
export const CLYDE_SCATTER_Y = 31;

export const FRUIT_SPAWN_INTERVAL = 15000;
export const FRUIT_DURATION = 10000;
export const FRUIT_MIN_SCORE = 100;
export const FRUIT_SCORE_MULTIPLIER = 5;

export const GHOST_EAT_SCORE = 200;
export const FRIGHTENED_DURATION = 10000;

export const GHOST_HOUSE_CENTER_X = 13;
export const GHOST_HOUSE_CENTER_Y = 14;

export const COLORS = {
    PACMAN: '#FFFF00',
    BLINKY: '#FF0000',
    PINKY: '#FFB8FF',
    INKY: '#00FFFF',
    CLYDE: '#FFB852',
    WALL: '#2121DE', // Classic blue
    PELLET: '#FFB8AE',
    POWER_PELLET: '#FFB8AE',
    GATE: '#FFB8FF', // Pink gate for ghost house
    BACKGROUND: '#000000'
};

export const UI_TEXT = {
    SCORE_LABEL: 'SCORE: ',
    LIVES_LABEL: 'LIVES: ',
    GAME_OVER_TEXT: 'GAME OVER',
    WIN_TEXT: 'YOU WIN!',
    START_TEXT: 'CLICK TO START'
};

export enum Direction {
    NONE,
    UP,
    DOWN,
    LEFT,
    RIGHT
}

export enum GameState {
    START_SCREEN,
    PLAYING,
    DYING,
    GAME_OVER,
    WIN
}
