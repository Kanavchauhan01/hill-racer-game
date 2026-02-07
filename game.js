// Game Configuration
const CONFIG = {
    API_URL: 'http://localhost:5000/api',
    GRAVITY: 0.5,
    FUEL_CONSUMPTION: 0.05,
    FUEL_PICKUP_AMOUNT: 30,
    COIN_VALUE: 10
};

// Game State
const game = {
    canvas: null,
    ctx: null,
    width: 1200,
    height: 600,
    running: false,
    player: null,
    terrain: [],
    coins: [],
    fuelCans: [],
    camera: { x: 0 },
    distance: 0,
    collectedCoins: 0,
    fuel: 100,
    playerName: ''
};

// Vehicle Class
class Vehicle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 60;
        this.height = 40;
        this.velocityX = 0;
        this.velocityY = 0;
        this.rotation = 0;
        this.angularVelocity = 0;
        this.onGround = false;
        this.gas = false;
        this.brake = false;
        
        // Wheels
        this.frontWheel = { x: 35, y: 20, radius: 12, rotation: 0 };
        this.backWheel = { x: -25, y: 20, radius: 12, rotation: 0 };
    }

    update() {
        // Apply gravity
        this.velocityY += CONFIG.GRAVITY;

        // Ground collision and physics
        this.onGround = false;
        const terrainHeight = getTerrainHeightAt(this.x);
        
        if (this.y + this.height / 2 >= terrainHeight) {
            this.y = terrainHeight - this.height / 2;
            this.velocityY = 0;
            this.onGround = true;
            
            // Apply ground friction
            this.velocityX *= 0.98;
            this.angularVelocity *= 0.95;
        }

        // Controls
        if (this.gas && game.fuel > 0) {
            this.velocityX += this.onGround ? 0.3 : 0.1;
            game.fuel -= CONFIG.FUEL_CONSUMPTION;
            game.fuel = Math.max(0, game.fuel);
        }
        
        if (this.brake) {
            this.velocityX -= this.onGround ? 0.2 : 0.05;
        }

        // Speed limits
        this.velocityX = Math.max(-15, Math.min(15, this.velocityX));

        // Update position
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Update rotation based on terrain slope
        if (this.onGround) {
            const terrainAngle = getTerrainAngle(this.x);
            this.rotation = terrainAngle * 0.3;
        } else {
            this.rotation += this.angularVelocity;
        }

        // Update wheel rotation
        this.frontWheel.rotation += this.velocityX * 0.2;
        this.backWheel.rotation += this.velocityX * 0.2;

        // Update camera
        game.camera.x = this.x - game.width / 3;

        // Update distance
        game.distance = Math.max(game.distance, Math.floor(this.x / 10));

        // Check if vehicle flipped or fell
        if (this.y > game.height + 200 || Math.abs(this.rotation) > Math.PI) {
            gameOver();
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x - game.camera.x, this.y);
        ctx.rotate(this.rotation);

        // Draw body
        ctx.fillStyle = '#ff3d00';
        ctx.strokeStyle = '#d32f2f';
        ctx.lineWidth = 3;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Draw cabin
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(-10, -this.height / 2 - 15, 25, 15);
        ctx.strokeRect(-10, -this.height / 2 - 15, 25, 15);

        // Draw wheels
        this.drawWheel(ctx, this.backWheel);
        this.drawWheel(ctx, this.frontWheel);

        ctx.restore();
    }

    drawWheel(ctx, wheel) {
        ctx.save();
        ctx.translate(wheel.x, wheel.y);
        ctx.rotate(wheel.rotation);

        // Wheel
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(0, 0, wheel.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Spokes
        ctx.strokeStyle = '#999';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 / 6) * i;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(angle) * wheel.radius, Math.sin(angle) * wheel.radius);
            ctx.stroke();
        }

        ctx.restore();
    }
}

// Coin Class
class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.collected = false;
        this.rotation = 0;
    }

    update() {
        this.rotation += 0.05;
        
        if (!this.collected) {
            const dx = this.x - game.player.x;
            const dy = this.y - game.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 40) {
                this.collected = true;
                game.collectedCoins += CONFIG.COIN_VALUE;
            }
        }
    }

    draw(ctx) {
        if (this.collected) return;

        ctx.save();
        ctx.translate(this.x - game.camera.x, this.y);
        ctx.rotate(this.rotation);

        // Coin
        ctx.fillStyle = '#ffd600';
        ctx.strokeStyle = '#ff8f00';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner circle
        ctx.fillStyle = '#ffeb3b';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius - 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

// Fuel Can Class
class FuelCan {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 35;
        this.collected = false;
    }

    update() {
        if (!this.collected) {
            const dx = this.x - game.player.x;
            const dy = this.y - game.player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 40) {
                this.collected = true;
                game.fuel = Math.min(100, game.fuel + CONFIG.FUEL_PICKUP_AMOUNT);
            }
        }
    }

    draw(ctx) {
        if (this.collected) return;

        ctx.save();
        ctx.translate(this.x - game.camera.x, this.y);

        ctx.fillStyle = '#00ff88';
        ctx.strokeStyle = '#00cc66';
        ctx.lineWidth = 2;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Label
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('F', 0, 3);

        ctx.restore();
    }
}

// Terrain Generation
function generateTerrain() {
    game.terrain = [];
    let y = game.height / 2;
    
    for (let x = 0; x < 10000; x += 50) {
        y += (Math.random() - 0.5) * 60;
        y = Math.max(200, Math.min(game.height - 100, y));
        game.terrain.push({ x, y });
    }
}

function getTerrainHeightAt(x) {
    if (game.terrain.length < 2) return game.height / 2;
    
    for (let i = 0; i < game.terrain.length - 1; i++) {
        if (x >= game.terrain[i].x && x <= game.terrain[i + 1].x) {
            const t = (x - game.terrain[i].x) / (game.terrain[i + 1].x - game.terrain[i].x);
            return game.terrain[i].y + (game.terrain[i + 1].y - game.terrain[i].y) * t;
        }
    }
    
    return game.terrain[game.terrain.length - 1].y;
}

function getTerrainAngle(x) {
    for (let i = 0; i < game.terrain.length - 1; i++) {
        if (x >= game.terrain[i].x && x <= game.terrain[i + 1].x) {
            const dx = game.terrain[i + 1].x - game.terrain[i].x;
            const dy = game.terrain[i + 1].y - game.terrain[i].y;
            return Math.atan2(dy, dx);
        }
    }
    return 0;
}

function drawTerrain(ctx) {
    ctx.fillStyle = '#228B22';
    ctx.strokeStyle = '#1a6b1a';
    ctx.lineWidth = 3;
    
    ctx.beginPath();
    ctx.moveTo(-game.camera.x, game.height);
    
    for (let point of game.terrain) {
        ctx.lineTo(point.x - game.camera.x, point.y);
    }
    
    ctx.lineTo(game.terrain[game.terrain.length - 1].x - game.camera.x, game.height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

// Spawn collectibles
function spawnCollectibles() {
    game.coins = [];
    game.fuelCans = [];
    
    for (let x = 200; x < 10000; x += 100 + Math.random() * 200) {
        const y = getTerrainHeightAt(x) - 80;
        game.coins.push(new Coin(x, y));
    }
    
    for (let x = 500; x < 10000; x += 400 + Math.random() * 300) {
        const y = getTerrainHeightAt(x) - 60;
        game.fuelCans.push(new FuelCan(x, y));
    }
}

// Game Loop
function gameLoop() {
    if (!game.running) return;

    const ctx = game.ctx;
    
    // Clear canvas
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(0, 0, game.width, game.height);

    // Draw terrain
    drawTerrain(ctx);

    // Update and draw collectibles
    game.coins.forEach(coin => {
        coin.update();
        coin.draw(ctx);
    });
    
    game.fuelCans.forEach(fuel => {
        fuel.update();
        fuel.draw(ctx);
    });

    // Update and draw player
    game.player.update();
    game.player.draw(ctx);

    // Update HUD
    document.getElementById('distanceDisplay').textContent = game.distance + 'm';
    document.getElementById('speedDisplay').textContent = Math.abs(Math.round(game.player.velocityX));
    document.getElementById('coinsDisplay').textContent = game.collectedCoins;
    document.getElementById('fuelFill').style.width = game.fuel + '%';

    // Check fuel
    if (game.fuel <= 0 && game.player.onGround && Math.abs(game.player.velocityX) < 0.1) {
        gameOver();
    }

    requestAnimationFrame(gameLoop);
}

// Game Control Functions
function startGame() {
    const nameInput = document.getElementById('playerName');
    game.playerName = nameInput.value.trim() || 'Anonymous';
    
    game.running = true;
    game.distance = 0;
    game.collectedCoins = 0;
    game.fuel = 100;
    
    generateTerrain();
    spawnCollectibles();
    
    const startY = getTerrainHeightAt(100);
    game.player = new Vehicle(100, startY - 50);
    
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('gameOver').classList.add('hidden');
    
    gameLoop();
}

function gameOver() {
    game.running = false;
    
    document.getElementById('finalScore').textContent = game.distance + 'm';
    document.getElementById('gameOver').classList.remove('hidden');
    
    // Submit score
    submitScore(game.playerName, game.distance, game.collectedCoins);
}

function returnToMenu() {
    document.getElementById('gameOver').classList.add('hidden');
    document.getElementById('menu').classList.remove('hidden');
}

// API Functions
async function submitScore(playerName, distance, coins) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/scores`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                player_name: playerName,
                distance: distance,
                coins: coins
            })
        });
        
        if (!response.ok) {
            console.error('Failed to submit score');
        }
    } catch (error) {
        console.error('Error submitting score:', error);
    }
}

async function loadLeaderboard() {
    try {
        const response = await fetch(`${CONFIG.API_URL}/leaderboard`);
        const scores = await response.json();
        
        const leaderboardDiv = document.getElementById('leaderboard');
        leaderboardDiv.innerHTML = '';
        
        scores.forEach((score, index) => {
            const entry = document.createElement('div');
            entry.className = 'leaderboard-entry';
            entry.innerHTML = `
                <span>${index + 1}. ${score.player_name}</span>
                <span>${score.distance}m | ${score.coins} coins</span>
            `;
            leaderboardDiv.appendChild(entry);
        });
        
        leaderboardDiv.classList.remove('hidden');
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    game.canvas = document.getElementById('gameCanvas');
    game.ctx = game.canvas.getContext('2d');
    
    // Set canvas size
    function resizeCanvas() {
        game.width = window.innerWidth;
        game.height = window.innerHeight - 4;
        game.canvas.width = game.width;
        game.canvas.height = game.height;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Button events
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('restartBtn').addEventListener('click', startGame);
    document.getElementById('menuBtn').addEventListener('click', returnToMenu);
    
    document.getElementById('leaderboardBtn').addEventListener('click', () => {
        loadLeaderboard();
    });

    // Control events
    const gasBtn = document.getElementById('gasBtn');
    const brakeBtn = document.getElementById('brakeBtn');

    gasBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (game.player) game.player.gas = true;
    });
    
    gasBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (game.player) game.player.gas = false;
    });

    gasBtn.addEventListener('mousedown', () => {
        if (game.player) game.player.gas = true;
    });
    
    gasBtn.addEventListener('mouseup', () => {
        if (game.player) game.player.gas = false;
    });

    brakeBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (game.player) game.player.brake = true;
    });
    
    brakeBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        if (game.player) game.player.brake = false;
    });

    brakeBtn.addEventListener('mousedown', () => {
        if (game.player) game.player.brake = true;
    });
    
    brakeBtn.addEventListener('mouseup', () => {
        if (game.player) game.player.brake = false;
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        if (!game.player) return;
        
        if (e.key === 'ArrowRight' || e.key === 'd') {
            game.player.gas = true;
        }
        if (e.key === 'ArrowLeft' || e.key === 'a') {
            game.player.brake = true;
        }
    });

    document.addEventListener('keyup', (e) => {
        if (!game.player) return;
        
        if (e.key === 'ArrowRight' || e.key === 'd') {
            game.player.gas = false;
        }
        if (e.key === 'ArrowLeft' || e.key === 'a') {
            game.player.brake = false;
        }
    });
});
