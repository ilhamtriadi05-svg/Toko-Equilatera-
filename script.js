// Tambah produk ke keranjang dengan loading + modal
function addToCart(name, price, img) {
    const loading = document.createElement("div");
    loading.id = "loading-overlay";
    loading.innerHTML = "<div class='spinner'></div>";
    document.body.appendChild(loading);

    setTimeout(() => {
        let cart = JSON.parse(localStorage.getItem("cart")) || [];

        // cek produk sama → tambah quantity
        let existing = cart.find(item => item.name === name);
        if (existing) {
            existing.quantity = (existing.quantity || 1) + 1;
        } else {
            cart.push({ name, price, img, quantity: 1 });
        }

        localStorage.setItem("cart", JSON.stringify(cart));
        document.body.removeChild(loading);

        showModal(`${name} berhasil ditambahkan ke keranjang!`);
    }, 800);
}

// Modal popup
function showModal(message) {
    const overlay = document.createElement("div");
    overlay.id = "modal-overlay";
    overlay.innerHTML = `
        <div class="modal-box">
            <p>${message}</p>
            <button id="modal-ok">OK</button>
        </div>
    `;
    document.body.appendChild(overlay);

    document.getElementById("modal-ok").addEventListener("click", () => {
        document.body.removeChild(overlay);
    });
    overlay.addEventListener("click", (e) => {
        if (e.target.id === "modal-overlay") {
            document.body.removeChild(overlay);
        }
    });
}

// Render isi keranjang
function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const totalElement = document.getElementById("total");

    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    if (cart.length === 0) {
        cartItems.innerHTML = 
        totalElement.textContent = "";
        return;
    }

    let total = 0;
    cartItems.innerHTML = "";
    cart.forEach((item, index) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <img src="${item.img}" width="60"> 
            <div class="item-info">
                <h4>${item.name}</h4>
                <span>${item.price}</span> 
                <div class="quantity-control">
                    <button onclick="changeQuantity(${index}, -1)">-</button>
                    <span>${item.quantity || 1}</span>
                    <button onclick="changeQuantity(${index}, 1)">+</button>
                </div>
            </div>
            <button class="remove-btn" onclick="removeItem(${index})">Hapus</button>
        `;
        cartItems.appendChild(li);

        total += (item.quantity || 1) * parseInt(item.price.replace(/[^0-9]/g, ""));
    });
    totalElement.textContent = "Total: Rp" + total.toLocaleString("id-ID");
}

// Ubah quantity (+/-)
function changeQuantity(index, delta) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (!cart[index]) return;
    cart[index].quantity = (cart[index].quantity || 1) + delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// Hapus produk
function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

// Fungsi Checkout - Menampilkan Formulir Pesanan Lengkap dengan Nomor Telepon
function checkout() {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    if (cart.length === 0) {
        showModal("Keranjang Anda masih kosong!");
        return;
    }

    // Membuat overlay popup formulir
    const overlay = document.createElement("div");
    overlay.id = "modal-overlay";
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;justify-content:center;align-items:center;z-index:10000;";

    // Menyusun elemen input: Nama, No Telepon, Alamat, dan Pembayaran
    overlay.innerHTML = `
        <div class="modal-box" style="background:#fff;padding:30px;max-width:400px;width:90%;text-align:left;border-radius:0px;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-top:0;margin-bottom:20px;font-size:1.2rem;text-transform:uppercase;letter-spacing:1px;font-weight:700;text-align:center;">Formulir Pengiriman</h3>
            
            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Nama Lengkap:</label>
            <input type="text" id="nama" placeholder="Masukkan nama lengkap" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">No Telepon / HP:</label>
            <input type="tel" id="telepon" placeholder="Contoh: 081234567890" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Alamat Lengkap:</label>
            <textarea id="alamat" placeholder="Masukkan alamat pengiriman rumah Anda" rows="3" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;resize:none;"></textarea>

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Metode Pembayaran:</label>
            <select id="pembayaran" style="width:100%;padding:10px;margin-bottom:25px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;background:#fff;">
            <optgroup label="E-Wallett">
                    <option value="Dana">Dana</option>
                    <option value="OVO">OVO</option>
                    <option value="GoPay">GoPay</option>   
            <optgroup label="Transfer Bank">
                    <option value="bca">BCA</option>
                    <option value="mandiri">Mandiri</option>
                    <option value="bni">BNI</option>
                </optgroup>
                <optgroup label="Lainnya">
                    <option value="cod">Cash on Delivery (COD)</option>
                </optgroup>
            </select>

            <button id="confirm-order" style="width:100%;background:#000;color:#fff;padding:12px;border:1px solid #000;cursor:pointer;font-weight:600;text-transform:uppercase;letter-spacing:1px;font-size:0.85rem;transition:all 0.2s;">
                Konfirmasi Pesanan
            </button>
        </div>
    `;
    document.body.appendChild(overlay);

    // Klik di luar area kotak untuk menutup formulir
    overlay.addEventListener("click", (e) => {
        if (e.target.id === "modal-overlay") {
            document.body.removeChild(overlay);
        }
    });

    // Validasi & Proses data saat tombol konfirmasi diklik
    document.getElementById("confirm-order").addEventListener("click", () => {
        const nama = document.getElementById("nama").value.trim();
        const telepon = document.getElementById("telepon").value.trim();
        const alamat = document.getElementById("alamat").value.trim();
        const pembayaran = document.getElementById("pembayaran").value;

        // Memastikan Nama, Telepon, dan Alamat tidak kosong
        if (!nama || !telepon || !alamat) {
            alert("Nama lengkap, nomor telepon, dan alamat wajib diisi!");
            return;
        }

        // Hapus popup form pengiriman
        document.body.removeChild(overlay);
        
        // Tampilkan ringkasan pesanan sukses ke dalam modal konfirmasi akhir
        showModal(`Pesanan dikonfirmasi <br><br>
                   <b>Nama:</b> ${nama}<br>
                   <b>No Telp:</b> ${telepon}<br>
                   <b>Alamat:</b> ${alamat}<br>
                   <b>Pembayaran:</b> ${pembayaran.toUpperCase()}<br><br>
                   Barang Anda segera dikirim!`);

        // Kosongkan isi keranjang belanja
        localStorage.removeItem("cart");
        if (typeof renderCart === "function") {
            renderCart();
        }
    });
}


// Data seluruh produk yang ada di toko Anda (Sesuai isi produk.html Anda)
const PRODUK_TOKO = [
    { name: "Adidas Casual Handball Spezial", price: "Rp1.700.000", img: "download (1).jpg" },
    { name: "Adidas Samba OG KITH Classic", price: "Rp1.250.000", img: "Adidas-Samba-OG-KITH-Classic-Program-White-Green1.webp" },
    { name: "Nike Sneakers Field General", price: "Rp1.383.200", img: "Sepatu Sneakers Nike Field General.jpg" },
    { name: "Nike Air Force 1 Low Premium", price: "Rp1.600.000", img: "Air-Force-1-Low-Tiffany-and-Co.-1837-1.webp" },
    { name: "Puma Sneakers Speedcat OG Black", price: "Rp1.899.000", img: "Sepatu-Sneaker-Speedcat-McLAREN-RACING-Unisex.avif" },
    { name: "Puma Sportswear Suede PRM Unisex", price: "Rp1.200.000", img: "puma_puma_men_sportswear_suede_prm_sepatu.webp" },
    { name: "New Balance Black Silver Metallic", price: "Rp1.499.000", img: "NB new.jpg" },
    { name: "New Balance 574 Classic Heritage", price: "Rp1.350.000", img: "New Balance 574.webp" }
];


// Fungsi Pencarian Produk - Khusus Mencari Data dari produk.html
function searchProducts() {
    const input = document.getElementById('home-search').value.toLowerCase();
    const productsGrid = document.querySelector('#featured-products .products');
    const titleHeading = document.querySelector('#featured-products h2');
    const heroBanner = document.querySelector('.hero'); // Mengambil element banner welcome jika ada

    // JIKA KOLOM PENCARIAN KOSONG (Kembali ke tampilan awal)
    if (input.trim() === "") {
        if (heroBanner) heroBanner.style.display = "block"; 
        if (titleHeading) titleHeading.textContent = "Produk Unggulan";
        location.reload(); // Reload halaman untuk mengembalikan produk default bawaan HTML
        return;
    }

    // JIKA SEDANG MENCARI (Sembunyikan banner welcome otomatis)
    if (heroBanner) heroBanner.style.display = "none"; 
    if (titleHeading) titleHeading.textContent = `Hasil Pencarian untuk "${input}"`;
    
  
    if (productsGrid) {
        productsGrid.innerHTML = "";

        
        const hasilFilter = PRODUK_TOKO.filter(produk => 
            produk.name.toLowerCase().includes(input)
        );

        // Jika produk tidak ditemukan, munculkan pesan teks rapi di tengah
        if (hasilFilter.length === 0) {
            productsGrid.innerHTML = `<div class="no-product-message" style="grid-column: 1 / -1; text-align: center; color: #888; padding: 40px 0;">Produk "${input}" tidak ditemukan.</div>`;
            return;
        }

        
        hasilFilter.forEach(produk => {
            const productCard = document.createElement('div');
            productCard.className = 'product'; 
            productCard.innerHTML = `
                <img src="${produk.img}" alt="${produk.name}">
                <h3>${produk.name}</h3>
                <span>${produk.price}</span>
                <button onclick="addToCart('${produk.name}','${produk.price}','${produk.img}')">
                    Tambah ke Keranjang
                </button>
            `;
            productsGrid.appendChild(productCard);
        });
    }
}


// ==========================================================================
// FITUR LOGIN & DAFTAR (MODAL POPUP SYSTEM)
// ==========================================================================

// Fungsi membuka modal Login
function openLoginModal(event) {
    if (event) event.preventDefault();
    
    // Hapus modal lama jika tidak sengaja tertumpuk
    closeAuthModal();

    const overlay = document.createElement("div");
    overlay.id = "auth-overlay";
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;justify-content:center;align-items:center;z-index:100000;";

    overlay.innerHTML = `
        <div class="modal-box" style="background:#fff;padding:30px;max-width:350px;width:90%;text-align:left;border-radius:0px;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-top:0;margin-bottom:20px;font-size:1.2rem;text-transform:uppercase;letter-spacing:1px;font-weight:700;text-align:center;">Masuk Akun</h3>
            
            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Email:</label>
            <input type="email" id="auth-email" placeholder="Masukkan email Anda" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Password:</label>
            <input type="password" id="auth-password" placeholder="Masukkan password" style="width:100%;padding:10px;margin-bottom:20px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <button onclick="prosesLogin()" style="width:100%;background:#000;color:#fff;padding:12px;border:1px solid #000;cursor:pointer;font-weight:600;text-transform:uppercase;letter-spacing:1px;font-size:0.85rem;margin-bottom:15px;">
                LOGIN
            </button>
            
            <p style="text-align:center;font-size:0.85rem;margin:0;color:#666;">
                Belum punya akun? <a href="#" onclick="openDaftarModal(event)" style="color:#000;font-weight:600;text-decoration:underline;">Daftar di sini</a>
            </p>
        </div>
    `;

    document.body.appendChild(overlay);

    // Klik di luar area kotak untuk menutup modal
    overlay.addEventListener("click", (e) => {
        if (e.target.id === "auth-overlay") closeAuthModal();
    });
}

// Fungsi membuka modal Daftar (Registrasi)
function openDaftarModal(event) {
    if (event) event.preventDefault();
    closeAuthModal(); // Tutup form login terlebih dahulu

    const overlay = document.createElement("div");
    overlay.id = "auth-overlay";
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;justify-content:center;align-items:center;z-index:100000;";

    overlay.innerHTML = `
        <div class="modal-box" style="background:#fff;padding:30px;max-width:350px;width:90%;text-align:left;border-radius:0px;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-top:0;margin-bottom:20px;font-size:1.2rem;text-transform:uppercase;letter-spacing:1px;font-weight:700;text-align:center;">Daftar Akun Baru</h3>
            
            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Nama Lengkap:</label>
            <input type="text" id="reg-nama" placeholder="Masukkan nama lengkap" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Email:</label>
            <input type="email" id="reg-email" placeholder="Contoh: user@email.com" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Password Baru:</label>
            <input type="password" id="reg-password" placeholder="Minimal 6 karakter" style="width:100%;padding:10px;margin-bottom:20px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <button onclick="prosesDaftar()" style="width:100%;background:#000;color:#fff;padding:12px;border:1px solid #000;cursor:pointer;font-weight:600;text-transform:uppercase;letter-spacing:1px;font-size:0.85rem;margin-bottom:15px;">
                REGISTRASI
            </button>
            
            <p style="text-align:center;font-size:0.85rem;margin:0;color:#666;">
                Sudah punya akun? <a href="#" onclick="openLoginModal(event)" style="color:#000;font-weight:600;text-decoration:underline;">Masuk di sini</a>
            </p>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
        if (e.target.id === "auth-overlay") closeAuthModal();
    });
}

// Fungsi menutup modal
function closeAuthModal() {
    const activeModal = document.getElementById("auth-overlay");
    if (activeModal) activeModal.remove();
}

// Proses validasi dan simpan pendaftaran akun (Disimpan di localStorage)
function prosesDaftar() {
    const nama = document.getElementById("reg-nama").value.trim();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const password = document.getElementById("reg-password").value.trim();

    if (!nama || !email || !password) {
        alert("Semua data pendaftaran wajib diisi!");
        return;
    }
    if (password.length < 6) {
        alert("Password minimal harus 6 karakter!");
        return;
    }

    // Mengambil daftar akun terdaftar yang sudah ada di sistem
    let users = JSON.parse(localStorage.getItem("store_users")) || [];

    // Validasi apakah email sudah pernah dipakai sebelumnya
    let userExists = users.some(u => u.email === email);
    if (userExists) {
        alert("Email ini sudah terdaftar! Silakan gunakan email lain atau langsung login.");
        return;
    }

    // Daftarkan user baru ke dalam database localStorage
    users.push({ nama, email, password });
    localStorage.setItem("store_users", JSON.stringify(users));

    alert("Pendaftaran Berhasil! Silakan masuk menggunakan akun baru Anda.");
    openLoginModal(); // Lempar user kembali ke halaman login
}


// Proses validasi Login & Simpan Sesi
function prosesLogin() {
    const email = document.getElementById("auth-email").value.trim().toLowerCase();
    const password = document.getElementById("auth-password").value.trim();

    if (!email || !password) {
        alert("Email dan password wajib diisi!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("store_users")) || [];
    let foundUser = users.find(u => u.email === email && u.password === password);

    if (foundUser) {
        alert(`Selamat datang kembali, ${foundUser.nama}!`);
        
        // SIMPAN SESI LOGIN USER KE LOCALSTORAGE AGAR TIDAK HILANG SAAT REFRESH
        localStorage.setItem("currentUser", JSON.stringify(foundUser));
        
        closeAuthModal();
        checkLoginStatus(); // Perbarui tampilan navigasi langsung
    } else {
        alert("Email atau password Anda salah. Silakan periksa kembali atau daftar akun baru.");
    }
}

// ==========================================================================
// FITUR AKUN: DAFTAR, LOGIN (AUTO-SAVE ON REFRESH), & LOGOUT
// ==========================================================================

// 1. Fungsi membuka modal Login
function openLoginModal(event) {
    if (event) event.preventDefault();
    closeAuthModal();

    const overlay = document.createElement("div");
    overlay.id = "auth-overlay";
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;justify-content:center;align-items:center;z-index:100000;";

    overlay.innerHTML = `
        <div class="modal-box" style="background:#fff;padding:30px;max-width:350px;width:90%;text-align:left;border-radius:0px;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-top:0;margin-bottom:20px;font-size:1.2rem;text-transform:uppercase;letter-spacing:1px;font-weight:700;text-align:center;">Masuk Akun</h3>
            
            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Email:</label>
            <input type="email" id="auth-email" placeholder="Masukkan email Anda" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Password:</label>
            <input type="password" id="auth-password" placeholder="Masukkan password" style="width:100%;padding:10px;margin-bottom:20px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <button onclick="prosesLogin()" style="width:100%;background:#000;color:#fff;padding:12px;border:1px solid #000;cursor:pointer;font-weight:600;text-transform:uppercase;letter-spacing:1px;font-size:0.85rem;margin-bottom:15px;">
                LOGIN
            </button>
            
            <p style="text-align:center;font-size:0.85rem;margin:0;color:#666;">
                Belum punya akun? <a href="#" onclick="openDaftarModal(event)" style="color:#000;font-weight:600;text-decoration:underline;">Daftar di sini</a>
            </p>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
        if (e.target.id === "auth-overlay") closeAuthModal();
    });
}

// 2. Fungsi membuka modal Daftar (Registrasi)
function openDaftarModal(event) {
    if (event) event.preventDefault();
    closeAuthModal();

    const overlay = document.createElement("div");
    overlay.id = "auth-overlay";
    overlay.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;justify-content:center;align-items:center;z-index:100000;";

    overlay.innerHTML = `
        <div class="modal-box" style="background:#fff;padding:30px;max-width:350px;width:90%;text-align:left;border-radius:0px;box-shadow:0 4px 20px rgba(0,0,0,0.15);">
            <h3 style="margin-top:0;margin-bottom:20px;font-size:1.2rem;text-transform:uppercase;letter-spacing:1px;font-weight:700;text-align:center;">Daftar Akun Baru</h3>
            
            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Nama Lengkap:</label>
            <input type="text" id="reg-nama" placeholder="Masukkan nama lengkap" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Email:</label>
            <input type="email" id="reg-email" placeholder="Contoh: user@email.com" style="width:100%;padding:10px;margin-bottom:15px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <label style="display:block;margin-bottom:5px;font-size:0.85rem;font-weight:600;text-transform:uppercase;">Password Baru:</label>
            <input type="password" id="reg-password" placeholder="Minimal 6 karakter" style="width:100%;padding:10px;margin-bottom:20px;border:1px solid #e5e5e5;box-sizing:border-box;font-family:inherit;">

            <button onclick="prosesDaftar()" style="width:100%;background:#000;color:#fff;padding:12px;border:1px solid #000;cursor:pointer;font-weight:600;text-transform:uppercase;letter-spacing:1px;font-size:0.85rem;margin-bottom:15px;">
                REGISTRASI
            </button>
            
            <p style="text-align:center;font-size:0.85rem;margin:0;color:#666;">
                Sudah punya akun? <a href="#" onclick="openLoginModal(event)" style="color:#000;font-weight:600;text-decoration:underline;">Masuk di sini</a>
            </p>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
        if (e.target.id === "auth-overlay") closeAuthModal();
    });
}

// 3. Fungsi menutup modal
function closeAuthModal() {
    const activeModal = document.getElementById("auth-overlay");
    if (activeModal) activeModal.remove();
}

// 4. Proses Pendaftaran Akun Baru (Simpan ke Database Browser)
function prosesDaftar() {
    const nama = document.getElementById("reg-nama").value.trim();
    const email = document.getElementById("reg-email").value.trim().toLowerCase();
    const password = document.getElementById("reg-password").value.trim();

    if (!nama || !email || !password) {
        alert("Semua data pendaftaran wajib diisi!");
        return;
    }
    if (password.length < 6) {
        alert("Password minimal harus 6 karakter!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("store_users")) || [];
    let userExists = users.some(u => u.email === email);
    
    if (userExists) {
        alert("Email ini sudah terdaftar!");
        return;
    }

    users.push({ nama, email, password });
    localStorage.setItem("store_users", JSON.stringify(users));

    alert("Pendaftaran Berhasil! Silakan masuk menggunakan akun baru Anda.");
    openLoginModal();
}

// 5. Proses Login Akun & Kunci Sesi (Agar menetap saat di-refresh)
function prosesLogin() {
    const email = document.getElementById("auth-email").value.trim().toLowerCase();
    const password = document.getElementById("auth-password").value.trim();

    if (!email || !password) {
        alert("Email dan password wajib diisi!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("store_users")) || [];
    let foundUser = users.find(u => u.email === email && u.password === password);

    if (foundUser) {
        alert(`Selamat datang kembali, ${foundUser.nama}!`);
        
        // Simpan sesi login ke browser agar permanen saat pindah halaman / di-refresh
        localStorage.setItem("currentUser", JSON.stringify(foundUser));
        
        closeAuthModal();
        checkLoginStatus(); 
    } else {
        alert("Email atau password Anda salah.");
    }
}

// 6. Memeriksa Status Sesi Login (Tanpa kata "Hai", Rapi & Bersih)
function checkLoginStatus() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const loginNav = document.getElementById("nav-login");

    if (loginNav) {
        if (currentUser) {
            // Langsung memunculkan nama user dan tombol log-out di dalam tanda kurung
            loginNav.innerHTML = `${currentUser.nama.split(" ")[0]} (<span style="text-decoration:underline; cursor:pointer;">Logout</span>)`;
            loginNav.setAttribute("onclick", "prosesLogout(event)");
        } else {
            loginNav.textContent = "Login";
            loginNav.setAttribute("onclick", "openLoginModal(event)");
        }
    }
}

// 7. Proses Keluar Akun (Logout)
function prosesLogout(event) {
    if (event) event.preventDefault();
    if (confirm("Apakah Anda yakin ingin keluar akun?")) {
        localStorage.removeItem("currentUser");
        alert("Anda telah keluar akun.");
        location.reload();
    }
}

// Jalankan sistem pengecekan sesi otomatis saat website dimuat
document.addEventListener("DOMContentLoaded", checkLoginStatus);






let currentSlide = 0;
const slides = document.querySelectorAll('.slide');

function showSlide(index) {
  // Reset index jika kebablasan
  if (index >= slides.length) {
    currentSlide = 0;
  } else if (index < 0) {
    currentSlide = slides.length - 1;
  } else {
    currentSlide = index;
  }

  // Hapus class active dari semua slide, lalu tambah ke slide yang aktif
  slides.forEach(slide => slide.classList.remove('active'));
  slides[currentSlide].classList.add('active');
}

function changeSlide(direction) {
  showSlide(currentSlide + direction);
  resetTimer(); // Reset detikan otomatis kalau user klik manual
}

// Fitur Auto Slide jalankan setiap 5 detik
let slideTimer = setInterval(() => {
  changeSlide(1);
}, 3000);

function resetTimer() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    changeSlide(1);
  }, 3000);
}

