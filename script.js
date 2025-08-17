document.addEventListener("DOMContentLoaded", () => {
  const contentArea = document.getElementById("content-area");
  const dropdownBtns = document.querySelectorAll(".dropdown-btn");

  // ================== CHECK IF USER IS LOGGED IN ==================
  let currentUser = null;
  try {
    currentUser = JSON.parse(localStorage.getItem("currentUser"));
  } catch (e) {
    currentUser = null;
  }

  if (!currentUser) {
    alert("No user found in localStorage. For testing, set a 'currentUser' object in localStorage.");
  }

  // ================== USER ROLE ==================
  let userRole = currentUser?.role || "staff";

  const profilePic = document.getElementById("profile-pic");
  const profileName = document.getElementById("profile-name");
  const profileId = document.getElementById("profile-id");

  if (profilePic) profilePic.src = currentUser?.profilePic || "images/default-avatar.png";
  if (profileName) profileName.textContent = currentUser?.name || "Guest";
  if (profileId) profileId.textContent = `ID: ${currentUser?.id || "-"}`;

  // Role-based buttons
  const genBtn = document.getElementById("generate-report");
  const trackBtn = document.getElementById("track-performance");
  if (userRole === "staff") {
    if (genBtn) genBtn.style.display = "none";
    if (trackBtn) trackBtn.style.display = "none";
  }

  // ================== LOGOUT ==================
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      const ok = confirm("Logout will clear session and product data from localStorage. Continue?");
      if (!ok) return;

      localStorage.removeItem("currentUser"); // Only remove user, keep products
      window.location.href = "login-register.html"; 
    });
  }

  // ================== COLLAPSIBLE SIDEBAR ==================
  dropdownBtns.forEach(btn => {
    const submenu = btn.nextElementSibling;
    if (submenu) submenu.style.display = "none"; // hide initially

    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
      if (submenu) {
        submenu.style.display = submenu.style.display === "block" ? "none" : "block";
      }
    });
  });

  // ================== PRODUCTS ==================
  let products = [];
  // Load products from localStorage if any
  const savedProducts = localStorage.getItem("products");
  if (savedProducts) products = JSON.parse(savedProducts);

  function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
  }

  function renderProducts() {
    contentArea.innerHTML = `
      <h2>Product Management</h2>
      <div class="action-btns">
        <button id="addProductBtn"><i class="fas fa-plus"></i> Add Product</button>
      </div>
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(p => `
              <tr>
                <td>${p.id}</td>
                <td>${escapeHtml(p.name)}</td>
                <td>${escapeHtml(p.category)}</td>
                <td>${p.quantity}</td>
                <td>${p.price}</td>
                <td>
                  <button class="table-btn edit-btn" onclick="editProduct(${p.id})">Edit</button>
                  <button class="table-btn delete-btn" onclick="deleteProduct(${p.id})">Delete</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    const addBtn = document.getElementById("addProductBtn");
    if (addBtn) addBtn.addEventListener("click", () => openModal());
  }

  function escapeHtml(text) {
    if (!text && text !== 0) return "";
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ================== MODAL ==================
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modal-content">
      <h3 id="modalTitle">Add Product</h3>
      <input type="text" id="productName" placeholder="Product Name">
      <input type="text" id="productCategory" placeholder="Category">
      <input type="number" id="productQuantity" placeholder="Quantity">
      <input type="text" id="productPrice" placeholder="Price">
      <div style="display:flex; gap:10px; margin-top:10px;">
        <button class="save-btn" id="saveProductBtn">Save</button>
        <button class="cancel-btn" id="cancelBtn">Cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let editingId = null;

  function openModal(product = null) {
    modal.style.display = "flex";
    if (product) {
      document.getElementById("modalTitle").innerText = "Edit Product";
      document.getElementById("productName").value = product.name;
      document.getElementById("productCategory").value = product.category;
      document.getElementById("productQuantity").value = product.quantity;
      document.getElementById("productPrice").value = product.price;
      editingId = product.id;
    } else {
      document.getElementById("modalTitle").innerText = "Add Product";
      document.getElementById("productName").value = "";
      document.getElementById("productCategory").value = "";
      document.getElementById("productQuantity").value = "";
      document.getElementById("productPrice").value = "";
      editingId = null;
    }
  }

  function closeModal() {
    modal.style.display = "none";
  }

  document.addEventListener("click", (e) => {
    if (e.target.id === "cancelBtn") closeModal();
    if (e.target.id === "saveProductBtn") {
      const name = document.getElementById("productName").value.trim();
      const category = document.getElementById("productCategory").value.trim();
      const quantity = parseInt(document.getElementById("productQuantity").value, 10);
      const price = document.getElementById("productPrice").value.trim();

      if (!name || !category || !Number.isFinite(quantity) || quantity < 0 || !price) {
        alert("Please fill in all fields with valid values (quantity must be a number).");
        return;
      }

      if (editingId) {
        const index = products.findIndex(p => p.id === editingId);
        if (index > -1) {
          products[index] = { id: editingId, name, category, quantity, price };
        }
      } else {
        const newId = products.length ? (Math.max(...products.map(x => x.id)) + 1) : 1;
        products.push({ id: newId, name, category, quantity, price });
      }

      saveProducts();
      renderProducts();
      closeModal();
    }
  });

  // ================== GLOBAL FUNCTIONS ==================
  window.editProduct = (id) => {
    const product = products.find(p => p.id === id);
    if (!product) return alert("Product not found");
    openModal(product);
  };

  window.deleteProduct = (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    products = products.filter(p => p.id !== id);
    saveProducts();
    renderProducts();
  };

  // ================== ADD PRODUCT BUTTON ON MAIN CONTENT ==================
  const addProductMainBtn = document.getElementById("add-product");
  if (addProductMainBtn) {
    addProductMainBtn.addEventListener("click", () => openModal());
  }

  // ================== INITIAL DASHBOARD MESSAGE ==================
  if (!products.length) {
    contentArea.innerHTML = `<h2>Dashboard</h2><p>Welcome ${escapeHtml(currentUser?.name || "Guest")} — role: <strong>${escapeHtml(userRole)}</strong>. Add your first products to get started!</p>`;
  } else {
    renderProducts();
  }
});