const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gameScreen = document.getElementById('game-screen');
const giftScreen = document.getElementById('gift-screen');

const itemsRevealScreen = document.getElementById('items-reveal-screen'); 
const finalLetterScreen = document.getElementById('final-letter-screen');
const scoreDisplay = document.getElementById('score');
const startBtn = document.getElementById('start-btn');

let score = 0;
let isPlaying = false;
let animationId;
let items = []; 
let spawnRate = 60;
let frames = 0;

const winningScore = 15;

const playerImg = new Image();
playerImg.src = 'img/basket.png';

const goodItemsList = ['balloon.png', 'cake.png', 'cupcake.png', 'decul.png', 'hat.png'];
const badItemsList = ['bomb.png', 'emyu.png', 'rock.png'];

const player = {
    x: canvas.width / 2 - 40,
    y: canvas.height - 100,
    width: 80,
    height: 80,
    speed: 5
};

function resizeCanvas() {
    canvas.width = window.innerWidth > 600 ? 600 : window.innerWidth * 0.95;
    canvas.height = window.innerHeight * 0.7;
    player.y = canvas.height - 90;
}
resizeCanvas();

function movePlayer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    
    player.x = relativeX - player.width / 2;

    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}

canvas.addEventListener('mousemove', (e) => {
    if (isPlaying) movePlayer(e.clientX);
});

canvas.addEventListener('touchmove', (e) => {
    if (isPlaying) {
        e.preventDefault(); 
        movePlayer(e.touches[0].clientX);
    }
}, { passive: false });


class Item {
    constructor() {
        this.isBad = Math.random() < 0.3; 
        
        const list = this.isBad ? badItemsList : goodItemsList;
        const randomSrc = list[Math.floor(Math.random() * list.length)];
        
        this.img = new Image();
        this.img.src = 'img/' + randomSrc;
        
        this.width = 50;
        this.height = 50;
        
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -50; 
        
        this.speed = Math.random() * 3 + 3;
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }
}

function startGame() {
    document.getElementById('start-overlay').style.display = 'none';
    document.getElementById('gameCanvas').style.display = 'block';
    document.getElementById('ui-layer').style.display = 'block';
    
    score = 0;
    scoreDisplay.innerText = score;
    items = [];
    isPlaying = true;
    
    resizeCanvas(); 
    animate();
}

function updateGame() {
    frames++;

    if (frames % spawnRate === 0) {
        items.push(new Item());
        if (spawnRate > 20) spawnRate--; 
    }

    for (let i = 0; i < items.length; i++) {
        items[i].update();
        items[i].draw();

        if (
            items[i].x < player.x + player.width &&
            items[i].x + items[i].width > player.x &&
            items[i].y < player.y + player.height &&
            items[i].y + items[i].height > player.y
        ) {

            if (items[i].isBad) {
                score = Math.max(0, score - 1);
            } else {
                score++;
            }
            
            scoreDisplay.innerText = score;
            items.splice(i, 1); 
            i--;
            
            if (score >= winningScore) {
                winGame();
            }
        }
        else if (items[i].y > canvas.height) {
            items.splice(i, 1);
            i--;
        }
    }
}

function drawPlayer() {
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
}

function animate() {
    if (!isPlaying) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height); 
    drawPlayer(); 
    updateGame(); 

    animationId = requestAnimationFrame(animate);
}

function winGame() {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    gameScreen.classList.add('hidden'); 
    gameScreen.style.display = 'none'; 
    giftScreen.classList.remove('hidden');
}

function openGift() {
    giftScreen.classList.add('hidden');
    itemsRevealScreen.classList.remove('hidden');
}

function readLetter() {
    itemsRevealScreen.classList.add('hidden');
    finalLetterScreen.classList.remove('hidden');
}

function closeLetter() {
    finalLetterScreen.classList.add('hidden');
    itemsRevealScreen.classList.remove('hidden');
}

window.addEventListener('resize', resizeCanvas);
