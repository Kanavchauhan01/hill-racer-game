from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'hillracer.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Database Models
class Score(db.Model):
    __tablename__ = 'scores'
    
    id = db.Column(db.Integer, primary_key=True)
    player_name = db.Column(db.String(50), nullable=False)
    distance = db.Column(db.Integer, nullable=False)
    coins = db.Column(db.Integer, default=0)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'player_name': self.player_name,
            'distance': self.distance,
            'coins': self.coins,
            'timestamp': self.timestamp.isoformat()
        }

class Player(db.Model):
    __tablename__ = 'players'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False)
    total_distance = db.Column(db.Integer, default=0)
    total_coins = db.Column(db.Integer, default=0)
    games_played = db.Column(db.Integer, default=0)
    best_distance = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'total_distance': self.total_distance,
            'total_coins': self.total_coins,
            'games_played': self.games_played,
            'best_distance': self.best_distance,
            'created_at': self.created_at.isoformat()
        }

# Initialize database
with app.app_context():
    db.create_all()

# API Routes
@app.route('/api/scores', methods=['POST'])
def submit_score():
    """Submit a new score"""
    try:
        data = request.get_json()
        
        player_name = data.get('player_name', 'Anonymous')
        distance = data.get('distance', 0)
        coins = data.get('coins', 0)
        
        # Create new score
        score = Score(
            player_name=player_name,
            distance=distance,
            coins=coins
        )
        db.session.add(score)
        
        # Update or create player stats
        player = Player.query.filter_by(name=player_name).first()
        
        if player:
            player.total_distance += distance
            player.total_coins += coins
            player.games_played += 1
            if distance > player.best_distance:
                player.best_distance = distance
        else:
            player = Player(
                name=player_name,
                total_distance=distance,
                total_coins=coins,
                games_played=1,
                best_distance=distance
            )
            db.session.add(player)
        
        db.session.commit()
        
        return jsonify({
            'message': 'Score submitted successfully',
            'score': score.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/leaderboard', methods=['GET'])
def get_leaderboard():
    """Get top scores"""
    try:
        limit = request.args.get('limit', 10, type=int)
        
        scores = Score.query.order_by(
            Score.distance.desc()
        ).limit(limit).all()
        
        return jsonify([score.to_dict() for score in scores]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/players/<name>', methods=['GET'])
def get_player(name):
    """Get player statistics"""
    try:
        player = Player.query.filter_by(name=name).first()
        
        if not player:
            return jsonify({'error': 'Player not found'}), 404
        
        # Get player's recent scores
        recent_scores = Score.query.filter_by(
            player_name=name
        ).order_by(
            Score.timestamp.desc()
        ).limit(10).all()
        
        return jsonify({
            'player': player.to_dict(),
            'recent_scores': [score.to_dict() for score in recent_scores]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/players', methods=['GET'])
def get_all_players():
    """Get all players ranked by best distance"""
    try:
        limit = request.args.get('limit', 20, type=int)
        
        players = Player.query.order_by(
            Player.best_distance.desc()
        ).limit(limit).all()
        
        return jsonify([player.to_dict() for player in players]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get global game statistics"""
    try:
        total_games = Score.query.count()
        total_players = Player.query.count()
        total_distance = db.session.query(
            db.func.sum(Score.distance)
        ).scalar() or 0
        total_coins = db.session.query(
            db.func.sum(Score.coins)
        ).scalar() or 0
        
        best_score = Score.query.order_by(
            Score.distance.desc()
        ).first()
        
        return jsonify({
            'total_games': total_games,
            'total_players': total_players,
            'total_distance': total_distance,
            'total_coins': total_coins,
            'best_score': best_score.to_dict() if best_score else None
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/scores/<int:score_id>', methods=['DELETE'])
def delete_score(score_id):
    """Delete a specific score (admin function)"""
    try:
        score = Score.query.get(score_id)
        
        if not score:
            return jsonify({'error': 'Score not found'}), 404
        
        db.session.delete(score)
        db.session.commit()
        
        return jsonify({'message': 'Score deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.utcnow().isoformat()
    }), 200

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
