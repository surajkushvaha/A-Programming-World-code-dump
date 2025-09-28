var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var KEYENUM;
(function (KEYENUM) {
    KEYENUM["UP"] = "ArrowUp";
    KEYENUM["DOWN"] = "ArrowDown";
    KEYENUM["RIGHT"] = "ArrowRight";
    KEYENUM["LEFT"] = "ArrowLeft";
    KEYENUM["SPACE"] = "Space";
})(KEYENUM || (KEYENUM = {}));
var DIRECTION;
(function (DIRECTION) {
    DIRECTION["UP"] = "up";
    DIRECTION["DOWN"] = "down";
    DIRECTION["RIGHT"] = "right";
    DIRECTION["LEFT"] = "left";
})(DIRECTION || (DIRECTION = {}));
var currentSnakeState = {
    body: [],
    direction: DIRECTION.RIGHT,
    foodPosition: { x: 0, y: 0 },
    length: 1,
    position: { x: 0, y: 0 }
};
var score = 0;
var highscore = 0;
var canvasDiv = document.getElementById('gamediv');
var canvas = document.createElement('canvas');
canvasDiv === null || canvasDiv === void 0 ? void 0 : canvasDiv.appendChild(canvas);
var ctx = canvas.getContext('2d');
var colHeight = 20;
var colWidth = 20;
var snakesizex = 1;
var canvasWidth = canvas.width = 500;
var canvasHeight = canvas.height = 500;
var isGameOver = false;
canvas.style.border = '3px solid red';
canvas.tabIndex = 0;
var lasttime = 0;
var animationId = null;
var renderSpeed = 100;
var canvasUnderLay = document.createElement('canvas');
var ctxUnderLay = canvasUnderLay.getContext('2d');
canvasUnderLay.width = canvasWidth;
canvasUnderLay.height = canvasHeight;
drawGrid({ ctx: ctxUnderLay, colWidth: colWidth, colHeight: colHeight, canvasWidth: canvasWidth, canvasHeight: canvasHeight, lineWidth: 0.1, color: 'black' });
canvas.addEventListener('keydown', handleSnake);
function updatScore() {
    score++;
    if (score > highscore) {
        highscore = score;
        document.getElementById('highscore').value = score.toString();
        ;
    }
    document.getElementById('score').value = score.toString();
    ;
}
function drawGrid(option) {
    option.ctx.strokeStyle = option.color;
    option.ctx.lineWidth = option.lineWidth;
    for (var y = 0; y < option.canvasHeight; y += option.colHeight) {
        option.ctx.beginPath();
        option.ctx.moveTo(0, y);
        option.ctx.lineTo(option.canvasWidth, y);
        option.ctx.stroke();
    }
    for (var x = 0; x < option.canvasWidth; x += option.colWidth) {
        option.ctx.beginPath();
        option.ctx.moveTo(x, 0);
        option.ctx.lineTo(x, option.canvasHeight);
        option.ctx.stroke();
    }
}
function gameLoop(currenttime) {
    if (currenttime === void 0) { currenttime = 0; }
    if (isGameOver || !ctx) {
        animationId && cancelAnimationFrame(animationId);
        animationId = null;
        gameOver();
        return;
    }
    ;
    if (!animationId)
        return;
    if (currenttime - lasttime > renderSpeed) {
        moveSnake();
        drawSnake(ctx);
        lasttime = currenttime;
    }
    animationId = requestAnimationFrame(gameLoop);
}
function startingGameLoop() {
    if (animationId || !ctx)
        return;
    isGameOver = false;
    score = 0;
    ctx.drawImage(canvasUnderLay, 0, 0);
    spawnSnake(ctx);
    spawnFood(ctx);
    animationId = requestAnimationFrame(gameLoop);
}
function getRandomCords() {
    return Math.floor(Math.random() * (canvasWidth / colWidth)) * colWidth;
}
function spawnFood(ctx) {
    var spawnPointX, spawnPointY;
    do {
        spawnPointX = getRandomCords();
        spawnPointY = getRandomCords();
    } while (currentSnakeState.body.some(function (b) { return b.x === spawnPointX && b.y === spawnPointY; }));
    // ctx.fillStyle = 'black';
    // ctx.fillRect(spawnPointX, spawnPointY, colWidth, colHeight);
    currentSnakeState.foodPosition = { x: spawnPointX, y: spawnPointY };
    ctx.fillStyle = 'orange';
    ctx.fillRect(currentSnakeState.foodPosition.x, currentSnakeState.foodPosition.y, colWidth, colHeight); // Draw the food
}
function spawnSnake(ctx) {
    var spawnPointX = getRandomCords();
    var spawnPointY = getRandomCords();
    ctx.fillStyle = 'red';
    ctx.fillRect(spawnPointX, spawnPointY, colWidth, colHeight);
    currentSnakeState.position = { x: spawnPointX, y: spawnPointY };
    currentSnakeState.direction = DIRECTION.RIGHT; // Default direction
    currentSnakeState.length = 1; // Initial length of the snake
    currentSnakeState.body = [{ x: spawnPointX, y: spawnPointY, direction: DIRECTION.RIGHT }];
}
function handleSnake(e) {
    e.preventDefault();
    e.stopPropagation();
    switch (e.code) {
        case KEYENUM.UP:
            if (currentSnakeState.direction !== DIRECTION.DOWN)
                currentSnakeState.direction = DIRECTION.UP;
            break;
        case KEYENUM.DOWN:
            if (currentSnakeState.direction !== DIRECTION.UP)
                currentSnakeState.direction = DIRECTION.DOWN;
            break;
        case KEYENUM.LEFT:
            if (currentSnakeState.direction !== DIRECTION.RIGHT)
                currentSnakeState.direction = DIRECTION.LEFT;
            break;
        case KEYENUM.RIGHT:
            if (currentSnakeState.direction !== DIRECTION.LEFT)
                currentSnakeState.direction = DIRECTION.RIGHT;
            break;
        case KEYENUM.SPACE:
            startingGameLoop();
            break;
    }
}
function gameOver() {
    if (isGameOver)
        return;
    isGameOver = true;
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    if (ctx) {
        // ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.beginPath();
        var text = "Game Over! Press Space to Restart the Game";
        ctx.font = '24px Arial';
        ctx.fillStyle = 'black';
        ctx.textAlign = 'center'; // Horizontal alignment
        ctx.textBaseline = 'middle'; // Vertical alignment
        ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);
    }
}
function moveSnake() {
    if (!ctx)
        return;
    var head = __assign(__assign({}, currentSnakeState.position), { direction: currentSnakeState.direction });
    var snakePixelSize = colWidth * snakesizex; // or just set snakeSize = 20
    switch (currentSnakeState.direction) {
        case DIRECTION.UP:
            head.y -= snakePixelSize;
            break;
        case DIRECTION.DOWN:
            head.y += snakePixelSize;
            break;
        case DIRECTION.LEFT:
            head.x -= snakePixelSize;
            break;
        case DIRECTION.RIGHT:
            head.x += snakePixelSize;
            break;
    }
    if (head.x < 0 || head.y < 0 || head.x + snakePixelSize > canvasWidth || head.y + snakePixelSize > canvasHeight) {
        gameOver();
        return;
    }
    if (currentSnakeState.body.some(function (b) { return b.x === head.x && b.y === head.y; })) {
        gameOver();
        return;
    }
    currentSnakeState.position.x = head.x;
    currentSnakeState.position.y = head.y;
    if (currentSnakeState.foodPosition.x === head.x && currentSnakeState.foodPosition.y === head.y) {
        eatFood();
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
        var snakePixelSize = colWidth * snakesizex;
        var lastBlock = currentSnakeState.body[currentSnakeState.body.length - 1];
        var newBlock = {
            x: 0,
            y: 0,
            direction: DIRECTION.RIGHT
        };
        switch (lastBlock === null || lastBlock === void 0 ? void 0 : lastBlock.direction) {
            case DIRECTION.UP:
                {
                    newBlock.x = lastBlock.x;
                    newBlock.y = lastBlock.y + snakePixelSize;
                    break;
                }
                ;
            case DIRECTION.DOWN:
                {
                    newBlock.x = lastBlock.x;
                    newBlock.y = lastBlock.y - snakePixelSize;
                    break;
                }
                ;
            case DIRECTION.LEFT:
                {
                    newBlock.x = lastBlock.x + snakePixelSize;
                    newBlock.y = lastBlock.y;
                    break;
                }
                ;
            case DIRECTION.RIGHT:
                {
                    newBlock.x = lastBlock.x - snakePixelSize;
                    newBlock.y = lastBlock.y;
                    break;
                }
                ;
        }
        newBlock.direction = lastBlock.direction;
        currentSnakeState.body.push(newBlock); // actually grow
        currentSnakeState.length++;
    }
}
function drawSnake(ctx) {
    if (isGameOver)
        return;
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.drawImage(canvasUnderLay, 0, 0);
    ctx.fillStyle = 'orange';
    ctx.fillRect(currentSnakeState.foodPosition.x, currentSnakeState.foodPosition.y, colWidth, colHeight); // Draw the food
    currentSnakeState.body.forEach(function (segment, index) {
        ctx.fillStyle = index ? 'blue' : 'red';
        ctx.fillRect(segment.x, segment.y, colWidth * snakesizex, colHeight * snakesizex);
    });
}
function updateSnakeBody() {
    for (var i = 1; i < currentSnakeState.body.length; i++) {
        var prev = currentSnakeState.body[i - 1];
        var curr = currentSnakeState.body[i];
        if (curr && prev)
            curr.direction = prev.direction;
    }
}
