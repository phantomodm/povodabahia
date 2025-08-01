
import 'dotenv/config';
import { db } from '@/lib/firebase-admin';

async function seedDatabase() {
  console.log('Starting database seed...');

  const batch = db.batch();

  // --- Users ---
  const user1Ref = db.collection('users').doc('free_user_1');
  batch.set(user1Ref, {
      name: 'Jorge M.',
      email: 'jorge@test.com',
      subscriptionTier: 'free',
      interests: ['Música ao Vivo', 'Culinária', 'Fotografia'],
      roles: ['customer']
  });

  const user2Ref = db.collection('users').doc('free_user_2');
  batch.set(user2Ref, {
      name: 'Carla P.',
      email: 'carla@test.com',
      subscriptionTier: 'free',
      interests: ['Praia', 'Dança', 'Viajar'],
      roles: ['customer']
  });
  
  const premiumUserRef = db.collection('users').doc('premium_user');
  batch.set(premiumUserRef, {
      name: 'Usuario Premium',
      email: 'premium@test.com',
      subscriptionTier: 'premium',
      roles: ['customer']
  });

  const vendorUserRef = db.collection('users').doc('vendor_user');
  batch.set(vendorUserRef, {
      name: 'Artesanato da Ilha',
      email: 'vendor@test.com',
      subscriptionTier: 'vendor',
      roles: ['customer', 'vendor']
  });
  
  const adminUserRef = db.collection('users').doc('admin_user');
  batch.set(adminUserRef, {
      name: 'Admin User',
      email: 'admin@test.com',
      subscriptionTier: 'free',
      roles: ['customer', 'admin']
  });

  const worker1UserRef = db.collection('users').doc('worker_user_1_id');
  batch.set(worker1UserRef, {
      name: 'Encanador Veloz',
      email: 'encanador@test.com',
      roles: ['customer', 'worker'],
  });
  
  const worker2UserRef = db.collection('users').doc('worker_user_2_id');
  batch.set(worker2UserRef, {
      name: 'Maria Diarista',
      email: 'diarista@test.com',
      roles: ['customer', 'worker'],
  });

  // --- Service Providers (in 'services' collection) ---
  const service1Ref = db.collection('services').doc('service_provider_1');
  batch.set(service1Ref, {
      userId: 'worker_user_1_id',
      name: 'Encanador Veloz',
      bio: 'Especialista em reparos hidráulicos residenciais e comerciais. Atendimento rápido e eficiente para vazamentos, desentupimentos e instalações.',
      services: ['Encanador', 'Reparos Hidráulicos', 'Caça-vazamento'],
      mainService: 'Encanador',
      averageRating: 4.9,
      reviewCount: 125,
      avatar: 'https://i.pravatar.cc/150?u=encanador-veloz',
      availability: {
          hours: [ { day: 'Segunda-feira', startTime: '08:00', endTime: '18:00', enabled: true } ],
          dateOverrides: []
      }
  });

  const service2Ref = db.collection('services').doc('service_provider_2');
  batch.set(service2Ref, {
      userId: 'worker_user_2_id',
      name: 'Maria Diarista',
      bio: 'Limpeza residencial completa, com atenção aos detalhes e produtos de qualidade. Deixo sua casa brilhando!',
      services: ['Diarista', 'Limpeza Pós-Obra', 'Passadeira'],
      mainService: 'Diarista',
      averageRating: 4.8,
      reviewCount: 88,
      avatar: 'https://i.pravatar.cc/150?u=maria-diarista',
  });


  // --- Questions (Forum) with answers ---
  const question1Ref = db.collection('questions').doc();
  batch.set(question1Ref, { title: 'Qual a melhor moqueca de Salvador?', content: 'Estou visitando a cidade e queria uma recomendação de restaurante para comer uma autêntica moqueca baiana. Onde vocês indicam?', author: 'Carla P.', authorAvatar: `https://i.pravatar.cc/150?u=carla`, category: 'Dicas Locais', answers: 2, createdAt: new Date() });
  const answer1q1Ref = question1Ref.collection('answers').doc();
  batch.set(answer1q1Ref, { content: 'A moqueca do Yemanjá é imperdível! É um clássico da cidade e nunca decepciona.', author: 'Jorge M.', authorAvatar: `https://i.pravatar.cc/150?u=jorge`, createdAt: new Date(), upvotes: 15, downvotes: 1 });
  const answer2q1Ref = question1Ref.collection('answers').doc();
  batch.set(answer2q1Ref, { content: 'Gosto muito da do Ki-Mukeka, no Rio Vermelho. Mais tradicional e com um tempero incrível.', author: 'Admin User', authorAvatar: `https://i.pravatar.cc/150?u=admin`, createdAt: new Date(), upvotes: 8, downvotes: 0 });

  const question2Ref = db.collection('questions').doc();
  batch.set(question2Ref, { title: 'Dicas de segurança para o Carnaval 2025', content: 'Vou para o carnaval pela primeira vez no ano que vem. Quais são as dicas essenciais de segurança para aproveitar a festa sem preocupações?', author: 'Jorge M.', authorAvatar: `https://i.pravatar.cc/150?u=jorge`, category: 'Eventos', answers: 1, createdAt: new Date() });
  const answer1q2Ref = question2Ref.collection('answers').doc();
  batch.set(answer1q2Ref, { content: 'Use roupas leves, beba muita água, evite usar objetos de valor e sempre ande em grupo. O mais importante é se divertir com responsabilidade!', author: 'Carla P.', authorAvatar: `https://i.pravatar.cc/150?u=carla`, createdAt: new Date(), upvotes: 22, downvotes: 0 });
  
  const question3Ref = db.collection('questions').doc();
  batch.set(question3Ref, { title: 'Onde encontro artesanato de qualidade e com bom preço?', content: 'Queria comprar algumas lembrancinhas autênticas da Bahia, mas fugindo um pouco do óbvio do Mercado Modelo. Alguma sugestão?', author: 'Premium User', authorAvatar: `https://i.pravatar.cc/150?u=premium`, category: 'Compras', answers: 0, createdAt: new Date() });
  console.log('Questions and answers queued for seeding.');

  // --- Social Posts with comments ---
  const post1Ref = db.collection('posts').doc();
  batch.set(post1Ref, { authorId: 'free_user_1', authorName: 'Jorge M.', authorAvatar: 'https://i.pravatar.cc/150?u=jorge', authorHandle: '@jorgem', content: 'Que dia lindo para uma caminhada no Farol da Barra!', likes: 15, commentsCount: 2, createdAt: new Date() });
  const comment1p1Ref = post1Ref.collection('comments').doc();
  batch.set(comment1p1Ref, { authorId: 'free_user_2', authorName: 'Carla P.', authorAvatar: 'https://i.pravatar.cc/150?u=carla', content: 'Aproveite! O pôr do sol aí é mágico.', createdAt: new Date() });
  const comment2p1Ref = post1Ref.collection('comments').doc();
  batch.set(comment2p1Ref, { authorId: 'premium_user', authorName: 'Premium User', authorAvatar: 'https://i.pravatar.cc/150?u=premium', content: 'Concordo! Melhor lugar da cidade.', createdAt: new Date() });

  const post2Ref = db.collection('posts').doc();
  batch.set(post2Ref, { authorId: 'free_user_2', authorName: 'Carla P.', authorAvatar: 'https://i.pravatar.cc/150?u=carla', authorHandle: '@carlap', content: 'Acabei de experimentar o acarajé da Dinha no Rio Vermelho. Simplesmente divino!', likes: 42, commentsCount: 1, createdAt: new Date() });
  const comment1p2Ref = post2Ref.collection('comments').doc();
  batch.set(comment1p2Ref, { authorId: 'vendor_user', authorName: 'Artesanato da Ilha', authorAvatar: 'https://i.pravatar.cc/150?u=vendor', content: 'O melhor de Salvador!', createdAt: new Date() });
  console.log('Social posts and comments queued for seeding.');

  // --- Seed other collections ---
  const datingChatId = ['free_user_1', 'free_user_2'].sort().join('_');
  const datingChatRef = db.collection('dating_chats').doc(datingChatId);
  batch.set(datingChatRef, { participants: ['free_user_1', 'free_user_2'], lastMessage: 'Vamos combinar!', lastMessageTimestamp: new Date() });
  const datingMsgRef = datingChatRef.collection('messages').doc();
  batch.set(datingMsgRef, { senderId: 'free_user_1', content: 'Oi, tudo bem? Vi que também gosta de fotografia!', timestamp: new Date() });
  
  const serviceChatId = ['free_user_1', 'worker_user_1_id'].sort().join('_');
  const serviceChatRef = db.collection('service_chats').doc(serviceChatId);
  batch.set(serviceChatRef, { participants: ['free_user_1', 'worker_user_1_id'], lastMessage: 'Preciso de um orçamento.', lastMessageTimestamp: new Date() });

  const notifRef = db.collection('notifications').doc();
  batch.set(notifRef, { type: 'PATH_CROSSING', participants: ['free_user_1', 'free_user_2'], geohash: '75cmcrn', timestamp: new Date(), read: false, message: 'Você cruzou o caminho de um possível match!' });

  const activityRef = db.collection('user_activity').doc();
  batch.set(activityRef, { userId: 'free_user_1', actionType: 'VIEW_PRODUCT', payload: { productId: 'some_product_id', productName: 'Bolsa de Palha', productCategory: 'Acessórios' }, timestamp: new Date() });
  
  const locationHistoryRef = db.collection('user_location_history').doc('free_user_1').collection('history').doc();
  batch.set(locationHistoryRef, { geohash: '75cmcrn', latitude: -12.97, longitude: -38.51, timestamp: new Date() });

  const videoRef = db.collection('videos').doc();
  batch.set(videoRef, { videoUrl: 'placeholder.mp4', prompt: 'A cinematic video of Pelourinho', locationName: 'Pelourinho', geohash: '75cmcrn', city: 'Salvador, Bahia, Brazil', createdAt: new Date() });

  const quoteRef = db.collection('quote_requests').doc();
  batch.set(quoteRef, { userId: 'free_user_1', providerId: 'service_provider_1', description: 'Vazamento na pia da cozinha.', status: 'pending_analysis', createdAt: new Date() });
  
  const locationCacheRef = db.collection('locations').doc('salvador_bahia_brazil');
  batch.set(locationCacheRef, { city: 'Salvador, Bahia, Brazil', places: [{ name: 'Pelourinho', address: 'Pelourinho, Salvador - BA', rating: 4.8, type: 'tourist_attraction', geohash: '75cmcrn', googleMapsUrl: 'https://maps.google.com' }], updatedAt: new Date() });
  console.log('Miscellaneous collections queued for seeding.');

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
