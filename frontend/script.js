const API_URL = "http://localhost:3000/api"; 
let allData = [];
let currentCategory = 0;
let currentSearch = "";
let categories = [];

// ===========================
// FETCH FUNCTIONS
// ===========================
async function getCategories() {
  try {
    const res = await fetch(`${API_URL}?action=categories`);
    const result = await res.json();
    categories = result.data || [];
    return categories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

async function getData() {
  try {
    const res = await fetch(API_URL);
    const result = await res.json();
    allData = result.data || result;
    return allData;
  } catch (error) {
    console.error("Error fetching data:", error);
    return [];
  }
}

// ===========================
// FILTERING & RENDERING
// ===========================
function filterData() {
  let filtered = allData;

  if (currentCategory > 0) {
    filtered = filtered.filter((item) => item.kategori_id == currentCategory);
  }

  if (currentSearch) {
    filtered = filtered.filter(
      (item) =>
        item.nama.toLowerCase().includes(currentSearch.toLowerCase()) ||
        (item.lokasi &&
          item.lokasi.toLowerCase().includes(currentSearch.toLowerCase())) ||
        (item.deskripsi &&
          item.deskripsi.toLowerCase().includes(currentSearch.toLowerCase())) ||
        (item.nama_kategori &&
          item.nama_kategori.toLowerCase().includes(currentSearch.toLowerCase()))
    );
  }

  return filtered;
}

function renderStars(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  let stars = "";

  for (let i = 0; i < fullStars; i++) {
    stars += "⭐";
  }
  if (hasHalfStar) {
    stars += "⭐";
  }

  return stars;
}

function renderKuliner() {
  const filtered = filterData();
  const list = document.getElementById("kuliner-list");

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="col-span-full text-center py-16">
        <div class="text-7xl mb-4">🔍</div>
        <h3 class="text-2xl font-bold text-dark-green mb-2">Tidak Ada Hasil</h3>
        <p class="text-gray-600">Coba kata kunci atau kategori lain</p>
      </div>
    `;
    return;
  }

  list.innerHTML = filtered
    .map((item) => {
      const categoryIcons = {
        "Makanan Berat": "🍛",
        "Kue Tradisional": "🍰",
        "Pakaian Khas Daerah Kalsel": "👕",
        Souvenir: "🎁",
      };
      const icon = categoryIcons[item.nama_kategori] || "📦";

      return `
        <div class="card-hover bg-white rounded-2xl overflow-hidden shadow-lg">
          <div class="relative">
            <img 
              src="${item.gambar}" 
              alt="${item.nama}" 
              class="h-56 w-full object-cover"
              onerror="this.src='https://via.placeholder.com/400x300/4C763B/ffffff?text=${encodeURIComponent(item.nama)}'"
            >
            <div class="absolute top-4 right-4 bg-dark-green px-3 py-2 rounded-full shadow-lg">
              <span class="rating-stars font-bold text-sm">
                ${renderStars(parseFloat(item.rating || 0))} ${item.rating || 0}
              </span>
            </div>
            <div class="absolute top-4 left-4 bg-light-yellow text-dark-green px-3 py-2 rounded-full text-xs font-bold shadow-lg border-2 border-medium-green">
              ${icon} ${item.nama_kategori || "Lainnya"}
            </div>
          </div>

          <div class="p-5 bg-gradient-to-b from-white to-gray-50">
            <h3 class="text-xl font-bold text-dark-green mb-2 line-clamp-1">${item.nama}</h3>
            <p class="text-medium-green font-semibold mb-3 flex items-center gap-1">
              <span>📍</span> ${item.lokasi || "Kalimantan Selatan"}
            </p>
            <p class="text-gray-700 text-sm mb-3 line-clamp-2">${item.deskripsi || ""}</p>
            <div class="flex items-center justify-between mt-4 pt-3 border-t border-light-green">
              <span class="stat-badge">${item.nama_kategori || "Item"}</span>
              <span class="text-medium-green font-bold text-lg">${item.rating || 0}/5</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  document.getElementById("result-count").textContent = filtered.length;
}

// ===========================
// REKOMENDASI SECTION
// ===========================
async function renderRekomendasi() {
  const data = await getData();
  const top = data.filter((d) => parseFloat(d.rating || 0) >= 4.7).slice(0, 4);
  const list = document.getElementById("rekomendasi-list");

  if (top.length === 0) {
    list.innerHTML = `
      <p class="text-center text-gray-500 col-span-full">
        Belum ada rekomendasi
      </p>`;
    return;
  }

  list.innerHTML = top
    .map(
      (item) => `
      <div class="card-hover reko-card rounded-2xl overflow-hidden shadow-xl border-2 border-medium-green">
        <div class="relative">
          <img 
            src="${item.gambar}" 
            class="h-44 w-full object-cover"
            onerror="this.src='https://via.placeholder.com/400x200/4C763B/ffffff?text=${encodeURIComponent(item.nama)}'"
          >
          <div class="absolute top-3 right-3 bg-dark-green px-3 py-1 rounded-full shadow-lg">
            <span class="rating-stars font-bold text-xs">
              ${renderStars(parseFloat(item.rating || 0))}
            </span>
          </div>
        </div>

        <div class="p-4">
          <h4 class="font-bold text-dark-green text-lg mb-2 line-clamp-1">${item.nama}</h4>
          <p class="text-sm text-medium-green mb-3 font-medium">📍 ${item.lokasi || "Kalsel"}</p>
          <div class="flex items-center justify-between pt-2 border-t-2 border-medium-green">
            <span class="text-xs font-semibold text-dark-green bg-white px-2 py-1 rounded">
              ${item.nama_kategori || "Item"}
            </span>
            <span class="text-dark-green font-bold text-xl">${item.rating || 0}</span>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

// ===========================
// HANDLERS
// ===========================
function setCategory(categoryId) {
  currentCategory = categoryId;

  document.querySelectorAll(".category-badge").forEach((badge) => {
    badge.classList.remove("active");
  });

  event.target.classList.add("active");
  renderKuliner();
}

function handleSearch(event) {
  currentSearch = event.target.value.trim();
  renderKuliner();
}

// ===========================
// INIT FUNCTION
// ===========================
async function init() {
  document.getElementById("kuliner-list").innerHTML =
    '<div class="loading-spinner col-span-full"></div>';

  const cats = await getCategories();
  await getData();
  await renderRekomendasi();
  renderKuliner();

  const categoryList = document.getElementById("category-list");
  const categoryIcons = {
    Makanan: "🍛",
    Kue: "🍰",
    Pakaian: "👕",
    Souvenir: "🎁",
  };

  const categoryHTML = cats
    .map(
      (cat) => `
      <button onclick="setCategory(${cat.id})" class="category-badge">
        ${categoryIcons[cat.nama_kategori] || "📦"} ${cat.nama_kategori}
      </button>
    `
    )
    .join("");

  categoryList.innerHTML = `
    <button onclick="setCategory(0)" class="category-badge active">
      🌟 Semua Kategori
    </button>
    ${categoryHTML}
  `;
}

window.onload = init;
