// --- KONFIGURASI GAME ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Layar
const gameScreen = document.getElementById('game-screen');
const giftScreen = document.getElementById('gift-screen');
// const contentScreen = document.getElementById('content-screen'); // INI HAPUS AJA
const itemsRevealScreen = document.getElementById('items-reveal-screen'); // INI BARU
const finalLetterScreen = document.getElementById('final-letter-screen'); // INI BARU
const scoreDisplay = document.getElementById('score');
const startBtn = document.getElementById('start-btn');

// Status Game
let score = 0;
let isPlaying = false;
let animationId;
let items = []; // Array untuk menyimpan benda yang jatuh
let spawnRate = 60; // Kecepatan muncul item (makin kecil makin cepat)
let frames = 0;

// Target Menang
const winningScore = 15;

// --- ASET GAMBAR ---
// Pastikan nama file di folder img kamu SAMA PERSIS dengan ini
const playerImg = new Image();
playerImg.src = 'img/basket.png';

// Daftar nama file item
const goodItemsList = ['balloon.png', 'cake.png', 'cupcake.png', 'decul.png', 'hat.png'];
const badItemsList = ['bomb.png', 'emyu.png', 'rock.png'];

// --- OBJEK PLAYER (WADAH) ---
const player = {
    x: canvas.width / 2 - 40,
    y: canvas.height - 100, // Posisi di bawah
    width: 80,
    height: 80,
    speed: 5
};

// Atur ukuran canvas agar pas di layar
function resizeCanvas() {
    canvas.width = window.innerWidth > 600 ? 600 : window.innerWidth * 0.95;
    canvas.height = window.innerHeight * 0.7;
    // Update posisi Y player biar tetap di bawah
    player.y = canvas.height - 90;
}
// Panggil fungsi resize saat awal
resizeCanvas();

// --- KONTROL (MOUSE & SENTUH) ---
// Biar wadah ngikutin gerakan mouse/jari
function movePlayer(clientX) {
    const rect = canvas.getBoundingClientRect();
    const relativeX = clientX - rect.left;
    
    // Geser tengah player ke posisi jari
    player.x = relativeX - player.width / 2;

    // Batasi biar ga keluar layar kiri/kanan
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
}

// Event Listener Mouse (Laptop)
canvas.addEventListener('mousemove', (e) => {
    if (isPlaying) movePlayer(e.clientX);
});

// Event Listener Sentuh (HP)
canvas.addEventListener('touchmove', (e) => {
    if (isPlaying) {
        e.preventDefault(); // Biar layar ga ikut geser
        movePlayer(e.touches[0].clientX);
    }
}, { passive: false });


// --- LOGIKA ITEM JATUH ---
class Item {
    constructor() {
        // Tentukan apakah ini item Bagus atau Jahat (30% kemungkinan jahat)
        this.isBad = Math.random() < 0.3; 
        
        // Pilih gambar acak dari list
        const list = this.isBad ? badItemsList : goodItemsList;
        const randomSrc = list[Math.floor(Math.random() * list.length)];
        
        this.img = new Image();
        this.img.src = 'img/' + randomSrc;
        
        this.width = 50;
        this.height = 50;
        
        // Posisi X acak, Posisi Y mulai dari atas (-50)
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -50; 
        
        // Kecepatan jatuh (acak antara 3 sampai 6)
        this.speed = Math.random() * 3 + 3;
    }

    update() {
        this.y += this.speed;
    }

    draw() {
        ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }
}

// --- FUNGSI UTAMA GAME ---
function startGame() {
    // Sembunyikan menu awal
    document.getElementById('start-overlay').style.display = 'none';
    
    // Munculkan papan game dan skor
    document.getElementById('gameCanvas').style.display = 'block';
    document.getElementById('ui-layer').style.display = 'block';
    
    score = 0;
    scoreDisplay.innerText = score;
    items = [];
    isPlaying = true;
    
    // Panggil ulang ukuran biar pas
    resizeCanvas(); 
    animate();
}

function updateGame() {
    frames++;

    // Munculkan item baru setiap sekian frame
    if (frames % spawnRate === 0) {
        items.push(new Item());
        // Sedikit persulit game seiring waktu (opsional)
        if (spawnRate > 20) spawnRate--; 
    }

    // Loop semua item yang ada
    for (let i = 0; i < items.length; i++) {
        items[i].update();
        items[i].draw();

        // DETEKSI TABRAKAN (Collision)
        if (
            items[i].x < player.x + player.width &&
            items[i].x + items[i].width > player.x &&
            items[i].y < player.y + player.height &&
            items[i].y + items[i].height > player.y
        ) {
            // Kena Item!
            if (items[i].isBad) {
                // Kalau kena item jahat, skor berkurang (min 0)
                score = Math.max(0, score - 1);
            } else {
                // Kalau kena item bagus
                score++;
            }
            
            scoreDisplay.innerText = score;
            items.splice(i, 1); // Hapus item dari layar
            i--;
            
            // Cek Menang
            if (score >= winningScore) {
                winGame();
            }
        }
        // Hapus item kalau sudah lewat bawah layar (biar memori ga penuh)
        else if (items[i].y > canvas.height) {
            items.splice(i, 1);
            i--;
        }
    }
}

function drawPlayer() {
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
}

// Loop Animasi
function animate() {
    if (!isPlaying) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height); // Bersihkan layar
    drawPlayer(); // Gambar wadah
    updateGame(); // Gambar item & logika

    animationId = requestAnimationFrame(animate);
}

// --- MENANG & TRANSISI ---
function winGame() {
    isPlaying = false;
    cancelAnimationFrame(animationId);
    
    // Sembunyikan Game, Munculkan Kado
    gameScreen.classList.add('hidden'); // Bisa tambahkan class hidden di CSS game-screen kalau mau total hilang
    gameScreen.style.display = 'none'; // Paksa hilang
    giftScreen.classList.remove('hidden');
}

// --- FUNGSI BARU UNTUK ALUR HADIAH ---

// 1. Fungsi Buka Kado Tertutup (Dipanggil saat kado goyang diklik)
function openGift() {
    giftScreen.classList.add('hidden');
    // Munculkan layar item-item melayang
    itemsRevealScreen.classList.remove('hidden');

    // Optional: Bisa tambah efek suara 'pop' di sini
}

// 2. Fungsi Baca Surat (Dipanggil saat item gambar surat diklik)
function readLetter() {
    // Sembunyikan item-item tadi
    itemsRevealScreen.classList.add('hidden');
    // Munculkan surat aslinya
    finalLetterScreen.classList.remove('hidden');
}

// 3. Fungsi Tutup Surat (Balik lagi lihat item)
function closeLetter() {
    finalLetterScreen.classList.add('hidden');
    itemsRevealScreen.classList.remove('hidden');
}

// Restart game saat resize layar biar ukuran canvas bener
window.addEventListener('resize', resizeCanvas);