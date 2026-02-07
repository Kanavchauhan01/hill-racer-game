# Hill Racer - Extreme Mountain Racing Game

A complete physics-based hill climbing racing game with frontend (HTML5 Canvas), backend (Python Flask), and database management (SQLite).

## 🎮 Game Features

- **Physics-Based Gameplay**: Realistic vehicle physics with gravity, momentum, and rotation
- **Dynamic Terrain**: Procedurally generated hills and valleys
- **Collectibles**: Coins for scoring and fuel cans to keep racing
- **Fuel System**: Manage your fuel strategically to maximize distance
- **Leaderboard**: Global score tracking with player statistics
- **Responsive Controls**: Play with keyboard, mouse, or touch controls
- **Stunning Visuals**: Retro-futuristic design with smooth animations

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- Modern web browser (Chrome, Firefox, Safari, Edge)
- pip (Python package manager)

### Installation

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Initialize the database:**
```bash
python database_manager.py
# Select option 1 to initialize the database
# Optionally select option 3 to seed sample data for testing
```

3. **Start the backend server:**
```bash
python server.py
```

The server will start on `http://localhost:5000`

4. **Open the game:**
   - Open `index.html` in your web browser
   - Or use a local web server:
   ```bash
   python -m http.server 8000
   ```
   Then navigate to `http://localhost:8000`

## 🎯 How to Play

### Controls

**Keyboard:**
- `→` or `D` - Accelerate (Gas)
- `←` or `A` - Brake/Reverse

**Mouse/Touch:**
- Click/tap the right button (►) to accelerate
- Click/tap the left button (◄) to brake

### Objective

- Drive as far as possible without running out of fuel or flipping over
- Collect coins to increase your score
- Pick up fuel cans to refill your tank
- Compete for the top spot on the leaderboard!

### Tips

1. **Balance is key** - Don't accelerate too much on steep hills or you'll flip
2. **Collect fuel** - The green fuel cans are essential for long runs
3. **Use momentum** - Use gravity and hills to your advantage
4. **Watch your rotation** - If you rotate too far, it's game over!

## 🗄️ Database Management

The game includes a comprehensive database management utility for:

### Running the Database Manager

```bash
python database_manager.py
```

### Features

1. **Initialize Database** - Create all necessary tables
2. **Clear Database** - Remove all data (with confirmation)
3. **Seed Sample Data** - Add test data for development
4. **Update Player Statistics** - Recalculate all player stats
5. **Show Leaderboard** - View top scores
6. **Show Player Stats** - View detailed player statistics
7. **Show Global Statistics** - View overall game statistics
8. **Backup Database** - Create database backups

## 📊 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### 1. Submit Score
```http
POST /api/scores
Content-Type: application/json

{
  "player_name": "SpeedDemon",
  "distance": 1500,
  "coins": 120
}
```

**Response:**
```json
{
  "message": "Score submitted successfully",
  "score": {
    "id": 1,
    "player_name": "SpeedDemon",
    "distance": 1500,
    "coins": 120,
    "timestamp": "2024-02-07T10:30:00"
  }
}
```

#### 2. Get Leaderboard
```http
GET /api/leaderboard?limit=10
```

**Response:**
```json
[
  {
    "id": 1,
    "player_name": "SpeedDemon",
    "distance": 1500,
    "coins": 120,
    "timestamp": "2024-02-07T10:30:00"
  }
]
```

#### 3. Get Player Info
```http
GET /api/players/<player_name>
```

**Response:**
```json
{
  "player": {
    "id": 1,
    "name": "SpeedDemon",
    "total_distance": 5000,
    "total_coins": 450,
    "games_played": 5,
    "best_distance": 1500,
    "created_at": "2024-02-07T10:00:00"
  },
  "recent_scores": [...]
}
```

#### 4. Get All Players
```http
GET /api/players?limit=20
```

#### 5. Get Global Statistics
```http
GET /api/stats
```

**Response:**
```json
{
  "total_games": 100,
  "total_players": 25,
  "total_distance": 125000,
  "total_coins": 12500,
  "best_score": {...}
}
```

#### 6. Health Check
```http
GET /api/health
```

## 🗃️ Database Schema

### Scores Table
- `id` (INTEGER, PRIMARY KEY)
- `player_name` (VARCHAR(50))
- `distance` (INTEGER)
- `coins` (INTEGER)
- `timestamp` (DATETIME)

### Players Table
- `id` (INTEGER, PRIMARY KEY)
- `name` (VARCHAR(50), UNIQUE)
- `total_distance` (INTEGER)
- `total_coins` (INTEGER)
- `games_played` (INTEGER)
- `best_distance` (INTEGER)
- `created_at` (DATETIME)

## 🛠️ Technical Stack

### Frontend
- HTML5 Canvas for rendering
- Vanilla JavaScript for game logic
- CSS3 for styling and animations
- Custom fonts (Black Ops One, Righteous, Rajdhani)

### Backend
- Python 3.8+
- Flask - Web framework
- Flask-CORS - Cross-origin resource sharing
- Flask-SQLAlchemy - ORM for database operations
- SQLite - Database

## 📁 Project Structure

```
hill-racer/
├── index.html              # Main game HTML
├── game.js                 # Game logic and rendering
├── server.py               # Flask backend API
├── database_manager.py     # Database management utility
├── requirements.txt        # Python dependencies
├── hillracer.db           # SQLite database (created on init)
└── README.md              # This file
```

## 🔧 Configuration

### Game Configuration (in game.js)

```javascript
const CONFIG = {
    API_URL: 'http://localhost:5000/api',  // Backend API URL
    GRAVITY: 0.5,                           // Physics gravity
    FUEL_CONSUMPTION: 0.05,                 // Fuel usage rate
    FUEL_PICKUP_AMOUNT: 30,                 // Fuel restored per can
    COIN_VALUE: 10                          // Points per coin
};
```

### Server Configuration (in server.py)

```python
# Database location
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///hillracer.db'

# Server settings
app.run(debug=True, host='0.0.0.0', port=5000)
```

## 🐛 Troubleshooting

### CORS Errors
If you see CORS errors in the browser console:
1. Make sure the Flask server is running
2. Verify Flask-CORS is installed: `pip install flask-cors`
3. Check that the API_URL in game.js matches your server URL

### Database Errors
If you encounter database errors:
1. Delete `hillracer.db` if it exists
2. Run `python database_manager.py` and select option 1 to reinitialize

### Game Won't Load
1. Make sure you're opening the game through a web server, not directly opening the file
2. Check browser console for JavaScript errors
3. Verify all files are in the same directory

## 🎨 Customization

### Changing Colors
Edit CSS variables in `index.html`:
```css
:root {
    --primary: #ff3d00;
    --secondary: #ffd600;
    --dark: #0a0e27;
    --accent: #00e5ff;
    --success: #00ff88;
}
```

### Adjusting Difficulty
Modify values in `game.js`:
- Increase `GRAVITY` for harder physics
- Decrease `FUEL_CONSUMPTION` for easier fuel management
- Adjust terrain generation in `generateTerrain()` function

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and improve the game! Some ideas:
- Add different vehicles with unique stats
- Create multiple terrain types (desert, snow, etc.)
- Add power-ups and obstacles
- Implement multiplayer features
- Add sound effects and music

## 🎮 Have Fun!

Enjoy racing through the hills and climbing the leaderboard! 🏆
