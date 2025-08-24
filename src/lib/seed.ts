
import 'dotenv/config';
import { db, auth } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { processProduct } from '@/ai/flows/process-product';
import { processReport } from '@/ai/flows/process-report';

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
    bio: 'Fotógrafa amadora e amante da cultura local. Sempre em busca de novos sabores e histórias.',
    interests: ['Fotografia', 'Culinária', 'Praia', 'Arte e Cultura'],
    datingUsername: 'AliceAstro',
    age: 28,
    gender: 'female',
    interestedIn: 'male',
    relationshipStatus: 'Solteira',
    datingBio: 'Explorando as cores e a vida da cidade através da minha lente. Adoraria encontrar alguém para compartilhar um acarajé e um pôr do sol na praia.',
    photos: [
        `https://i.pravatar.cc/500?u=user-alice`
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
        `https://i.pravatar.cc/500?u=user-bruno`
    ]
  },
  { 
    uid: 'user-carla', 
    email: 'carla@example.com',
    name: 'Artesanato da Ilha',
    roles: ['user', 'vendor'],
    subscriptionTier: 'vendor',
    bio: 'Artesã e dona da lojinha "Artesanato da Ilha". Crio peças únicas inspiradas na nossa terra.',
    interests: ['Arte e Cultura', 'Decoração', 'Praia'],
     photos: [
        `https://i.pravatar.cc/500?u=user-carla`
    ]
  },
  { 
    uid: 'user-diego', 
    email: 'diego@example.com',
    name: 'Diego Lima',
    roles: ['user', 'vendor'],
    subscriptionTier: 'vendor',
    isAvailableForImmediateJobs: false, // New field for the "go online" toggle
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
    interests: ['Tecnologia']
  }
];

const categories = [
    { id: 'acessorios', name: 'Acessórios', parentId: null, description: 'Brincos, colares, pulseiras e mais.', imageUrl: 'https://placehold.co/600x400?text=Acessórios' },
    { id: 'bolsas', name: 'Bolsas', parentId: 'acessorios', description: 'Bolsas de couro, palha e tecido.', imageUrl: 'https://placehold.co/600x400?text=Bolsas' },
    { id: 'instrumentos', name: 'Instrumentos', parentId: null, description: 'Instrumentos musicais típicos da Bahia.', imageUrl: 'https://placehold.co/600x400?text=Instrumentos' },
    { id: 'vestuario', name: 'Vestuário', parentId: null, description: 'Roupas com a cara da Bahia.', imageUrl: 'https://placehold.co/600x400?text=Vestuário' },
    { id: 'decoracao', name: 'Decoração', parentId: null, description: 'Itens para decorar sua casa com o axé da Bahia.', imageUrl: 'https://placehold.co/600x400?text=Decoração' },
    { id: 'tours', name: 'Tours', parentId: null, description: 'Passeios e experiências turísticas.', imageUrl: 'https://placehold.co/600x400?text=Tours' },
];

// --- MARKETPLACE DATA (RAW) ---
const rawProducts = [
    {
        id: 'prod1',
        name: 'Bolsa de Palha de Carnaúba',
        description: 'Uma bolsa de praia elegante e sustentável, feita à mão por artesãos locais com palha de carnaúba trançada. Perfeita para um dia de sol. Leve, espaçosa e com um toque rústico-chique.',
        price: 75.50,
        sellerId: 'user-carla',
        onSale: true,
        salePrice: 59.90,
    },
    {
        id: 'prod2',
        name: 'Berimbau Profissional de Madeira',
        description: 'Instrumento de capoeira autêntico, feito com madeira de biriba selecionada e cabaça de alta qualidade. Sonoridade incrível para rodas de capoeira e apresentações.',
        price: 120.00,
        sellerId: 'user-bruno', // Reusing user for example
        onSale: false,
        salePrice: null,
    },
    {
        id: 'prod3',
        name: 'Camiseta Estampada Axé',
        description: 'Camiseta 100% algodão com estampa vibrante inspirada na cultura baiana. Confortável e cheia de estilo.',
        price: 45.00,
        sellerId: 'user-carla',
        onSale: false,
        salePrice: null,
    },
    {
        id: 'prod4',
        name: 'Escultura de Parede Sol',
        description: 'Peça de decoração única para trazer a energia do sol da Bahia para sua casa. Esculpida e pintada à mão.',
        price: 250.00,
        sellerId: 'user-carla',
        onSale: true,
        salePrice: 225.00,
    },
    {
        id: 'prod5',
        name: 'Pulseira de Búzios',
        description: 'Pulseira artesanal com búzios naturais e fecho ajustável. Um amuleto de sorte e proteção.',
        price: 15.00,
        sellerId: 'user-carla',
        onSale: false,
        salePrice: null,
    },
    {
        id: 'prod6',
        name: 'Pandeiro de Couro Profissional',
        description: 'Pandeiro com corpo de madeira e pele de couro, ideal para samba de roda e apresentações musicais. Som nítido e profissional.',
        price: 180.00,
        sellerId: 'user-bruno',
        onSale: false,
        salePrice: null,
    },
];


// --- JOURNALISM/REPORTS DATA (RAW) ---
const rawReports = [
    {
        id: 'report1',
        content: 'O Festival de Verão, um dos eventos mais aguardados do calendário local, acaba de anunciar mais três grandes nomes para o line-up de 2025. A organização também revelou a criação de um novo espaço, o "Palco Ponte", que promete integrar diferentes ritmos e artistas em performances únicas e colaborativas. A expectativa é que o novo formato atraia um público ainda maior e mais diverso para a Arena.',
        author: 'Povo da Bahia Bot',
        avatar: `https://i.pravatar.cc/150?u=bot_cultura`,
        handle: "@povo_bot",
        isVerified: true,
        comments: 12,
    }
];

// --- FORUM/QUESTIONS DATA ---
const questions = [
    {
        id: 'q1',
        title: 'Qual a melhor moqueca da cidade, na opinião de vocês?',
        content: 'Estou com uns amigos vindo de fora e queria levar eles no melhor lugar pra comer uma moqueca de verdade. O que vocês recomendam?',
        category: 'Dicas Locais',
        author: 'Jorge M.',
        answers: 3,
        geohash: 'd1mz' // Geohash for a generic location
    }
];

// --- SOCIAL FEED/POSTS DATA ---
const posts = [
    {
        id: 'post1',
        content: 'Dia incrível hoje na praia! O mar estava perfeito. ☀️ #verão #praia',
        authorId: 'user-bruno',
        authorName: 'Bruno Carvalho',
        authorAvatar: `https://i.pravatar.cc/150?u=user-bruno`,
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
        services: ['Encanador', 'Eletricista'],
        bio: 'Marido de aluguel especialista em hidráulica e elétrica. Atendimento rápido e de confiança em toda a região.',
        averageRating: 4.9,
        reviewCount: 89,
        photos: ['https://placehold.co/800x600?text=Diego+Trabalhando'],
        availability: { /* same as user-diego */ }
    }
];

// --- VIDEO PROMPTS ---
const videoPrompts = [
    { prompt: "Pessoas dançando capoeira em uma praça histórica ao pôr do sol", locationName: "Centro Histórico", geohash: "d1mz", isActive: true },
    { prompt: "Vista aérea de um farol com o mar agitado", locationName: "Farol", geohash: "d1my", isActive: true },
    { prompt: "Uma baiana vendendo acarajé em seu tabuleiro colorido em uma rua movimentada", locationName: "Rua do Comércio", geohash: "d1mz", isActive: true },
];

async function processWithAI() {
    console.log("Starting AI processing for seed data...");

    const processedData = {
        products: [] as any[],
        reports: [] as any[],
    };

    // Process Products
    for (const rawProduct of rawProducts) {
        try {
            console.log(`Processing product: ${rawProduct.name}`);
            const aiData = await processProduct({
                name: rawProduct.name,
                description: rawProduct.description,
                sellerId: rawProduct.sellerId,
            });

            const seller = users.find(u => u.uid === rawProduct.sellerId);
            const category = categories.find(c => c.name === aiData.category);

            processedData.products.push({
                ...rawProduct,
                description: aiData.enhancedDescription,
                categoryName: aiData.category, // Keep name for display if needed
                categoryId: category?.id || null, // Link to category ID
                imageUrl: aiData.imageUrl,
                seller: seller?.name || 'Vendedor Local',
                averageRating: 4.8,
                ratingCount: 25,
            });
        } catch (e) {
            console.error(`Failed to process product ${rawProduct.name}`, e);
        }
    }
     console.log("Finished processing products.");

    // Process Reports
    for (const rawReport of rawReports) {
        try {
            console.log(`Processing report...`);
            const aiData = await processReport({ reportContent: rawReport.content, category: 'Cultura' });
             processedData.reports.push({
                ...rawReport,
                title: aiData.title,
                summary: aiData.summary,
                category: aiData.category,
                imageUrl: aiData.imageUrl,
                originalContent: rawReport.content,
            });
        } catch (e) {
            console.error(`Failed to process report`, e);
        }
    }
    console.log("Finished processing reports.");


    return processedData;
}


async function seedDatabase() {
  console.log('Starting database seed...');
  
  const aiData = await processWithAI();
  const batch = db.batch();

  // Seed Users
  users.forEach(user => {
    const { uid, ...userData } = user;
    const ref = db.collection('users').doc(uid);
    batch.set(ref, { ...userData, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${users.length} users for seeding.`);
  
  // Seed Categories
  categories.forEach(category => {
    const ref = db.collection('categories').doc(category.id);
    batch.set(ref, { 
      name: category.name,
      parentId: category.parentId,
      description: category.description,
      imageUrl: category.imageUrl
    });
  });
  console.log(`Prepared ${categories.length} categories for seeding.`);


  // Seed AI-processed Products
  aiData.products.forEach(product => {
    const ref = db.collection('products').doc(product.id);
    batch.set(ref, { ...product, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${aiData.products.length} products for seeding.`);

  // Seed AI-processed Reports
  aiData.reports.forEach(report => {
    const ref = db.collection('reports').doc(report.id);
    batch.set(ref, { ...report, createdAt: FieldValue.serverTimestamp() });
  });
  console.log(`Prepared ${aiData.reports.length} reports for seeding.`);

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
    const provider = users.find(u => u.uid === service.userId);
    batch.set(ref, { ...service, availability: provider?.availability, subscriptionTier: 'vendor', createdAt: FieldValue.serverTimestamp() });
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

    