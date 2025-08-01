
import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (!getApps().length) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccount) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT environment variable is not set. Cannot seed database.");
  }
  admin.initializeApp({
    credential: admin.credential.cert(JSON.parse(serviceAccount)),
  });
}

const db = admin.firestore();

async function seedDatabase() {
  console.log('Starting database seed...');

  const batch = db.batch();

  // Seed Users
  const users = [
    { uid: 'admin_user', name: 'Admin User', email: 'admin@example.com', subscriptionTier: 'admin', roles: ['admin'] },
    { uid: 'vendor_user', name: 'Artesanato da Ilha', email: 'vendor@example.com', subscriptionTier: 'vendor', roles: ['vendor'], stripeCustomerId: 'cus_QEZQq3vG3Z8gG9', stripeSubscriptionId: 'sub_1PRkKxRqyWJ3s2vP' },
    { uid: 'premium_user', name: 'Premium User', email: 'premium@example.com', subscriptionTier: 'premium' },
    { uid: 'free_user_1', name: 'Jorge M.', email: 'jorge@example.com', subscriptionTier: 'free', age: 34, gender: 'male', interestedIn: 'female', datingUsername: 'JorgeM', datingBio: 'Apaixonado por samba e um bom papo na beira do mar.', interests: ['Música ao Vivo', 'Praia', 'Culinária'], photos: ['https://i.pravatar.cc/400?u=jorge'] },
    { uid: 'free_user_2', name: 'Carla P.', email: 'carla@example.com', subscriptionTier: 'free', age: 29, gender: 'female', interestedIn: 'male', datingUsername: 'CarlaP', datingBio: 'Fotógrafa amadora e exploradora de novos sabores em Salvador.', interests: ['Fotografia', 'Viajar', 'Culinária'], photos: ['https://i.pravatar.cc/400?u=carla'] },
    { uid: 'worker_user_1', name: 'Encanador Veloz', services: ['Encanador'], mainService: 'Encanador', rating: 4.9, reviews: 125 },
  ];
  users.forEach(user => {
    const { uid, ...data } = user;
    const ref = db.collection('users').doc(uid);
    batch.set(ref, data);
  });
  console.log('Users queued for seeding.');

  // Seed Products
  const products = [
    { name: 'Bolsa de Palha', price: 75.00, description: 'Bolsa de palha de buriti trançada à mão por artesãs locais. Perfeita para a praia ou para o dia a dia.', category: 'Acessórios', imageUrl: 'https://placehold.co/600x400', seller: 'Artesanato da Ilha', sellerId: 'vendor_user', sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", ratingCount: 1, averageRating: 5 },
    { name: 'Berimbau Profissional', price: 250.00, description: 'Berimbau de alta qualidade, feito com madeira de biriba e cabaça selecionada. Ideal para capoeiristas.', category: 'Instrumentos', imageUrl: 'https://placehold.co/600x400', seller: 'Artesanato da Ilha', sellerId: 'vendor_user', sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", ratingCount: 0, averageRating: 0 },
  ];
  products.forEach(product => {
    const ref = db.collection('products').doc();
    batch.set(ref, product);
  });
  console.log('Products queued for seeding.');

  // Seed Questions (Forum)
  const questions = [
    { title: 'Qual a melhor moqueca de Salvador?', author: 'Carla P.', authorAvatar: `https://i.pravatar.cc/150?u=carla`, category: 'Dicas Locais', answers: 1, createdAt: new Date() },
    { title: 'Dicas para o Carnaval 2025', author: 'Jorge M.', authorAvatar: `https://i.pravatar.cc/150?u=jorge`, category: 'Eventos', answers: 0, createdAt: new Date() },
  ];
  questions.forEach(question => {
    const ref = db.collection('questions').doc();
    batch.set(ref, question);
  });
  console.log('Questions queued for seeding.');

  // Seed Reports (Journalism)
  const reports = [
      { author: "Povo da Bahia Bot", avatar: `https://i.pravatar.cc/150?u=bot`, handle: "@povo_bot", isVerified: true, corroborations: 0, comments: 0, createdAt: new Date(), originalContent: 'O festival de verão confirmou novas atrações de peso para a edição deste ano, prometendo agitar a cidade.', title: 'Festival de Verão anuncia novas atrações', summary: 'O festival de verão confirmou novas atrações de peso para a edição deste ano, prometendo agitar a cidade.', category: 'Cultura', imageUrl: 'https://placehold.co/600x400' },
  ];
  reports.forEach(report => {
    const ref = db.collection('reports').doc();
    batch.set(ref, report);
  });
  console.log('Reports queued for seeding.');

  // Seed Video Prompts
  const videoPrompts = [
      { prompt: 'AERIAL VIEW of the Farol da Barra lighthouse at sunset, with people watching from the grass', locationName: 'Farol da Barra', geohash: '75cmc28', isActive: true },
      { prompt: 'CLOSE UP on the hands of a baiana preparing acarajé in a street stall', locationName: 'Rio Vermelho', geohash: '75cmcqg', isActive: true },
      { prompt: 'SLOW MOTION shot of capoeira dancers in a roda at Pelourinho', locationName: 'Pelourinho', geohash: '75cmcrn', isActive: true },
  ];
  videoPrompts.forEach(prompt => {
    const ref = db.collection('video_prompts').doc();
    batch.set(ref, prompt);
  });
  console.log('Video Prompts queued for seeding.');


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
