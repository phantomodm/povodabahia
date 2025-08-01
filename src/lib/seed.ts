
import 'dotenv/config';
import { db } from '@/lib/firebase-admin';

async function seedDatabase() {
  console.log('Starting database seed...');
  const users = [
    { uid: 'user1', email: 'alice@example.com', role: 'player', displayName: 'Alice' },
    { uid: 'user2', email: 'bob@example.com', role: 'captain', displayName: 'Bob' },
    { uid: 'user3', email: 'carol@example.com', role: 'admin', displayName: 'Carol' },
  ];
  const leagues = [
    { id: 'league1', name: 'Summer League', adminId: 'user3' },
  ];
  const teams = [
    { id: 'team1', name: 'Strikers', leagueId: 'league1', members: ['user1', 'user2'], captainId: 'user2' },
    { id: 'team2', name: 'Spare Masters', leagueId: 'league1', members: ['user3'], captainId: 'user3' },
  ];
  const gameNights = [
    { id: 'night1', date: '2025-08-01', lane: 'A1', isInSession: true },
  ];
  const games = [
    { id: 'game1', gameNightId: 'night1', teams: ['team1', 'team2'], status: 'active' },
  ];
  const sideChallenges = [
    { id: 'challenge1', name: 'Most Strikes', createdBy: 'user3', gameNightId: 'night1', status: 'open' },
  ];
  const scores = [
    { id: 'score1', gameId: 'game1', gameNightId: 'night1', userId: 'user1', action: 'strike', pins: 10, frame: 1, timestamp: Date.now() },
    { id: 'score2', gameId: 'game1', gameNightId: 'night1', userId: 'user2', action: 'spare', pins: 10, frame: 1, timestamp: Date.now() },
  ];
  const notifications = [
    { id: 'notif1', userId: 'user1', title: 'Welcome!', body: 'Welcome to the league!', read: false, timestamp: Date.now() },
  ];

  const batch = db.batch();

  users.forEach(user => {
    const ref = db.collection('users').doc(user.uid);
    batch.set(ref, user);
  });
  leagues.forEach(league => {
    const ref = db.collection('leagues').doc(league.id);
    batch.set(ref, league);
  });
  teams.forEach(team => {
    const ref = db.collection('teams').doc(team.id);
    batch.set(ref, team);
  });
  gameNights.forEach(night => {
    const ref = db.collection('gameNights').doc(night.id);
    batch.set(ref, night);
  });
  games.forEach(game => {
    const ref = db.collection('games').doc(game.id);
    batch.set(ref, game);
  });
  sideChallenges.forEach(challenge => {
    const ref = db.collection('sideChallenges').doc(challenge.id);
    batch.set(ref, challenge);
  });
  scores.forEach(score => {
    const ref = db.collection('scores').doc(score.id);
    batch.set(ref, score);
  });
  notifications.forEach(notif => {
    const ref = db.collection('notifications').doc(notif.id);
    batch.set(ref, notif);
  });
  try {
    await batch.commit();
    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seedDatabase().then(() => {
    process.exit(0);
}).catch((error) => {
    console.error(error);
    process.exit(1);
});
