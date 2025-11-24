import { Direction } from './Constants';

export class InputHandler {
    private queuedKey: Direction = Direction.NONE;

    constructor() {
        window.addEventListener('keydown', (e) => {
            switch (e.code) {
                case 'ArrowUp':
                case 'KeyW':
                    this.queuedKey = Direction.UP;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    this.queuedKey = Direction.DOWN;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    this.queuedKey = Direction.LEFT;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    this.queuedKey = Direction.RIGHT;
                    break;
            }
        });
    }

    public getDirection(): Direction {
        return this.queuedKey;
    }

    public reset() {
        this.queuedKey = Direction.NONE;
    }
}
