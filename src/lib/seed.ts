
import 'dotenv/config';
import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

if (!getApps().length) {
  const serviceAccount = {
    "type": "service_account",
    "project_id": "povo-da-bahia-app",
    "private_key_id": "de81fcdfdd5a582b9500d54331aecc09d4084dcd",
    "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDQ1R7HhYHTMT8L\nshlUXgVge6Mnn0UfNvWd+BmqOiouYLvX0lbI54ZlrdKgSvoHLj4Wx4sb/87o0mEh\nZNZfgv3oGYVNayG2ZQIuF4PrxNBzZuBJ/HWBidOS9XYkWWb7Tx0Gfrakgcuhu5k/\nlY/Kr5tiEvXh75AHj0RgjDn8Bcs28fgJHIXc4AxVT5zpx/Gw74qhe6A2czgsrfY7\n642ae+LK/O1em7Wo91ogJ9tj/sbwftTakLL7eGHg+nPIXFe2dVckWCeMCjnCXmzf\nCGXPS7zRNfcvm5RdWulAs85OgDQydst7kok2hdjvwxO2gUS8y4P3y/M3fFeK0SW7\nAp9oFDCpAgMBAAECggEAAdXdr2M9AN4t76xhDJzG71Im3PJJaTzSa9ECaLyaIk43\nWG5A1QMz6zDb6Qy/pdCCOzEFx/k3mFRBBkocmDpOgPu4cDXA1hmNK1qJjkjsjBcb\nYYsWfUz4zxHZN/iRLyRC3QvADzIU2BcOAcEOwnlIpFQGVTYFzgs0TqTs3Yovfwwd\nUXv3k8nDsu90gtTmcynYfKXSpfvioLYVnDDeksBQTBeqLZbVrpcqoODLX04+3poo\nBHt/vjRFsb+6qtTFxXXP4Rf+3HjJrCwUhfDawidYKJdZn9kAX2yiU5nhyMY3pGhX\n48ODHqHH7YwzC510i4AKC8N+TKMvjLWgppSqYxNEAQKBgQDoCiuJGi7IAlzkMK/1\njpHG89HLK2Ehlf4OJE9ou/3+vsOWJwhuNuF5L7LBus1442Tpw1qbC+VtH3q7oY/b\nbHSfeb1SnYCKcMYlwtE+r+HqBKC0s10DJb3K4UDAWRb+ezjTsQLJRb7HNNDv+oNT\ny0VFRbW7OiRKn51BTJHdm+fXLQKBgQDmZXsupabUA1L3tOkxcHUH502zWfHQ/XtR\nv2WVCacz3gTGqOcolwqrlgwZnc6Pc8GklaX+Sjvj24hsWNNUL4V0mOH2gHi7ViYw\n4O+7HnqS0+mbuxPNePGsfZQ3cdrNcCMrTJrpp30K6uOnX1M0EwrkHdjbfK8UE5GC\nj6IazTds7QKBgEpn0HQDQFMEZvMJJbNRBy/LyU8j1t6lMTUpsYj9F0JTu3XviEWH\nNZ/diq2SkAaerCJFcU1ccDIgsQNvmCidS3xD1lCijrBV30QGh4BZd9DJsRqglUfI\nF2bx+ghzyOrLanp/PUx7H+TS69i39NquyMSgyNiDmVWQfyWMPw3Xy2z1AoGAYOUI\n+0M7eCq1t+tjryEmdt52NRl8s3IHbQfbhuR6ZzvWMl5SaSWsnSELkbJmbro2FCvD\nlcBOk7N+GmL47YzWyYSKc4rwO4ktopzW9ZEJ57orowz4dQ+KRArETNUbOg8RG2Kq\nO93unqrOd1OFwH7Js8pBq30yfHUGWyxg9nib+LkCgYEAlwetMQl3K3zKpatW909g\nAz5L/JpEVgoJ/6XT2XIEXQ5mE1pKnchFHMYgtuNnGZQgc1skrjnHqkTUQcUgmTRR\nIkgig56kX1m8EXGaoGTn734T4sU7hkaxeCN9idHLlu0vuNLTPznuE2EDMzyjEYEo\nJIfIf/IOwyvCXwi9SjgKFkc=\n-----END PRIVATE KEY-----\n",
    "client_email": "firebase-adminsdk-fbsvc@povo-da-bahia-app.iam.gserviceaccount.com",
    "client_id": "100691981215750997426",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40povo-da-bahia-app.iam.gserviceaccount.com",
    "universe_domain": "googleapis.com"
  };
  if (!serviceAccount) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT environment variable is not set. Cannot seed database.");
  }
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

async function seedDatabase() {
  console.log('Starting database seed...');

  const batch = db.batch();

  // Seed Users
  // const users = [
  //   { uid: 'admin_user', name: 'Admin User', email: 'admin@example.com', subscriptionTier: 'admin', roles: ['admin'] },
  //   { uid: 'vendor_user', name: 'Artesanato da Ilha', email: 'vendor@example.com', subscriptionTier: 'vendor', roles: ['vendor'], stripeCustomerId: 'cus_QEZQq3vG3Z8gG9', stripeSubscriptionId: 'sub_1PRkKxRqyWJ3s2vP' },
  //   { uid: 'premium_user', name: 'Premium User', email: 'premium@example.com', subscriptionTier: 'premium' },
  //   { uid: 'free_user_1', name: 'Jorge M.', email: 'jorge@example.com', subscriptionTier: 'free', age: 34, gender: 'male', interestedIn: 'female', datingUsername: 'JorgeM', datingBio: 'Apaixonado por samba e um bom papo na beira do mar.', interests: ['Música ao Vivo', 'Praia', 'Culinária'], photos: ['https://i.pravatar.cc/400?u=jorge'] },
  //   { uid: 'free_user_2', name: 'Carla P.', email: 'carla@example.com', subscriptionTier: 'free', age: 29, gender: 'female', interestedIn: 'male', datingUsername: 'CarlaP', datingBio: 'Fotógrafa amadora e exploradora de novos sabores em Salvador.', interests: ['Fotografia', 'Viajar', 'Culinária'], photos: ['https://i.pravatar.cc/400?u=carla'] },
  //   { uid: 'worker_user_1', name: 'Encanador Veloz', services: ['Encanador'], mainService: 'Encanador', rating: 4.9, reviews: 125, id: 'worker_user_1_id' },
  // ];
  // users.forEach(user => {
  //   const { uid, ...data } = user;
  //   const ref = db.collection('users').doc(uid);
  //   batch.set(ref, data);
  // });
  // console.log('Users queued for seeding.');

  // // Seed Products
  // const products = [
  //   { name: 'Bolsa de Palha', price: 75.00, description: 'Bolsa de palha de buriti trançada à mão por artesãs locais. Perfeita para a praia ou para o dia a dia.', category: 'Acessórios', imageUrl: 'https://placehold.co/600x400', seller: 'Artesanato da Ilha', sellerId: 'vendor_user', sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", ratingCount: 1, averageRating: 5 },
  //   { name: 'Berimbau Profissional', price: 250.00, description: 'Berimbau de alta qualidade, feito com madeira de biriba e cabaça selecionada. Ideal para capoeiristas.', category: 'Instrumentos', imageUrl: 'https://placehold.co/600x400', seller: 'Artesanato da Ilha', sellerId: 'vendor_user', sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", ratingCount: 0, averageRating: 0 },
  // ];
  // products.forEach(product => {
  //   const ref = db.collection('products').doc();
  //   batch.set(ref, product);
  // });
  // console.log('Products queued for seeding.');
  
  // Seed Questions (Forum) with answers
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


  // // Seed Reports (Journalism)
  // const reports = [
  //     { author: "Povo da Bahia Bot", avatar: `https://i.pravatar.cc/150?u=bot`, handle: "@povo_bot", isVerified: true, corroborations: 0, comments: 0, createdAt: new Date(), originalContent: 'O festival de verão confirmou novas atrações de peso para a edição deste ano, prometendo agitar a cidade.', title: 'Festival de Verão anuncia novas atrações', summary: 'O festival de verão confirmou novas atrações de peso para a edição deste ano, prometendo agitar a cidade.', category: 'Cultura', imageUrl: 'https://placehold.co/600x400' },
  // ];
  // reports.forEach(report => {
  //   const ref = db.collection('reports').doc();
  //   batch.set(ref, report);
  // });
  // console.log('Reports queued for seeding.');

  // // Seed Social Posts with comments
  // const post1Ref = db.collection('posts').doc();
  // batch.set(post1Ref, { authorId: 'free_user_1', authorName: 'Jorge M.', authorAvatar: 'https://i.pravatar.cc/150?u=jorge', authorHandle: '@jorgem', content: 'Que dia lindo para uma caminhada no Farol da Barra!', likes: 15, commentsCount: 2, createdAt: new Date() });
  // const comment1p1Ref = post1Ref.collection('comments').doc();
  // batch.set(comment1p1Ref, { authorId: 'free_user_2', authorName: 'Carla P.', authorAvatar: 'https://i.pravatar.cc/150?u=carla', content: 'Aproveite! O pôr do sol aí é mágico.', createdAt: new Date() });
  // const comment2p1Ref = post1Ref.collection('comments').doc();
  // batch.set(comment2p1Ref, { authorId: 'premium_user', authorName: 'Premium User', authorAvatar: 'https://i.pravatar.cc/150?u=premium', content: 'Concordo! Melhor lugar da cidade.', createdAt: new Date() });

  // const post2Ref = db.collection('posts').doc();
  // batch.set(post2Ref, { authorId: 'free_user_2', authorName: 'Carla P.', authorAvatar: 'https://i.pravatar.cc/150?u=carla', authorHandle: '@carlap', content: 'Acabei de experimentar o acarajé da Dinha no Rio Vermelho. Simplesmente divino!', likes: 42, commentsCount: 1, createdAt: new Date() });
  // const comment1p2Ref = post2Ref.collection('comments').doc();
  // batch.set(comment1p2Ref, { authorId: 'vendor_user', authorName: 'Artesanato da Ilha', authorAvatar: 'https://i.pravatar.cc/150?u=vendor', content: 'O melhor de Salvador!', createdAt: new Date() });
  // console.log('Social posts and comments queued for seeding.');


  // // Seed Chats
  // const datingChatId = ['free_user_1', 'free_user_2'].sort().join('_');
  // const datingChatRef = db.collection('dating_chats').doc(datingChatId);
  // batch.set(datingChatRef, { participants: ['free_user_1', 'free_user_2'], lastMessage: 'Vamos combinar!', lastMessageTimestamp: new Date() });
  // const datingMsgRef = datingChatRef.collection('messages').doc();
  // batch.set(datingMsgRef, { senderId: 'free_user_1', content: 'Oi, tudo bem? Vi que também gosta de fotografia!', timestamp: new Date() });
  // const serviceChatId = ['free_user_1', 'worker_user_1_id'].sort().join('_');
  // const serviceChatRef = db.collection('service_chats').doc(serviceChatId);
  // batch.set(serviceChatRef, { participants: ['free_user_1', 'worker_user_1_id'], lastMessage: 'Preciso de um orçamento.', lastMessageTimestamp: new Date() });
  // console.log('Chats queued for seeding.');

  // // Seed Notifications
  // const notifRef = db.collection('notifications').doc();
  // batch.set(notifRef, { type: 'PATH_CROSSING', participants: ['free_user_1', 'free_user_2'], geohash: '75cmcrn', timestamp: new Date(), read: false, message: 'Você cruzou o caminho de um possível match!' });
  // console.log('Notifications queued for seeding.');
  
  // // Seed User Activity & Location
  // const activityRef = db.collection('user_activity').doc();
  // batch.set(activityRef, { userId: 'free_user_1', actionType: 'VIEW_PRODUCT', payload: { productId: 'some_product_id', productName: 'Bolsa de Palha', productCategory: 'Acessórios' }, timestamp: new Date() });
  // const locationHistoryRef = db.collection('user_location_history').doc('free_user_1').collection('history').doc();
  // batch.set(locationHistoryRef, { geohash: '75cmcrn', latitude: -12.97, longitude: -38.51, timestamp: new Date() });
  // console.log('User tracking data queued for seeding.');

  // // Seed other collections
  // const videoRef = db.collection('videos').doc();
  // batch.set(videoRef, { videoUrl: 'placeholder.mp4', prompt: 'A cinematic video of Pelourinho', locationName: 'Pelourinho', geohash: '75cmcrn', city: 'Salvador, Bahia, Brazil', createdAt: new Date() });
  // const quoteRef = db.collection('quote_requests').doc();
  // batch.set(quoteRef, { userId: 'free_user_1', providerId: 'worker_user_1_id', description: 'Vazamento na pia da cozinha.', status: 'pending_analysis', createdAt: new Date() });
  // const locationCacheRef = db.collection('locations').doc('salvador_bahia_brazil');
  // batch.set(locationCacheRef, { city: 'Salvador, Bahia, Brazil', places: [{ name: 'Pelourinho', address: 'Pelourinho, Salvador - BA', rating: 4.8, type: 'tourist_attraction', geohash: '75cmcrn', googleMapsUrl: 'https://maps.google.com' }], updatedAt: new Date() });
  // console.log('Miscellaneous collections queued for seeding.');


  // // Seed Video Prompts
  // const videoPrompts = [
  //     { prompt: 'AERIAL VIEW of the Farol da Barra lighthouse at sunset, with people watching from the grass', locationName: 'Farol da Barra', geohash: '75cmc28', isActive: true },
  //     { prompt: 'CLOSE UP on the hands of a baiana preparing acarajé in a street stall', locationName: 'Rio Vermelho', geohash: '75cmcqg', isActive: true },
  //     { prompt: 'SLOW MOTION shot of capoeira dancers in a roda at Pelourinho', locationName: 'Pelourinho', geohash: '75cmcrn', isActive: true },
  // ];
  // videoPrompts.forEach(prompt => {
  //   const ref = db.collection('video_prompts').doc();
  //   batch.set(ref, prompt);
  // });
  // console.log('Video Prompts queued for seeding.');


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

    