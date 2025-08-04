const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Ev2024!Batarya*';

// Middleware yapılandırması
// CORS ayarlarını güncelle (14. satır civarı)
// CORS ayarlarını güncelle
// Middleware yapılandırması
app.use(cors({
  origin: [
    'http://localhost:3000', 
    'http://localhost:3001', 
    'http://127.0.0.1:5500', 
    'http://localhost:5500',
    'http://localhost:8080',
    'http://127.0.0.1:8080',
    'file://',
    '*' // Geliştirme için tüm originlere izin ver
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving - DÜZELTME
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/backend/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/resimler', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../')));

// Resim erişim testi endpoint'i ekle
app.get('/test-image/:filename', (req, res) => {
  const filename = req.params.filename;
  const imagePath = path.join(__dirname, 'uploads', filename);
  
  if (fs.existsSync(imagePath)) {
    res.sendFile(imagePath);
  } else {
    res.status(404).json({ error: 'Resim bulunamadı', path: imagePath });
  }
});

// Admin şifre kontrolü middleware - EKLENECEK (yaklaşık 23. satır civarı)
function checkAdminPassword(req, res, next) {
  const providedPassword = req.headers['x-admin-password'];
  if (providedPassword !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Yetkisiz erişim' });
  }
  next();
}

// MongoDB bağlantısı
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ev_batarya_db';
let db;
let client;

async function connectToMongoDB() {
  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db();
    console.log('MongoDB bağlantısı başarılı!');
    
    // Sample data'yı MongoDB'ye ekle
    await initializeSampleData();
  } catch (error) {
    console.error('MongoDB bağlantı hatası:', error);
    process.exit(1);
  }
}

// Sample data'yı MongoDB'ye ekle
async function initializeSampleData() {
  try {
    // News collection'ını kontrol et ve sample data ekle
    const newsCollection = db.collection('news');
    const newsCount = await newsCollection.countDocuments();
    
    if (newsCount === 0) {
      const sampleNews = [
        {
          title: 'Elektrikli Araçlarda Yeni Dönem',
          summary: 'Elektrikli araçlar hızla yaygınlaşıyor...',
          content: 'Elektrikli araçlar hızla yaygınlaşıyor... Detaylı içerik burada.',
          image: '/backend/uploads/2020-Audi-E-Tron-Sportback-11.jpg',
          category: 'haber',
          date: '2024-07-13',
          createdAt: new Date()
        },
        {
          title: 'Şarj İstasyonları Artıyor',
          summary: 'Türkiye genelinde şarj istasyonları sayısı artıyor...',
          content: 'Türkiye genelinde şarj istasyonları sayısı artıyor... Detaylı içerik burada.',
          image: '/backend/uploads/2021-volkswagen-id.4-exterior-in-motion.jpg',
          category: 'haber',
          date: '2024-07-13',
          createdAt: new Date()
        },
        {
          title: '2025 Mercedes EQS Tanıtıldı',
          summary: 'Mercedes-Benz, yeni EQS modeliyle elektrikli lüksü yeniden tanımlıyor.',
          content: '2025 Mercedes EQS, gelişmiş batarya teknolojisi ve 800 km menziliyle dikkat çekiyor...',
          image: '/backend/uploads/2025-mercedes-benz-eqs-exterior-113-6616f12b6d591.avif',
          category: 'haber',
          date: '2024-07-13',
          createdAt: new Date()
        },
        {
          title: 'Hyundai Ioniq 5: 2024 Güncellemesi',
          summary: 'Hyundai Ioniq 5, yeni donanım ve yazılım güncellemeleriyle geliyor.',
          content: '2024 Ioniq 5, daha hızlı şarj ve gelişmiş sürüş asistanları sunuyor...',
          image: '/backend/uploads/ioniq5-2024-og.jpg',
          category: 'haber',
          date: '2024-07-13',
          createdAt: new Date()
        },
        {
          title: 'Audi e-tron Sportback Türkiye\'de',
          summary: 'Audi\'nin elektrikli SUV modeli e-tron Sportback, Türkiye yollarında.',
          content: 'Audi e-tron Sportback, sportif tasarımı ve 400 km menziliyle öne çıkıyor...',
          image: '/backend/uploads/2020-Audi-E-Tron-Sportback-11.jpg',
          category: 'haber',
          date: '2024-07-13',
          createdAt: new Date()
        },
        {
          title: 'Tesla Model S 2025: Performans Zirvesi',
          summary: 'Tesla, yeni Model S ile performans ve menzilde sınırları zorluyor.',
          content: '2025 Model S, 0-100 km/s hızlanmasını 2 saniyede tamamlıyor...',
          image: '/backend/uploads/2025-tesla-model-s-1-672d42e172407.avif',
          category: 'haber',
          date: '2024-07-13',
          createdAt: new Date()
        }
      ];
      await newsCollection.insertMany(sampleNews);
      console.log('Sample news data eklendi');
    }

    // Models collection'ını kontrol et ve sample data ekle
    const modelsCollection = db.collection('models');
    const modelsCount = await modelsCollection.countDocuments();
    
    if (modelsCount === 0) {
      const sampleModels = [
        {
          brand: 'Tesla',
          model: 'Model S',
          content: 'Uzun menzili ve yüksek performansıyla öne çıkan lüks elektrikli sedan.',
          price: '1,200,000',
          battery: '100 kWh',
          range: '650 km',
          trdeVar: true,
          image: '/backend/uploads/2025-tesla-model-s-1-672d42e172407.avif',
          brandLogo: '',
          createdAt: new Date()
        },
        {
          brand: 'BMW',
          model: 'iX',
          content: 'Modern tasarım, ileri teknoloji ve konforu bir arada sunan SUV.',
          price: '1,500,000',
          battery: '105 kWh',
          range: '600 km',
          trdeVar: true,
          image: '/backend/uploads/BMW_iX_IAA_2021_1X7A0204.jpg',
          brandLogo: '',
          createdAt: new Date()
        }
      ];
      await modelsCollection.insertMany(sampleModels);
      console.log('Sample models data eklendi');
    }

    // Infos collection'ını kontrol et ve sample data ekle
    const infosCollection = db.collection('infos');
    const infosCount = await infosCollection.countDocuments();
    
    if (infosCount === 0) {
      const sampleInfos = [
        {
          title: 'Elektrikli Araç Nedir?',
          summary: 'Elektrikli araçlar, fosil yakıt yerine elektrik enerjisiyle çalışan çevre dostu ulaşım araçlarıdır.',
          createdAt: new Date()
        },
        {
          title: 'Şarj Teknolojileri',
          summary: 'AC ve DC hızlı şarj, evde ve istasyonda şarj yöntemleri hakkında temel bilgiler.',
          createdAt: new Date()
        }
      ];
      await infosCollection.insertMany(sampleInfos);
      console.log('Sample infos data eklendi');
    }
  } catch (error) {
    console.error('Sample data ekleme hatası:', error);
  }
}

// MongoDB collections helper functions
function getNewsCollection() {
  return db.collection('news');
}

function getModelsCollection() {
  return db.collection('models');
}

function getInfosCollection() {
  return db.collection('infos');
}

// Multer ayarları
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
// Multer yapılandırmasını güncelle (175. satır civarı)
const upload = multer({ storage });
// Multer ayarlarını güncelle (208. satır civarı)
const uploadMultiple = multer({ storage }).fields([
  { name: 'coverImage', maxCount: 1 },
  { name: 'detailImages', maxCount: 20 } // 5'ten 20'ye çıkarıldı
]);

// Yeni haber ekle endpoint'ini güncelle (211. satır civarı)
app.post('/api/news', checkAdminPassword, uploadMultiple, async (req, res) => {
  try {
    const newsCollection = getNewsCollection();
    const newsCount = await newsCollection.countDocuments();
    if (newsCount >= 10) {
      return res.status(400).json({ error: 'En fazla 10 haber eklenebilir.' });
    }
    
    const { title, summary, content, category, date } = req.body;
    let coverImage = '';
    let detailImages = [];
    
    // Kapak fotoğrafını işle
    if (req.files && req.files.coverImage && req.files.coverImage[0]) {
      coverImage = '/backend/uploads/' + req.files.coverImage[0].filename;
    }
    
    // Detay fotoğraflarını işle
    if (req.files && req.files.detailImages) {
      detailImages = req.files.detailImages.map(file => '/backend/uploads/' + file.filename);
    }
    
    const newNews = {
      title,
      summary,
      content,
      coverImage, // Kapak fotoğrafı ayrı
      detailImages, // Detay fotoğrafları ayrı
      images: [coverImage, ...detailImages].filter(img => img), // Geriye uyumluluk için
      image: coverImage, // Geriye uyumluluk için ana resim
      category,
      date: date || new Date().toISOString().slice(0, 10),
      createdAt: new Date()
    };
    
    const result = await newsCollection.insertOne(newNews);
    res.status(201).json({ ...newNews, id: result.insertedId.toString(), _id: undefined });
  } catch (error) {
    console.log('Gelen dosyalar:', req.files); // Debug için ekleyin
    console.log('Kapak fotoğrafı:', req.files?.coverImage);
    console.log('Detay fotoğrafları:', req.files?.detailImages);
    res.status(500).json({ error: 'Haber eklenirken hata oluştu' });
  }
});

// Haber güncelleme endpoint'ini de güncelle (yaklaşık 264. satır)
// Haber güncelleme endpoint'ini güncelle (246. satır civarı)
app.put('/api/news/:id', checkAdminPassword, uploadMultiple, async (req, res) => {
  try {
    const newsCollection = getNewsCollection();
    const { title, summary, content, category, date, imagesToDelete } = req.body;
    
    // Mevcut haberi al
    const existingNews = await newsCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!existingNews) {
      return res.status(404).json({ error: 'Haber bulunamadı.' });
    }
    
    const updateData = { title, summary, content, category, date };
    
    // Mevcut resimleri al
    let currentCoverImage = existingNews.coverImage || '';
    let currentDetailImages = existingNews.detailImages || [];
    let currentImages = existingNews.images || [];
    
    // Silinecek resimleri kaldır
    if (imagesToDelete) {
      const imagesToDeleteArray = imagesToDelete.split(',').filter(img => img.trim());
      
      // Kapak fotoğrafını kontrol et
      if (imagesToDeleteArray.includes(currentCoverImage)) {
        currentCoverImage = '';
      }
      
      // Detay fotoğraflarından sil
      currentDetailImages = currentDetailImages.filter(img => !imagesToDeleteArray.includes(img));
      currentImages = currentImages.filter(img => !imagesToDeleteArray.includes(img));
      
      // Fiziksel dosyaları da sil
      imagesToDeleteArray.forEach(imagePath => {
        const fullPath = path.join(__dirname, 'uploads', imagePath.replace('/backend/uploads/', ''));
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      });
    }
    
    // Yeni kapak fotoğrafı yüklendiyse
    if (req.files && req.files.coverImage && req.files.coverImage[0]) {
      // Eski kapak fotoğrafını sil
      if (currentCoverImage) {
        const oldCoverPath = path.join(__dirname, 'uploads', currentCoverImage.replace('/backend/uploads/', ''));
        if (fs.existsSync(oldCoverPath)) {
          fs.unlinkSync(oldCoverPath);
        }
      }
      currentCoverImage = '/backend/uploads/' + req.files.coverImage[0].filename;
    }
    
    // Yeni detay fotoğrafları yüklendiyse
    if (req.files && req.files.detailImages) {
      const newDetailImages = req.files.detailImages.map(file => '/backend/uploads/' + file.filename);
      currentDetailImages = [...currentDetailImages, ...newDetailImages];
    }
    
    // Güncellenmiş resim listesini oluştur
    currentImages = [currentCoverImage, ...currentDetailImages].filter(img => img);
    
    // Güncellenmiş verileri kaydet
    updateData.coverImage = currentCoverImage;
    updateData.detailImages = currentDetailImages;
    updateData.images = currentImages; // Geriye uyumluluk
    updateData.image = currentCoverImage; // Geriye uyumluluk
    
    const result = await newsCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updateData }
    );
    
    const updatedNews = await newsCollection.findOne({ _id: new ObjectId(req.params.id) });
    res.json({ ...updatedNews, id: updatedNews._id.toString(), _id: undefined });
  } catch (error) {
    console.error('Haber güncelleme hatası:', error);
    res.status(500).json({ error: 'Haber güncellenirken hata oluştu' });
  }
});

// Haberi sil (MongoDB'den)
app.delete('/api/news/:id', checkAdminPassword, async (req, res) => {
  try {
    const newsCollection = getNewsCollection();
    const result = await newsCollection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Haber bulunamadı.' });
    }
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: 'Haber silinirken hata oluştu' });
  }
});

// Modelleri listele (MongoDB'den)
app.get('/api/models', async (req, res) => {
  try {
    const modelsCollection = getModelsCollection();
    const models = await modelsCollection.find({}).toArray();
    const modelsWithId = models.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    }));
    res.json(modelsWithId);
  } catch (error) {
    res.status(500).json({ error: 'Modeller yüklenirken hata oluştu' });
  }
});

// Yeni model ekle (MongoDB'ye) - 310. satırdan itibaren değiştir
app.post('/api/models', checkAdminPassword, upload.single('image'), async (req, res) => {
  try {
    const modelsCollection = getModelsCollection();
    const { brand, model, content, price, battery, range, trdeVar, brandLogo } = req.body;
    let image = req.body.image || '';
    if (req.file) {
      image = '/backend/uploads/' + req.file.filename;
    }
    
    const newModel = {
      brand,
      model,
      content,
      price,
      battery,
      range,
      trdeVar: trdeVar === 'true' || trdeVar === true,
      image,
      brandLogo,
      createdAt: new Date()
    };
    
    const result = await modelsCollection.insertOne(newModel);
    res.status(201).json({ ...newModel, id: result.insertedId.toString(), _id: undefined });
  } catch (error) {
    res.status(500).json({ error: 'Model eklenirken hata oluştu' });
  }
});

// Model güncelle (MongoDB'de)
app.put('/api/models/:id', checkAdminPassword, upload.single('image'), async (req, res) => {
  try {
    const modelsCollection = getModelsCollection();
    const { brand, model, content, price, battery, range, trdeVar, brandLogo } = req.body;
    
    const updateData = { brand, model, content, price, battery, range, trdeVar: trdeVar === 'true' || trdeVar === true, brandLogo };
    if (req.file) {
      updateData.image = '/backend/uploads/' + req.file.filename;
    } else if (req.body.image) {
      updateData.image = req.body.image;
    }
    
    const result = await modelsCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updateData }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'Model bulunamadı.' });
    }
    
    const updatedModel = await modelsCollection.findOne({ _id: new ObjectId(req.params.id) });
    res.json({ ...updatedModel, id: updatedModel._id.toString(), _id: undefined });
  } catch (error) {
    res.status(500).json({ error: 'Model güncellenirken hata oluştu' });
  }
});

// Model sil (MongoDB'den)
app.delete('/api/models/:id', checkAdminPassword, async (req, res) => {
  try {
    const modelsCollection = getModelsCollection();
    const result = await modelsCollection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Model bulunamadı.' });
    }
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: 'Model silinirken hata oluştu' });
  }
});

// Bilgileri listele (MongoDB'den)
app.get('/api/infos', async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const infos = await infosCollection.find({}).toArray();
    const infosWithId = infos.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    }));
    res.json(infosWithId);
  } catch (error) {
    res.status(500).json({ error: 'Bilgiler yüklenirken hata oluştu' });
  }
});

// Yeni bilgi ekle (MongoDB'ye)
app.post('/api/infos', checkAdminPassword, async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const { title, summary } = req.body;
    
    const newInfo = {
      title,
      summary,
      createdAt: new Date()
    };
    
    const result = await infosCollection.insertOne(newInfo);
    res.status(201).json({ ...newInfo, id: result.insertedId.toString(), _id: undefined });
  } catch (error) {
    res.status(500).json({ error: 'Bilgi eklenirken hata oluştu' });
  }
});

// Bilgi sil (MongoDB'den)
app.delete('/api/infos/:id', checkAdminPassword, async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const result = await infosCollection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Bilgi bulunamadı.' });
    }
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: 'Bilgi silinirken hata oluştu' });
  }
});

// Tek bir bilgiyi getir (MongoDB'den)
app.get('/api/infos/:id', async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const info = await infosCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!info) return res.status(404).json({ error: 'Bilgi bulunamadı.' });
    res.json({ ...info, id: info._id.toString(), _id: undefined });
  } catch (error) {
    res.status(404).json({ error: 'Bilgi bulunamadı.' });
  }
});

// Haberleri listele (MongoDB'den)
app.get('/api/news', async (req, res) => {
  try {
    const newsCollection = getNewsCollection();
    const news = await newsCollection.find({}).toArray();
    const newsWithId = news.map(item => ({
      ...item,
      id: item._id.toString(),
      _id: undefined
    }));
    res.json(newsWithId);
  } catch (error) {
    console.error('News fetch error:', error);
    res.status(500).json({ error: 'Haberler yüklenirken hata oluştu' });
  }
});

// Tek bir haberi getir (MongoDB'den) - EKLENDİ
app.get('/api/news/:id', async (req, res) => {
  try {
    const newsCollection = getNewsCollection();
    const news = await newsCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!news) {
      return res.status(404).json({ error: 'Haber bulunamadı!' });
    }
    res.json({ ...news, id: news._id.toString(), _id: undefined });
  } catch (error) {
    console.error('News detail fetch error:', error);
    res.status(404).json({ error: 'Haber bulunamadı!' });
  }
});

// Yeni bilgi ekle (MongoDB'ye)
app.post('/api/infos', checkAdminPassword, async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const { title, summary } = req.body;
    
    const newInfo = {
      title,
      summary,
      createdAt: new Date()
    };
    
    const result = await infosCollection.insertOne(newInfo);
    res.status(201).json({ ...newInfo, id: result.insertedId.toString(), _id: undefined });
  } catch (error) {
    res.status(500).json({ error: 'Bilgi eklenirken hata oluştu' });
  }
});

// Bilgi sil (MongoDB'den)
app.delete('/api/infos/:id', checkAdminPassword, async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const result = await infosCollection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Bilgi bulunamadı.' });
    }
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: 'Bilgi silinirken hata oluştu' });
  }
});

// Tek bir bilgiyi getir (MongoDB'den)
app.get('/api/infos/:id', async (req, res) => {
  try {
    const infosCollection = getInfosCollection();
    const info = await infosCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!info) return res.status(404).json({ error: 'Bilgi bulunamadı.' });
    res.json({ ...info, id: info._id.toString(), _id: undefined });
  } catch (error) {
    res.status(404).json({ error: 'Bilgi bulunamadı.' });
  }
});

// BU 3 SATIRI SİLİN! (458-460. satırlar)
// app.listen(PORT, () => {
//   console.log(`Server is running on http://localhost:${PORT}`);
// });

// MongoDB bağlantısını başlat ve sunucuyu çalıştır
connectToMongoDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}).catch(error => {
  console.error('Sunucu başlatılamadı:', error);
  process.exit(1);
});

// MongoDB Atlas IP Whitelist kontrolü:**
// MongoDB Atlas > Network Access
// `0.0.0.0/0` (Allow access from anywhere) eklenmiş olmalı
//
// MongoDB Atlas Database User kontrolü:**
// Database Access > Database Users
// Kullanıcının "Read and write to any database" yetkisi olmalı
//
// ### Deployment Sonrası:**
//
// 1. Environment variable'ı güncelledikten sonra **Manual Deploy** yapın
// 2. Logs'ta "MongoDB bağlantısı başarılı!" mesajını görmelisiniz
// 3. Eğer hala hata alırsanız, MongoDB Atlas'ta yeni bir cluster oluşturmayı deneyin
//
// ### Debug için ek bilgi:**
//
// Eğer sorun devam ederse, backend'deki MongoDB bağlantı koduna debug log'ları ekleyebiliriz:
// MongoDB bağlantısı
// const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ev_batarya_db';
// console.log('MongoDB URI:', MONGODB_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Şifreyi gizle