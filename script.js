// ==========================================
// EASY SETTINGS (EDIT THESE ANYTIME)
// ==========================================
// 1. Your WhatsApp Number (International format without +)
const WHATSAPP_NUMBER = "254793015780";
// 2. Paste your published Google Sheet CSV link inside the quotes below.
// Leave it blank ("") to use the built-in sample products below.
const GOOGLE_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTzz3qRA7rnv8vMgaTf22PtO0VPlKNFlisKX_yZYOakpx5YYQ4fWS07ABjEys_7DdDZN5Dj6r1Fa0_N/pub?gid=0&single=true&output=csv";
// 3. Built-in Sample Products (Used until you connect a Google Sheet)
const SAMPLE_PRODUCTS = [
  { name: "Simba Cement 32.5R (50kg)", category: "Cement", price: "850", unit: 
    "per bag" },
  { name: "Bamburi Nguvu Cement (50kg)", category: "Cement", price: "890", 
unit: "per bag" },
  { name: "Box Profile Mabati 30G (3m)", category: "Roofing", price: "1,150", unit: 
    "per sheet" },
  { name: "D12 Reinforcement Steel Bar", category: "Steel", price: "3,000", unit: "per piece"
     },
  { name: "PVC Waste Pipe 4-Inch Heavy", category: "Plumbing", price: "1,450", 
    unit: "per length" },
  { name: "Crown Silk Vinyl Paint (20L)", category: "Paint", price: "9,800", unit: "per bucket" 
    }
];
// ==========================================
// WEBSITE LOGIC (NO NEED TO EDIT BELOW)
// ==========================================
let allProducts = [];
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
// Load products on page start
async function initStore() {
  if (GOOGLE_SHEET_CSV_URL.trim() !== "") {
    try {
      const response = await fetch(GOOGLE_SHEET_CSV_URL, { cache: "no-store" });
      if (!response.ok) throw new Error("Sheet request failed");
      const csvText = await response.text();
      allProducts = parseCSV(csvText);
      const date = allProducts.length ? allProducts[0].updated : "";
      document.getElementById("priceDate").textContent =
        date ? "Prices last updated: " + date : "";
    } catch (error) {
      console.error("Could not load Google Sheet, showing items without prices.", error);
      // Never show old sample prices as if they were today's
      allProducts = SAMPLE_PRODUCTS.map(p => ({ ...p, price: "" }));
      document.getElementById("priceDate").textContent =
        "Prices could not load. Please ask on WhatsApp.";
    }
  } else {
    allProducts = SAMPLE_PRODUCTS;
  }
  populateCategories(allProducts);
  renderProducts(allProducts);
}
// Convert Google Sheet CSV text into product objects
// Expected Google Sheet Columns: Name, Category, Price, Unit
function parseCSV(csv) {
  const lines = csv.split("\n").filter(line => line.trim() !== "");
  const items = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/)
      .map(c => c.trim().replace(/^"|"$/g, ""));
    if (cols.length >= 2) {
      items.push({
        name: (cols[0] || "").trim(),
        category: (cols[1] || "General").trim(),
        price: (cols[2] || "").trim(),
        unit: (cols[3] || "").trim(),
        updated: (cols[4] || "").trim()
      });
    }
  }
  return items;
}
// Fill the category dropdown automatically
function populateCategories(products) {
  const categories = ["All", ...new Set(products.map(p => p.category))];
  categoryFilter.innerHTML = categories
    .map(cat => `<option value="${cat}">${cat}</option>`)
    .join("");
}
// Display product cards on the screen
function renderProducts(products) {
  if (products.length === 0) {
    productGrid.innerHTML = `<p>No matching materials found. Try another 
    search or message us on WhatsApp.</p>`;
    return ;
  }
  productGrid.innerHTML = products.map(item => {
    const hasPrice = item.price !== "" && item.price !== "0";
    
    const priceHTML = hasPrice
      ? `<div class="product-price">KES ${item.price} <small>${item.unit}</small></div>`
      : `<div class="product-price ask-rate">Ask Today's Rate</div>`;
    const message = hasPrice
      ? `Hello Build Trust, I want to order: ${item.name} (listed at KES ${item.price} 
${item.unit}).`
      : `Hello Build Trust, what is today's price for: ${item.name}?`;
    const whatsappLink = 
`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    return `
      <div class="product-card">
        <div>
          <div class="product-category">${item.category}</div>
          <div class="product-name">${item.name}</div>
          ${priceHTML}
        </div>
        <a href="${whatsappLink}" target="_blank" class="btn btn-whatsapp btn-full">
          ${hasPrice ? "Order on WhatsApp" : "Ask Rate on WhatsApp"}
        </a>
      </div>
    `;
  }).join("");
}
// Filter by search text and category
function filterProducts() {
  const searchTerm = searchInput.value.toLowerCase();
  const selectedCategory = categoryFilter.value;
  const filtered = allProducts.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm) || 
                          item.category.toLowerCase().includes(searchTerm);
    const matchesCategory = selectedCategory === "All" || item.category === 
selectedCategory;
    return matchesSearch && matchesCategory;
  });
  renderProducts(filtered);
}
searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
// Start the app
initStore();