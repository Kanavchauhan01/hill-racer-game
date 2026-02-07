"""
Database Management Utility for Hill Racer Game
This script provides utilities for managing the game database.
"""

from server import app, db, Score, Player
from datetime import datetime, timedelta
import random

def init_database():
    """Initialize the database with tables"""
    with app.app_context():
        db.create_all()
        print("✓ Database initialized successfully")

def clear_database():
    """Clear all data from the database"""
    with app.app_context():
        try:
            Score.query.delete()
            Player.query.delete()
            db.session.commit()
            print("✓ Database cleared successfully")
        except Exception as e:
            db.session.rollback()
            print(f"✗ Error clearing database: {e}")

def seed_database():
    """Seed the database with sample data for testing"""
    with app.app_context():
        try:
            # Sample player names
            names = [
                "SpeedDemon", "HillMaster", "RacerPro", "TurboKing",
                "MountainRider", "FuelHunter", "CoinsCollector", "FastLane",
                "ThunderRacer", "NitroBoost", "DriftKing", "ClimbHero"
            ]
            
            # Create sample scores
            for i in range(50):
                name = random.choice(names)
                distance = random.randint(100, 5000)
                coins = random.randint(0, distance // 10)
                
                # Random timestamp within last 7 days
                days_ago = random.randint(0, 7)
                hours_ago = random.randint(0, 24)
                timestamp = datetime.utcnow() - timedelta(days=days_ago, hours=hours_ago)
                
                score = Score(
                    player_name=name,
                    distance=distance,
                    coins=coins,
                    timestamp=timestamp
                )
                db.session.add(score)
            
            db.session.commit()
            print(f"✓ Database seeded with {len(names)} players and 50 scores")
            
            # Update player statistics
            update_player_stats()
            
        except Exception as e:
            db.session.rollback()
            print(f"✗ Error seeding database: {e}")

def update_player_stats():
    """Recalculate all player statistics from scores"""
    with app.app_context():
        try:
            # Clear existing players
            Player.query.delete()
            
            # Get all unique player names
            player_names = db.session.query(Score.player_name).distinct().all()
            
            for (name,) in player_names:
                # Calculate stats for this player
                scores = Score.query.filter_by(player_name=name).all()
                
                total_distance = sum(s.distance for s in scores)
                total_coins = sum(s.coins for s in scores)
                games_played = len(scores)
                best_distance = max(s.distance for s in scores)
                first_game = min(s.timestamp for s in scores)
                
                # Create player record
                player = Player(
                    name=name,
                    total_distance=total_distance,
                    total_coins=total_coins,
                    games_played=games_played,
                    best_distance=best_distance,
                    created_at=first_game
                )
                db.session.add(player)
            
            db.session.commit()
            print(f"✓ Updated statistics for {len(player_names)} players")
            
        except Exception as e:
            db.session.rollback()
            print(f"✗ Error updating player stats: {e}")

def show_leaderboard(limit=10):
    """Display the current leaderboard"""
    with app.app_context():
        scores = Score.query.order_by(Score.distance.desc()).limit(limit).all()
        
        print(f"\n{'='*60}")
        print(f"{'TOP SCORES':^60}")
        print(f"{'='*60}")
        print(f"{'Rank':<6} {'Player':<20} {'Distance':<12} {'Coins':<10}")
        print(f"{'-'*60}")
        
        for i, score in enumerate(scores, 1):
            print(f"{i:<6} {score.player_name:<20} {score.distance:<12} {score.coins:<10}")
        
        print(f"{'='*60}\n")

def show_player_stats(limit=10):
    """Display player statistics"""
    with app.app_context():
        players = Player.query.order_by(Player.best_distance.desc()).limit(limit).all()
        
        print(f"\n{'='*80}")
        print(f"{'PLAYER STATISTICS':^80}")
        print(f"{'='*80}")
        print(f"{'Rank':<6} {'Name':<15} {'Best':<10} {'Total Dist':<12} {'Games':<8} {'Avg':<10}")
        print(f"{'-'*80}")
        
        for i, player in enumerate(players, 1):
            avg = player.total_distance // player.games_played if player.games_played > 0 else 0
            print(f"{i:<6} {player.name:<15} {player.best_distance:<10} "
                  f"{player.total_distance:<12} {player.games_played:<8} {avg:<10}")
        
        print(f"{'='*80}\n")

def show_statistics():
    """Display global game statistics"""
    with app.app_context():
        total_games = Score.query.count()
        total_players = Player.query.count()
        total_distance = db.session.query(db.func.sum(Score.distance)).scalar() or 0
        total_coins = db.session.query(db.func.sum(Score.coins)).scalar() or 0
        
        best_score = Score.query.order_by(Score.distance.desc()).first()
        
        print(f"\n{'='*60}")
        print(f"{'GLOBAL STATISTICS':^60}")
        print(f"{'='*60}")
        print(f"Total Games Played: {total_games}")
        print(f"Total Players: {total_players}")
        print(f"Total Distance Traveled: {total_distance:,}m")
        print(f"Total Coins Collected: {total_coins:,}")
        
        if best_score:
            print(f"\nBest Score:")
            print(f"  Player: {best_score.player_name}")
            print(f"  Distance: {best_score.distance}m")
            print(f"  Coins: {best_score.coins}")
            print(f"  Date: {best_score.timestamp.strftime('%Y-%m-%d %H:%M')}")
        
        print(f"{'='*60}\n")

def backup_database(filename=None):
    """Create a backup of the database"""
    import shutil
    from datetime import datetime
    
    if filename is None:
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f'hillracer_backup_{timestamp}.db'
    
    try:
        shutil.copy('hillracer.db', filename)
        print(f"✓ Database backed up to {filename}")
    except Exception as e:
        print(f"✗ Error backing up database: {e}")

def main():
    """Main menu for database management"""
    while True:
        print("\n" + "="*60)
        print(" HILL RACER - DATABASE MANAGEMENT")
        print("="*60)
        print("1. Initialize Database")
        print("2. Clear Database")
        print("3. Seed Sample Data")
        print("4. Update Player Statistics")
        print("5. Show Leaderboard")
        print("6. Show Player Stats")
        print("7. Show Global Statistics")
        print("8. Backup Database")
        print("9. Exit")
        print("="*60)
        
        choice = input("\nEnter your choice (1-9): ").strip()
        
        if choice == '1':
            init_database()
        elif choice == '2':
            confirm = input("Are you sure? This will delete all data (y/n): ")
            if confirm.lower() == 'y':
                clear_database()
        elif choice == '3':
            seed_database()
        elif choice == '4':
            update_player_stats()
        elif choice == '5':
            limit = input("How many entries to show? (default 10): ").strip()
            limit = int(limit) if limit.isdigit() else 10
            show_leaderboard(limit)
        elif choice == '6':
            limit = input("How many players to show? (default 10): ").strip()
            limit = int(limit) if limit.isdigit() else 10
            show_player_stats(limit)
        elif choice == '7':
            show_statistics()
        elif choice == '8':
            backup_database()
        elif choice == '9':
            print("\nGoodbye!")
            break
        else:
            print("\n✗ Invalid choice. Please try again.")

if __name__ == '__main__':
    main()
