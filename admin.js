// Admin Panel - Sıfırdan Modern ve Hatasız
const API_BASE = window.location.origin + "/api";
const ADMIN_PASSWORD = 'Ev2024!Batarya*';

// Giriş Modalı
const passwordModal = document.getElementById('admin-password-modal');
const adminContainer = document.querySelector('.admin-container');
const passwordForm = document.getElementById('admin-password-form');
const passwordInput = document.getElementById('admin-password-input');
const passwordError = document.getElementById('admin-password-error');

function isStrongPassword(pw) {
  return pw.length >= 10 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw);
}
passwordForm.onsubmit = function (e) {
  e.preventDefault();
  const input = passwordInput.value;
  if (!isStrongPassword(input)) {
    passwordError.textContent = 'Şifre yeterince güçlü değil!';
    passwordError.style.display = 'block';
    return;
  }
  if (input === ADMIN_PASSWORD) {
    passwordModal.style.display = 'none';
    adminContainer.style.display = 'block';
    document.body.style.overflow = '';
    loadAll();
  } else {
    passwordError.textContent = 'Şifre yanlış!';
    passwordError.style.display = 'block';
  }
};
window.addEventListener('DOMContentLoaded', function () {
  passwordModal.style.display = 'flex';
  adminContainer.style.display = 'none';
  document.body.style.overflow = 'hidden';
  passwordInput.focus();
});

// Sekme geçişi
function showSection(sectionId) {
  document.querySelectorAll('.admin-section').forEach(sec => sec.style.display = 'none');
  document.getElementById(sectionId).style.display = 'block';
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  if (sectionId === 'haberler') document.querySelector('.nav-btn:nth-child(1)').classList.add('active');
  if (sectionId === 'modeller') document.getElementById('modeller-btn').classList.add('active');
}

// Modal aç/kapat
function openModal(type, data = null) {
  const modal = document.getElementById('content-modal');
  const modalTitle = document.getElementById('modal-title');
  const formFields = document.getElementById('form-fields');
  
  modal.dataset.type = type;
  modal.dataset.editId = data ? data.id : '';
  
  if (type === 'haber') {
    modalTitle.textContent = data ? 'Haber Düzenle' : 'Yeni Haber Ekle';
    formFields.innerHTML = `
      <label>Başlık:<input type="text" id="content-title" value="${data?.title || ''}" required></label>
      <label>Özet:<textarea id="content-summary" required>${data?.summary || ''}</textarea></label>
      <label>İçerik:<textarea id="content-detail" required>${data?.content || ''}</textarea></label>
      <label>Kategori:<input type="text" id="content-category" value="${data?.category || 'haber'}" required></label>
      <label>Tarih:<input type="date" id="content-date" value="${data?.date || new Date().toISOString().slice(0, 10)}" required></label>
      <label>Kapak Fotoğrafı (1 adet):<input type="file" id="cover-image-file" accept="image/*" ${data ? '' : 'required'}></label>
      <label>Detay Fotoğrafları (İsteğe bağlı, maksimum 5 adet):<input type="file" id="detail-images-file" accept="image/*" multiple></label>
      <div id="image-preview"></div>
      <input type="hidden" id="images-to-delete" value="">
    `;
    
    // Detay fotoğrafları için maksimum 5 adet kontrolü ekle
    const detailImagesInput = document.getElementById('detail-images-file');
    detailImagesInput.addEventListener('change', function() {
      if (this.files.length > 5) {
        alert('Maksimum 5 adet detay fotoğrafı seçebilirsiniz!');
        this.value = '';
        return;
      }
      
      // Seçilen fotoğrafları önizleme olarak göster
      const preview = document.getElementById('image-preview');
      const existingPreview = preview.querySelector('.new-images-preview');
      if (existingPreview) {
        existingPreview.remove();
      }
      
      if (this.files.length > 0) {
        const newPreviewDiv = document.createElement('div');
        newPreviewDiv.className = 'new-images-preview';
        newPreviewDiv.innerHTML = '<h4>Seçilen Yeni Fotoğraflar:</h4>';
        
        Array.from(this.files).forEach((file, index) => {
          const reader = new FileReader();
          reader.onload = function(e) {
            const imgDiv = document.createElement('div');
            imgDiv.style.display = 'inline-block';
            imgDiv.innerHTML = `<img src="${e.target.result}" style="width:100px;height:100px;object-fit:cover;margin:5px;border-radius:5px;"><br><small>${file.name}</small>`;
            newPreviewDiv.appendChild(imgDiv);
          };
          reader.readAsDataURL(file);
        });
        
        preview.appendChild(newPreviewDiv);
      }
    });
    
    // Kapak fotoğrafı için önizleme ekle
    const coverImageInput = document.getElementById('cover-image-file');
    coverImageInput.addEventListener('change', function() {
      if (this.files.length > 1) {
        alert('Kapak fotoğrafı için sadece 1 adet fotoğraf seçebilirsiniz!');
        this.value = '';
        return;
      }
      
      const preview = document.getElementById('image-preview');
      const existingCoverPreview = preview.querySelector('.cover-image-preview');
      if (existingCoverPreview) {
        existingCoverPreview.remove();
      }
      
      if (this.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
          const coverPreviewDiv = document.createElement('div');
          coverPreviewDiv.className = 'cover-image-preview';
          coverPreviewDiv.innerHTML = `<h4>Seçilen Kapak Fotoğrafı:</h4><img src="${e.target.result}" style="width:150px;height:150px;object-fit:cover;margin:5px;border-radius:5px;"><br><small>${coverImageInput.files[0].name}</small>`;
          preview.appendChild(coverPreviewDiv);
        };
        reader.readAsDataURL(this.files[0]);
      }
    });
    
    // Mevcut resimleri göster - SİLME BUTONLARI İLE
    if (data) {
      const preview = document.getElementById('image-preview');
      
      // Kapak fotoğrafını göster
      if (data.image) {
        const coverDiv = document.createElement('div');
        coverDiv.className = 'existing-cover-image';
        coverDiv.innerHTML = '<h4>Mevcut Kapak Fotoğrafı:</h4>';
        
        const imgDiv = document.createElement('div');
        imgDiv.style.display = 'inline-block';
        imgDiv.style.position = 'relative';
        imgDiv.style.margin = '5px';
        imgDiv.innerHTML = `
          <img src="${getBackendBaseUrl()}${data.image}" style="width:150px;height:150px;object-fit:cover;border-radius:5px;">
          <button type="button" onclick="removeExistingImage('${data.image}', this)" 
                    style="position:absolute;top:-5px;right:-5px;background:red;color:white;border:none;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:12px;">×</button>
          <br><small>Kapak: ${data.image.split('/').pop()}</small>
        `;
        coverDiv.appendChild(imgDiv);
        preview.appendChild(coverDiv);
      }
      
      // Detay fotoğraflarını göster
      if (data.images && data.images.length > 0) {
        const detailDiv = document.createElement('div');
        detailDiv.className = 'existing-detail-images';
        detailDiv.innerHTML = '<h4>Mevcut Detay Fotoğrafları:</h4>';
        
        data.images.forEach((img, index) => {
          const imgDiv = document.createElement('div');
          imgDiv.style.display = 'inline-block';
          imgDiv.style.position = 'relative';
          imgDiv.style.margin = '5px';
          imgDiv.innerHTML = `
            <img src="${getBackendBaseUrl()}${img}" style="width:100px;height:100px;object-fit:cover;border-radius:5px;">
            <button type="button" onclick="removeExistingImage('${img}', this)" 
                      style="position:absolute;top:-5px;right:-5px;background:red;color:white;border:none;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:12px;">×</button>
            <br><small>Detay ${index + 1}: ${img.split('/').pop()}</small>
          `;
          detailDiv.appendChild(imgDiv);
        });
        
        preview.appendChild(detailDiv);
      }
    }
  }
  
  if (type === 'bilgi') {
    modalTitle.textContent = data ? 'Bilgiyi Düzenle' : 'Yeni Bilgi Ekle';
    formFields.innerHTML = `
      <label>Başlık:<input type="text" id="info-title" value="${data?.title || ''}" required></label>
      <label>Kısa Açıklama:<textarea id="info-summary" rows="2" required>${data?.summary || ''}</textarea></label>
    `;
  }
  
  if (type === 'model') {
    modalTitle.textContent = data ? 'Modeli Düzenle' : 'Yeni Model Ekle';
    formFields.innerHTML = `
      <label>Marka:<input type="text" id="model-brand" value="${data?.brand || ''}" required></label>
      <label>Model:<input type="text" id="model-model" value="${data?.model || ''}" required></label>
      <label>Açıklama:<textarea id="model-content" rows="4" required>${data?.content || ''}</textarea></label>
      <label>Fiyat (TL):<input type="text" id="model-price" value="${data?.price || ''}" placeholder="Örn: 1,200,000"></label>
      <label>Batarya Kapasitesi:<input type="text" id="model-battery" value="${data?.battery || ''}" placeholder="Örn: 100 kWh"></label>
      <label>Menzil:<input type="text" id="model-range" value="${data?.range || ''}" placeholder="Örn: 650 km"></label>
      <label>Türkiye'de Var mı?:<select id="model-trdevar">
        <option value="true" ${data?.trdeVar === true ? 'selected' : ''}>Evet</option>
        <option value="false" ${data?.trdeVar === false ? 'selected' : ''}>Hayır</option>
      </select></label>
      <label>Marka Logosu URL:<input type="text" id="model-brandlogo" value="${data?.brandLogo || ''}" placeholder="Logo URL'si (isteğe bağlı)"></label>
      <label>Görsel Yükle:<input type="file" id="model-image-file" accept="image/*"><img id="model-image-preview" style="display:none;max-width:100%;margin-top:10px;border-radius:8px;" /></label>
    `;
    
    if (data && data.image) {
      let imageUrl = data.image;
      if (imageUrl && imageUrl.startsWith('/backend/')) {
        imageUrl = getBackendBaseUrl() + imageUrl;
      }
      document.getElementById('model-image-preview').src = imageUrl;
      document.getElementById('model-image-preview').style.display = 'block';
    }
  }
  
  // Modal'ı görünür hale getir
  modal.style.display = 'block';
}

// Mevcut resim silme fonksiyonu ekle
function removeExistingImage(imagePath, buttonElement) {
  if (confirm('Bu resmi silmek istediğinizden emin misiniz?')) {
    // Resmi görsel olarak kaldır
    buttonElement.parentElement.remove();
    
    // Silinecek resimler listesine ekle
    const imagesToDelete = document.getElementById('images-to-delete');
    let currentList = imagesToDelete.value ? imagesToDelete.value.split(',') : [];
    currentList.push(imagePath);
    imagesToDelete.value = currentList.join(',');
  }
}
function closeModal() {
  const modal = document.getElementById('content-modal');
  modal.style.display = 'none';
  document.getElementById('form-fields').innerHTML = '';
  modal.dataset.type = '';
  modal.dataset.editId = '';
}
// Diğer işlevler: fetch, render, ekle, güncelle, sil, yedekle, geri yükle fonksiyonları burada olacak (kısa tutmak için şablon olarak bırakıldı)
async function fetchHaberler() {
  try {
    console.log('API isteği gönderiliyor:', `${API_BASE}/news`);
    console.log('Current hostname:', window.location.hostname);
    console.log('Current protocol:', window.location.protocol);
    console.log('Current port:', window.location.port);
    
    const res = await fetch(`${API_BASE}/news`);
    console.log('Response status:', res.status);
    console.log('Response headers:', res.headers);
    console.log('Response URL:', res.url);
    
    if (!res.ok) {
      const errorText = await res.text();
      console.log('Error response text:', errorText);
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    console.log('Alınan veri:', data);
    return data;
  } catch (error) {
    console.error('Fetch error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    return [];
  }
}

function renderHaberler(haberler) {
  const list = document.getElementById('haberler-list');
  list.innerHTML = '';
  const backendBase = getBackendBaseUrl();
  
  console.log('Backend Base URL:', backendBase);
  console.log('Haberler verisi:', haberler);
  
  // renderHaberler fonksiyonunda (yaklaşık 250. satır civarı)
  haberler.forEach((haber, index) => {
  // Resim URL'ini daha güvenli şekilde al
  let imageUrl = haber.image || (haber.images && haber.images[0]) || haber.coverImage || '';
  
  console.log(`Haber ${index + 1} - orijinal imageUrl:`, imageUrl);
  
  // URL düzeltmesi - boş değilse işle
  if (imageUrl && imageUrl.trim() !== '') {
    if (imageUrl.startsWith('/backend/uploads/')) {
      imageUrl = backendBase + imageUrl;
    } else if (imageUrl.startsWith('/uploads/')) {
      imageUrl = backendBase + '/backend' + imageUrl;
    } else if (!imageUrl.startsWith('http')) {
      imageUrl = backendBase + '/backend/uploads/' + imageUrl;
    }
  } else {
    // Resim yoksa placeholder kullan
    imageUrl = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UmVzaW08L3RleHQ+PC9zdmc+';
  }
  
  console.log(`Haber ${index + 1} - final imageUrl:`, imageUrl);
  
  const card = document.createElement('div');
  card.className = 'content-card';
  card.innerHTML = `
    <img src="${imageUrl}" 
         alt="${haber.title || ''}" 
         style="width:100%;height:120px;object-fit:cover;border-radius:8px;"
         onerror="console.error('Resim yüklenemedi:', this.src); this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+UmVzaW08L3RleHQ+PC9zdmc+'; this.style.backgroundColor='#f0f0f0';">
    <h3>${haber.title || ''}</h3>
    <p>${haber.summary || ''}</p>
    <div class="card-actions">
      <button class="edit-btn">Düzenle</button>
      <button class="delete-btn">Sil</button>
    </div>
  `;
    card.querySelector('.edit-btn').onclick = () => openModal('haber', haber);
    card.querySelector('.delete-btn').onclick = () => deleteContent('haber', haber.id);
    list.appendChild(card);
  });
}

function renderBilgiler(bilgiler) {
  const list = document.getElementById('bilgiler-list');
  if (!list) return;
  list.innerHTML = '';
  bilgiler.forEach(bilgi => {
    const card = document.createElement('div');
    card.className = 'content-card';
    card.innerHTML = `
      <h3>${bilgi.title}</h3>
      <p>${bilgi.summary}</p>
      <div class="card-actions">
        <button class="delete-btn">Sil</button>
      </div>
    `;
    card.querySelector('.delete-btn').onclick = () => deleteContent('bilgi', bilgi.id);
    list.appendChild(card);
  });
}

function renderModeller(modeller) {
  const list = document.getElementById('modeller-list');
  list.innerHTML = '';
  const backendBase = getBackendBaseUrl();
  modeller.forEach(model => {
    let imageUrl = model.image;
    if (imageUrl && imageUrl.startsWith('/backend/')) {
      imageUrl = backendBase + imageUrl;
    }
    const card = document.createElement('div');
    card.className = 'content-card';
    card.innerHTML = `
      <img src="${imageUrl || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TW9kZWw8L3RleHQ+PC9zdmc+'}" 
           alt="${model.brand || ''} ${model.model || ''}" 
           style="width:100%;height:120px;object-fit:cover;border-radius:8px;"
           onerror="console.log('Model resmi yüklenemedi:', this.src); this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjE0IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TW9kZWw8L3RleHQ+PC9zdmc+'; this.style.backgroundColor='#f0f0f0';">
      <h3>${model.brand || ''} ${model.model || ''}</h3>
      <p>${model.content || ''}</p>
      <div class="card-actions">
        <button class="edit-btn">Düzenle</button>
        <button class="delete-btn">Sil</button>
      </div>
    `;
    card.querySelector('.edit-btn').onclick = () => openModal('model', model);
    card.querySelector('.delete-btn').onclick = () => deleteContent('model', model.id);
    list.appendChild(card);
  });
}

async function fetchBilgiler() {
  const res = await fetch(`${API_BASE}/infos`);
  return await res.json();
}

async function fetchModeller() {
  const res = await fetch(`${API_BASE}/models`);
  return await res.json();
}

// Backend base url fonksiyonu
function getBackendBaseUrl() {
  // API_BASE'den backend URL'ini oluştur
  if (API_BASE.endsWith('/api')) {
    return API_BASE.slice(0, -4);
  }
  return API_BASE;
}

// loadAll fonksiyonunu güncelle:
async function loadAll() {
  const haberler = await fetchHaberler();
  renderHaberler(haberler);
  const bilgiler = await fetchBilgiler();
  renderBilgiler(bilgiler);
  const modeller = await fetchModeller();
  renderModeller(modeller);
}

// 254-330. satırları tamamen silin ve aşağıdaki kodla değiştirin:

// Tek ve doğru saveContent fonksiyonu
// saveContent fonksiyonunu güncelle (320. satır civarı)
async function saveContent() {
  const modal = document.getElementById('content-modal');
  const type = modal.dataset.type;
  const editId = modal.dataset.editId;
  
  if (type === 'haber') {
    const formData = new FormData();
    formData.append('title', document.getElementById('content-title').value);
    formData.append('summary', document.getElementById('content-summary').value);
    formData.append('content', document.getElementById('content-detail').value);
    formData.append('category', document.getElementById('content-category').value);
    formData.append('date', document.getElementById('content-date').value);
    
    // Silinecek resimleri ekle
    const imagesToDelete = document.getElementById('images-to-delete')?.value || '';
    if (imagesToDelete) {
      formData.append('imagesToDelete', imagesToDelete);
    }
    
    // Kapak fotoğrafını ekle - DÜZELTME: 'coverImage' olarak gönder
    const coverFile = document.getElementById('cover-image-file').files[0];
    if (coverFile) {
      console.log('Kapak fotoğrafı seçildi:', coverFile.name); // Debug için
      formData.append('coverImage', coverFile);
    } else if (!editId) {
      return alert('Kapak fotoğrafı seçmelisiniz!');
    }
    
    // Detay fotoğraflarını ekle - DÜZELTME: 'detailImages' olarak gönder
    const detailFiles = document.getElementById('detail-images-file').files;
    console.log('Detay fotoğraf sayısı:', detailFiles.length); // Debug için
    for (let i = 0; i < detailFiles.length; i++) {
      console.log('Detay fotoğrafı ekleniyor:', detailFiles[i].name); // Debug için
      formData.append('detailImages', detailFiles[i]);
    }
    
    // FormData içeriğini kontrol et
    console.log('FormData içeriği:');
    for (let pair of formData.entries()) {
      console.log(pair[0] + ': ' + (pair[1] instanceof File ? pair[1].name : pair[1]));
    }
    
    const url = editId ? `${API_BASE}/news/${editId}` : `${API_BASE}/news`;
    const method = editId ? 'PUT' : 'POST';
    
    try {
      const response = await fetch(url, {
        method,
        headers: { 'X-Admin-Password': ADMIN_PASSWORD },
        body: formData
      });
      
      if (response.ok) {
        closeModal();
        loadAll();
        alert(editId ? 'Haber güncellendi!' : 'Haber eklendi!');
      } else {
        const error = await response.json();
        alert('Hata: ' + error.error);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('Bağlantı hatası!');
    }
  }
  
  if (type === 'model') {
    const model = {
      brand: document.getElementById('model-brand').value,
      model: document.getElementById('model-model').value,
      content: document.getElementById('model-content').value,
      price: document.getElementById('model-price').value,
      battery: document.getElementById('model-battery').value,
      range: document.getElementById('model-range').value,
      trdeVar: document.getElementById('model-trdevar').value,
      brandLogo: document.getElementById('model-brandlogo').value
    };
    const file = document.getElementById('model-image-file').files[0];
    const formData = new FormData();
    for (const key in model) formData.append(key, model[key]);
    if (file) formData.append('image', file);

    let url = `${API_BASE}/models`;
    let method = 'POST';
    if (editId) {
      url += `/${editId}`;
      method = 'PUT';
    }
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 'X-Admin-Password': ADMIN_PASSWORD },
        body: formData
      });
      if (!res.ok) {
        const error = await res.json();
        return alert('Model kaydedilemedi: ' + error.error);
      }
      closeModal();
      await loadAll();
      alert(editId ? 'Model güncellendi!' : 'Model eklendi!');
    } catch (error) {
      console.error('Model save error:', error);
      alert('Model kaydetme hatası!');
    }
  }
  
  if (type === 'bilgi') {
    const bilgi = {
      title: document.getElementById('info-title').value,
      summary: document.getElementById('info-summary').value
    };
    
    let url = `${API_BASE}/infos`;
    let method = 'POST';
    if (editId) {
      url += `/${editId}`;
      method = 'PUT';
    }
    
    try {
      const res = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'X-Admin-Password': ADMIN_PASSWORD 
        },
        body: JSON.stringify(bilgi)
      });
      if (!res.ok) {
        const error = await res.json();
        return alert('Bilgi kaydedilemedi: ' + error.error);
      }
      closeModal();
      await loadAll();
      alert(editId ? 'Bilgi güncellendi!' : 'Bilgi eklendi!');
    } catch (error) {
      console.error('Bilgi save error:', error);
      alert('Bilgi kaydetme hatası!');
    }
  }
}

// Form submit event handler (dosyanın sonunda)
document.getElementById('content-form').onsubmit = async function (e) {
  e.preventDefault();
  await saveContent();
};

// Sil fonksiyonunu ekleyin (saveContent fonksiyonundan sonra)
async function deleteContent(type, id) {
  if (!confirm('Bu içeriği silmek istediğinizden emin misiniz?')) {
    return;
  }
  
  let endpoint;
  switch(type) {
    case 'haber':
      endpoint = 'news';
      break;
    case 'model':
      endpoint = 'models';
      break;
    case 'bilgi':
      endpoint = 'infos';
      break;
    default:
      return alert('Geçersiz içerik tipi!');
  }
  
  try {
    const response = await fetch(`${API_BASE}/${endpoint}/${id}`, {
      method: 'DELETE',
      headers: {
        'X-Admin-Password': ADMIN_PASSWORD
      }
    });
    
    if (response.ok) {
      await loadAll();
      alert('İçerik başarıyla silindi!');
    } else {
      const error = await response.json();
      alert('Silme hatası: ' + error.error);
    }
  } catch (error) {
    console.error('Delete error:', error);
    alert('Bağlantı hatası!');
  }
}

// Model yönetimi fonksiyonları
function loadModeller() {
  fetch(`${API_BASE}/models`)
    .then(res => res.json())
    .then(modeller => {
      const list = document.getElementById('modeller-list');
      list.innerHTML = '';
      modeller.forEach(model => {
        const card = document.createElement('div');
        card.className = 'content-card';
        card.innerHTML = `
          <img src="${getImageUrl(model.image)}" alt="${model.brand} ${model.model}">
          <div class="card-content">
            <h3>${model.brand} ${model.model}</h3>
            <p>${model.content}</p>
            <div class="card-meta">
              <span>💰 ${model.price || 'Belirtilmemiş'}</span>
              <span>🔋 ${model.range || 'Belirtilmemiş'}</span>
            </div>
          </div>
          <div class="card-actions">
            <button onclick="editModel('${model._id}')" class="edit-btn">Düzenle</button>
            <button onclick="deleteModel('${model._id}')" class="delete-btn">Sil</button>
          </div>
        `;
        list.appendChild(card);
      });
    })
    .catch(error => console.error('Model yükleme hatası:', error));
}