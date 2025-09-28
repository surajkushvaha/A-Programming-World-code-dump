enum KEYENUM {
    UP = 'ArrowUp',
    DOWN = 'ArrowDown',
    RIGHT = 'ArrowRight',
    LEFT = 'ArrowLeft',
    SPACE = 'Space'
}

enum DIRECTION {
    UP = 'up',
    DOWN = 'down',
    RIGHT = 'right',
    LEFT = 'left'
}

interface SnakeBlock {
    x: number,
    y: number,
    direction: DIRECTION,
}

interface SnakeState {
    body: SnakeBlock[],
    foodPosition: { x: number, y: number },
    direction: DIRECTION,
    position: { x: number, y: number },
    length: number
}

interface GridOption {
    ctx: CanvasRenderingContext2D,
    colWidth: number,
    colHeight: number,
    canvasWidth: number,
    canvasHeight: number,
    lineWidth: number,
    color: string,
    fill?: boolean
}

let currentSnakeState: SnakeState = {
    body: [],
    direction: DIRECTION.RIGHT,
    foodPosition: { x: 0, y: 0 },
    length: 1,
    position: { x: 0, y: 0 }
};
let score = 0;
let highscore = 0;
const canvasDiv: HTMLElement | null = document.getElementById('gamediv');
const canvas: HTMLCanvasElement = document.createElement('canvas');
canvasDiv?.appendChild(canvas);
const ctx = canvas.getContext('2d');
const colHeight = 20;
const colWidth = 20;
const snakesizex = 1;
const canvasWidth = canvas.width = 500;
const canvasHeight = canvas.height = 500;
let isGameOver = false;
canvas.style.border = '3px solid red';
canvas.tabIndex = 0;
let lasttime = 0;
let animationId: number | null = null;
let renderSpeed = 100;

const canvasUnderLay = document.createElement('canvas');
const ctxUnderLay = canvasUnderLay.getContext('2d')!;
canvasUnderLay.width = canvasWidth;
canvasUnderLay.height = canvasHeight;
drawGrid({ ctx: ctxUnderLay, colWidth, colHeight, canvasWidth, canvasHeight, lineWidth: 0.1, color: 'black' });
canvas.addEventListener('keydown', handleSnake);

function updatScore() {
    score++;
    if (score > highscore) {
        highscore = score;
        (document.getElementById('highscore') as HTMLInputElement).value = score.toString();;
    }
    (document.getElementById('score') as HTMLInputElement).value = score.toString();;
}

function drawGrid(option: GridOption) {
    option.ctx.strokeStyle = option.color;
    option.ctx.lineWidth = option.lineWidth;
    for (let y = 0; y < option.canvasHeight; y += option.colHeight) {
        option.ctx.beginPath();
        option.ctx.moveTo(0, y);
        option.ctx.lineTo(option.canvasWidth, y);
        option.ctx.stroke();
    }
    for (let x = 0; x < option.canvasWidth; x += option.colWidth) {
        option.ctx.beginPath();
        option.ctx.moveTo(x, 0);
        option.ctx.lineTo(x, option.canvasHeight);
        option.ctx.stroke();
    }
}

function gameLoop(currenttime: number = 0) {
    if (isGameOver || !ctx) {
        animationId && cancelAnimationFrame(animationId);
        animationId = null;
        gameOver();
        return;
    };
    if (!animationId) return;
    if (currenttime - lasttime > renderSpeed) {
        moveSnake();
        drawSnake(ctx);
        lasttime = currenttime;
    }
    animationId = requestAnimationFrame(gameLoop)
}

function startingGameLoop() {
    if (animationId || !ctx) return;
    isGameOver = false;
    score = 0;
    ctx.drawImage(canvasUnderLay, 0, 0);
    spawnSnake(ctx);
    spawnFood(ctx);
    animationId = requestAnimationFrame(gameLoop)
}

function getRandomCords() {
    return Math.floor(Math.random() * (canvasWidth / colWidth)) * colWidth;
}

function spawnFood(ctx: CanvasRenderingContext2D) {
    let spawnPointX: number, spawnPointY: number;
    do {
        spawnPointX = getRandomCords();
        spawnPointY = getRandomCords();
    } while (currentSnakeState.body.some(b => b.x === spawnPointX && b.y === spawnPointY));

    // ctx.fillStyle = 'black';
    // ctx.fillRect(spawnPointX, spawnPointY, colWidth, colHeight);
    currentSnakeState.foodPosition = { x: spawnPointX, y: spawnPointY };
    ctx.fillStyle = 'orange';
    ctx.fillRect(currentSnakeState.foodPosition.x, currentSnakeState.foodPosition.y, colWidth, colHeight); // Draw the food
}

function spawnSnake(ctx: CanvasRenderingContext2D) {
    const spawnPointX = getRandomCords();
    const spawnPointY = getRandomCords();
    ctx.fillStyle = 'red';
    ctx.fillRect(spawnPointX, spawnPointY, colWidth, colHeight);
    currentSnakeState.position = { x: spawnPointX, y: spawnPointY };
    currentSnakeState.direction = DIRECTION.RIGHT; // Default direction
    currentSnakeState.length = 1; // Initial length of the snake
    currentSnakeState.body = [{ x: spawnPointX, y: spawnPointY, direction: DIRECTION.RIGHT }];
}

function handleSnake(e: KeyboardEvent) {
    e.preventDefault();
    e.stopPropagation();
    switch (e.code) {
        case KEYENUM.UP:
            if (currentSnakeState.direction !== DIRECTION.DOWN) currentSnakeState.direction = DIRECTION.UP;
            break;
        case KEYENUM.DOWN:
            if (currentSnakeState.direction !== DIRECTION.UP) currentSnakeState.direction = DIRECTION.DOWN;
            break;
        case KEYENUM.LEFT:
            if (currentSnakeState.direction !== DIRECTION.RIGHT) currentSnakeState.direction = DIRECTION.LEFT;
            break;
        case KEYENUM.RIGHT:
            if (currentSnakeState.direction !== DIRECTION.LEFT) currentSnakeState.direction = DIRECTION.RIGHT;
            break;
        case KEYENUM.SPACE:
            startingGameLoop();
            break;
    }
}
function gameOver() {
    if (isGameOver) return;
    isGameOver = true;
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    if (ctx) {
        // ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.beginPath();
        const text = `Game Over! Press Space to Restart the Game`;
        ctx.font = '24px Arial';
        ctx.fillStyle = 'black';
        ctx.textAlign = 'center';    // Horizontal alignment
        ctx.textBaseline = 'middle'; // Vertical alignment
        ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);
    }

}
function moveSnake() {
    if (!ctx) return;
    const head = { ...currentSnakeState.position, direction: currentSnakeState.direction };
    const snakePixelSize = colWidth * snakesizex; // or just set snakeSize = 20
    switch (currentSnakeState.direction) {
        case DIRECTION.UP: head.y -= snakePixelSize; break;
        case DIRECTION.DOWN: head.y += snakePixelSize; break;
        case DIRECTION.LEFT: head.x -= snakePixelSize; break;
        case DIRECTION.RIGHT: head.x += snakePixelSize; break;
    }
    if (head.x < 0 || head.y < 0 || head.x + snakePixelSize > canvasWidth || head.y + snakePixelSize > canvasHeight) {
        gameOver();
        return;
    }
    if (currentSnakeState.body.some(b => b.x === head.x && b.y === head.y)) {
        gameOver();
        return;
    }
    currentSnakeState.position.x = head.x;
    currentSnakeState.position.y = head.y;

    if (currentSnakeState.foodPosition.x === head.x && currentSnakeState.foodPosition.y === head.y) {
        eatFood()
    }
    currentSnakeState.body.unshift(head);
    if (currentSnakeState.body.length > currentSnakeState.length) {
        currentSnakeState.body.pop();
    }
    updateSnakeBody();
}
function eatFood() {
    if (ctx && currentSnakeState.body.length > 0) {
        spawnFood(ctx);
        updatScore();
        const snakePixelSize = colWidth * snakesizex;
        const lastBlock: SnakeBlock = currentSnakeState.body[currentSnakeState.body.length - 1]!;
        let newBlock = {
            x: 0,
            y: 0,
            direction: DIRECTION.RIGHT
        }
        switch (lastBlock?.direction) {
            case DIRECTION.UP: {
                newBlock.x = lastBlock.x;
                newBlock.y = lastBlock.y + snakePixelSize;
                break
            };
            case DIRECTION.DOWN: {
                newBlock.x = lastBlock.x;
                newBlock.y = lastBlock.y - snakePixelSize;
                break
            };
            case DIRECTION.LEFT: {
                newBlock.x = lastBlock.x + snakePixelSize;
                newBlock.y = lastBlock.y;
                break
            };
            case DIRECTION.RIGHT: {
                newBlock.x = lastBlock.x - snakePixelSize;
                newBlock.y = lastBlock.y;
                break
            };
        }

        newBlock.direction = lastBlock.direction!;
        currentSnakeState.body.push(newBlock); // actually grow
        currentSnakeState.length++;
    }
}
function drawSnake(ctx: CanvasRenderingContext2D) {
    if (isGameOver) return;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(canvasUnderLay, 0, 0);
    ctx.fillStyle = 'orange';
    ctx.fillRect(currentSnakeState.foodPosition.x, currentSnakeState.foodPosition.y, colWidth, colHeight); // Draw the food
    currentSnakeState.body.forEach((segment, index) => {
        ctx.fillStyle = index ? 'blue' : 'red';
        ctx.fillRect(segment.x, segment.y, colWidth * snakesizex, colHeight * snakesizex);
    });
}
function updateSnakeBody() {
    for (let i = 1; i < currentSnakeState.body.length; i++) {
        const prev = currentSnakeState.body[i - 1];
        const curr = currentSnakeState.body[i];
        if (curr && prev)
            curr.direction = prev.direction;
    }
}