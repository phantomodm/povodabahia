
import 'dotenv/config';
import { db, auth } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

/**
 * =================================================================
 * POVO DA BAHIA SUPER-APP DATABASE SEED SCRIPT
 * =================================================================
 * This script populates the Firestore database with realistic-looking
 * data to showcase all the application's features for marketing,
 * demos, and initial user engagement.
 *
 * To run: `npm run db:seed`
 * =================================================================
 */


// --- USER DATA ---
const users = [
  { 
    uid: 'user-alice', 
    email: 'alice@example.com',
    name: 'Alice Santos',
    roles: ['user'],
    subscriptionTier: 'premium',
    bio: 'Fotógrafa amadora e amante da cultura baiana. Sempre em busca de novos sabores e histórias.',
    interests: ['Fotografia', 'Culinária', 'Praia', 'Arte e Cultura'],
    datingUsername: 'AliceAstro',
    age: 28,
    gender: 'female',
    interestedIn: 'male',
    relationshipStatus: 'Solteira',
    datingBio: 'Explorando as cores e a vida de Salvador através da minha lente. Adoraria encontrar alguém para compartilhar um acarajé e um pôr do sol na Barra.',
    photos: [
        'https://i.pravatar.cc/500?u=alice'
    ],
    psychologicalProfile: {
        lifeStage: 'Explorando novas conexões',
        communicationStyle: 'Artística e expressiva',
        socialPreference: 'Prefere pequenos encontros íntimos',
        summary: 'Uma alma criativa e curiosa, apaixonada pela beleza do dia a dia.'
    }
  },
  { 
    uid: 'user-bruno', 
    email: 'bruno@example.com',
    name: 'Bruno Carvalho',
    roles: ['user'],
    subscriptionTier: 'free',
    bio: 'Músico, surfista e apaixonado por um bom papo. Toco violão em barzinhos pela cidade.',
    interests: ['Música ao Vivo', 'Praia', 'Esportes', 'Viajar'],
    datingUsername: 'BrunoSurfista',
    age: 32,
    gender: 'male',
    interestedIn: 'female',
    relationshipStatus: 'Solteiro',
    datingBio: 'Entre uma onda e outra, gosto de compor e descobrir novos sons. Procuro uma parceira para dividir a música e a vida.',
     photos: [
        'https://i.pravatar.cc/500?u=bruno'
    ]
  },
  { 
    uid: 'user-carla', 
    email: 'carla@example.com',
    name: 'Carla Dias',
    roles: ['user', 'vendor'],
    subscriptionTier: 'vendor',
    bio: 'Artesã e dona da lojinha "Artesanato da Ilha". Crio peças únicas inspiradas na nossa terra.',
    interests: ['Arte e Cultura', 'Decoração', 'Praia'],
     photos: [
        'https://i.pravatar.cc/500?u=carla'
    ]
  },
  { 
    uid: 'user-diego', 
    email: 'diego@example.com',
    name: 'Diego Lima',
    roles: ['user', 'vendor'],
    subscriptionTier: 'vendor',
    bio: 'Encanador e eletricista nas horas vagas. Resolvo qualquer perrengue com um sorriso no rosto!',
    interests: ['Serviços', 'Futebol', 'Cinema'],
    availability: {
        hours: [
            { day: 'Segunda-feira', startTime: '09:00', endTime: '18:00', enabled: true },
            { day: 'Terça-feira', startTime: '09:00', endTime: '18:00', enabled: true },
            { day: 'Quarta-feira', startTime: '09:00', endTime: '18:00', enabled: true },
            { day: 'Quinta-feira', startTime: '09:00', endTime: '18:00', enabled: true },
            { day: 'Sexta-feira', startTime: '09:00', endTime: '18:00', enabled: true },
            { day: 'Sábado', startTime: '10:00', endTime: '14:00', enabled: false },
            { day: 'Domingo', startTime: '10:00', endTime: '14:00', enabled: false },
        ],
        dateOverrides: []
    }
  },
  {
    uid: 'admin-user',
    email: 'admin@povo.app',
    name: 'Admin Povo',
    roles: ['admin', 'user'],
    subscriptionTier: 'premium',
    bio: 'Administrador da plataforma Povo da Bahia.',
    interests: ['Tecnologia', 'Comunidade']
  }
];

// --- MARKETPLACE DATA ---
const products = [
    {
        id: 'prod1',
        name: 'Bolsa de Palha de Carnaúba',
        description: 'Bolsa de praia elegante e sustentável, feita à mão por artesãos locais com palha de carnaúba trançada. Perfeita para um dia de sol na Barra.',
        price: 75.50,
        category: 'Acessórios',
        seller: 'Artesanato da Ilha',
        sellerId: 'user-carla',
        sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP", // Example account
        imageUrl: 'https://placehold.co/600x400',
        onSale: true,
        salePrice: 59.90,
        averageRating: 4.8,
        ratingCount: 25,
    },
    {
        id: 'prod2',
        name: 'Berimbau Profissional de Madeira',
        description: 'Instrumento de capoeira autêntico, feito com madeira de biriba selecionada e cabaça de alta qualidade. Sonoridade incrível para rodas de capoeira.',
        price: 120.00,
        category: 'Instrumentos',
        seller: 'Oficina do Mestre',
        sellerId: 'user-bruno', // Reusing user for example
        sellerStripeAccountId: "acct_1PQ6Q1RqyWJ3s2vP",
        imageUrl: 'https://placehold.co/600x400',
        onSale: false,
        salePrice: null,
        averageRating: 4.9,
        ratingCount: 18,
    },
];

// --- JOURNALISM/REPORTS DATA ---
const reports = [
    {
        id: 'report1',
        title: 'Festival de Verão Anuncia Novas Atrações e Palco Inovador',
        summary: 'A organização do Festival de Verão de Salvador divulgou hoje mais três grandes nomes para o line-up de 2025, além de apresentar o novo "Palco Ponte", que promete integrar diferentes ritmos e artistas em performances únicas.',
        category: 'Cultura',
        author: 'Povo da Bahia Bot',
        avatar: `https://i.pravatar.cc/150?u=bot_cultura`,
        handle: "@povo_bot",
        isVerified: true,
        comments: 12,
        imageUrl: 'https://placehold.co/600x400',
    }
];

// --- FORUM/QUESTIONS DATA ---
const questions = [
    {
        id: 'q1',
        title: 'Qual a melhor moqueca de Salvador, na opinião de vocês?',
        category: 'Dicas Locais',
        author: 'Jorge M.',
        answers: 3,
        geohash: 'd1mz' // Geohash for Salvador
    }
];

// --- SOCIAL FEED/POSTS DATA ---
const posts = [
    {
        id: 'post1',
        content: 'Dia incrível hoje no Porto da Barra! O mar estava perfeito. ☀️ #Salvador #Bahia',
        authorId: 'user-bruno',
        authorName: 'Bruno Carvalho',
        authorAvatar: 'https://i.pravatar.cc/150?u=bruno',
        authorHandle: '@brunosurfista',
        likes: 42,
        commentsCount: 3,
        geohash: 'd1mz',
    }
];

// --- SERVICES DATA ---
const services = [
    {
        id: 'provider1',
        userId: 'user-diego',
        name: 'Diego Lima - Reparos Residenciais',
        mainService: 'Encanador',
        bio: 'Marido de aluguel especialista em hidráulica e elétrica. Atendimento rápido e de confiança em toda a região de Salvador.',
        averageRating: 4.9,
        reviewCount: 89,
        photos: ['https://placehold.co/800x600?text=Diego+Trabalhando'],
        availability: { /* same as user-diego */ }
    }
];

// --- VIDEO PROMPTS ---
const videoPrompts = [
    { prompt: "Pessoas dançando capoeira no Pelourinho ao pôr do sol", locationName: "Pelourinho", geohash: "d1mz", isActive: true },
    { prompt: "Vista aérea do Farol da Barra com o mar agitado", locationName: "Farol da Barra", geohash: "d1my", isActive: true },
    { prompt: "Uma baiana vendendo acarajé em seu tabuleiro colorido em Rio Vermelho", locationName: "Rio Vermelho", geohash: "d1mz", isActive: true },
];


async function seedDatabase() {
  console.log('Starting database seed...');
  const batch = db.batch();

  // Seed Users
  users.forEach(user => {
    const { uid, ...userData } = user;
    const ref = db.collection('users').doc(uid);
    batch.set(ref, { ...userData, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${users.length} users for seeding.`);

  // Seed Products
  products.forEach(product => {
    const ref = db.collection('products').doc(product.id);
    batch.set(ref, { ...product, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${products.length} products for seeding.`);

  // Seed Reports
  reports.forEach(report => {
    const ref = db.collection('reports').doc(report.id);
    batch.set(ref, { ...report, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${reports.length} reports for seeding.`);

  // Seed Questions
  questions.forEach(q => {
    const ref = db.collection('questions').doc(q.id);
    batch.set(ref, { ...q, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${questions.length} questions for seeding.`);

  // Seed Posts
  posts.forEach(post => {
    const ref = db.collection('posts').doc(post.id);
    batch.set(ref, { ...post, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${posts.length} posts for seeding.`);
  
  // Seed Services
  services.forEach(service => {
    const ref = db.collection('services').doc(service.id);
    batch.set(ref, { ...service, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${services.length} services for seeding.`);

  // Seed Video Prompts
  videoPrompts.forEach(prompt => {
      const ref = db.collection('video_prompts').doc();
      batch.set(ref, prompt);
  });
  console.log(`Prepared ${videoPrompts.length} video prompts for seeding.`);


  try {
    await batch.commit();
    console.log('Database seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

seedDatabase().then(() => {
    console.log('Seed script finished.');
    process.exit(0);
}).catch((error) => {
    console.error('Unhandled error in seed script:', error);
    process.exit(1);
});
