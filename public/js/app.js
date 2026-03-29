document.addEventListener('DOMContentLoaded', () => {
    
    // --- CART STATE --- //
    let cart = JSON.parse(localStorage.getItem('kisan_cart')) || [];
    const countElement = document.getElementById('cart-count');
    
    function updateCartCount() {
        if (!countElement) return;
        const totalRows = cart.reduce((total, item) => total + item.qty, 0);
        countElement.innerText = totalRows;
        if (totalRows > 0) countElement.classList.remove('opacity-0');
        else countElement.classList.add('opacity-0');
    }

    const cartBtn = document.getElementById('cart-btn');
    if (cartBtn) cartBtn.addEventListener('click', () => { window.location.href = 'cart.html'; });

    function saveCart() {
        localStorage.setItem('kisan_cart', JSON.stringify(cart));
        updateCartCount();
    }

    // --- LANGUAGE TOGGLE LOGIC --- //
    const langBtn = document.querySelectorAll('button .material-symbols-outlined');
    let translateBtn = null;
    langBtn.forEach(btn => { if(btn.innerText === 'translate') translateBtn = btn.parentElement; });

    if (translateBtn) {
        const dropdown = document.createElement('div');
        dropdown.id = 'lang-dropdown';
        dropdown.className = 'absolute top-full mt-2 right-0 bg-white shadow-2xl rounded-2xl p-2 w-48 hidden flex-col z-[100] border border-outline-variant/20';
        dropdown.innerHTML = `
            <button class="flex items-center gap-3 p-3 hover:bg-surface-container rounded-xl transition-all text-left font-bold" data-lang="en">
                <span class="text-lg">🇺🇸</span> English
            </button>
            <button class="flex items-center gap-3 p-3 hover:bg-surface-container rounded-xl transition-all text-left font-bold" data-lang="ta">
                <span class="text-lg">🇮🇳</span> தமிழ் (Tamil)
            </button>
        `;
        translateBtn.style.position = 'relative';
        translateBtn.appendChild(dropdown);
        translateBtn.addEventListener('click', (e) => { e.stopPropagation(); dropdown.classList.toggle('hidden'); });
        document.addEventListener('click', () => dropdown.classList.add('hidden'));

        const translations = {
            'en': { 'Dashboard': 'Dashboard', 'Profile': 'Profile', 'B2B': 'B2B', 'Rental': 'Rental', 'Store': 'Store', 'Livestock': 'Livestock', 'Soil': 'Soil', 'Waste': 'Waste' },
            'ta': { 'Dashboard': 'தகவல் பலகை', 'Profile': 'சுயவிவரம்', 'B2B': 'கூட்டுறவு', 'Rental': 'வாடகை', 'Store': 'கடை', 'Livestock': 'கால்நடை', 'Soil': 'மண் வளம்', 'Waste': 'கழிவு மேலாண்மை' }
        };

        dropdown.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => {
                const lang = btn.getAttribute('data-lang');
                localStorage.setItem('kisan_lang', lang);
                applyLanguage(lang);
            });
        });

        function applyLanguage(lang) {
            const navLinks = document.querySelectorAll('header nav a, aside nav a, aside .flex-1 a');
            navLinks.forEach(link => {
                for (const [en, ta] of Object.entries(translations.ta)) {
                    if (lang === 'ta' && (link.innerText.includes(en) || link.innerText.includes(ta))) link.innerHTML = link.innerHTML.replace(en, ta);
                    else if (lang === 'en' && (link.innerText.includes(ta) || link.innerText.includes(en))) link.innerHTML = link.innerHTML.replace(ta, en);
                }
            });
        }
        const savedLang = localStorage.getItem('kisan_lang') || 'en';
        if (savedLang === 'ta') setTimeout(() => applyLanguage('ta'), 100);
    }

    // --- FETCH PRODUCTS --- //
    const productsContainer = document.getElementById('products-container');
    if (productsContainer) initProducts();

    async function initProducts() {
        const isB2B = window.location.pathname.includes('b2b');
        try {
            const res = await fetch(`/api/products?b2b=${isB2B}`);
            const products = await res.json();
            if (products.length === 0) { productsContainer.innerHTML = '<p class="col-span-full py-12 text-center text-gray-500 font-bold">No products found.</p>'; return; }
            let html = '';
            products.forEach(p => {
                html += `
                <div class="group bg-surface-container-low rounded-[2rem] overflow-hidden flex flex-col transition-all hover:translate-y-[-4px] shadow-sm border border-transparent hover:border-outline-variant/20">
                    <div class="relative h-64 bg-green-50 flex items-center justify-center p-8"><span class="material-symbols-outlined text-9xl text-primary opacity-20">eco</span></div>
                    <div class="p-8 flex-1 flex flex-col">
                        <div class="flex justify-between items-start mb-2"><span class="text-sm font-bold text-tertiary tracking-widest uppercase">Certified</span><span class="text-2xl font-black text-on-surface">₹${p.price.toFixed(2)}</span></div>
                        <h3 class="text-2xl font-headline font-extrabold mb-4 group-hover:text-primary transition-colors">${p.name}</h3>
                        <button data-name="${p.name}" data-price="${p.price}" class="w-full py-5 bg-primary text-white rounded-2xl font-bold text-lg dynamic-add-btn">Add to Order</button>
                    </div>
                </div>`;
            });
            productsContainer.innerHTML = html;
            document.querySelectorAll('.dynamic-add-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const name = btn.getAttribute('data-name'), price = parseFloat(btn.getAttribute('data-price'));
                    const existing = cart.find(i => i.name === name);
                    if (existing) existing.qty += 1; else cart.push({ id: Date.now(), name, price, qty: 1 });
                    saveCart();
                });
            });
        } catch (err) { productsContainer.innerHTML = '<p class="col-span-full py-12 text-center text-red-500 font-bold">Failed to load products.</p>'; }
    }

    // --- UNIVERSAL ADD TO CART --- //
    const modernAddButtons = document.querySelectorAll('.add-to-cart-btn, .rent-now-btn');
    modernAddButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.getAttribute('data-name'), price = parseFloat(btn.getAttribute('data-price')) || 0, id = btn.getAttribute('data-id') || Date.now();
            if (!name) return;
            const existing = cart.find(i => i.name === name);
            if (existing) existing.qty += 1; else cart.push({ id, name, price, qty: 1 });
            saveCart();
            const originalHTML = btn.innerHTML;
            btn.innerHTML = `<span class="material-symbols-outlined text-xl">check</span> Added!`;
            setTimeout(() => { btn.innerHTML = originalHTML; }, 2000);
        });
    });

    // --- B2B MODAL & GROUP LOGIC --- //
    const b2bModal = document.getElementById('b2b-modal');
    const modalContent = document.getElementById('modal-content');
    const modalCloses = document.querySelectorAll('.modal-close');
    function openB2BModal(html) { if (!b2bModal || !modalContent) return; modalContent.innerHTML = html; b2bModal.classList.remove('hidden'); document.body.style.overflow = 'hidden'; }
    function closeB2BModal() { if (!b2bModal) return; b2bModal.classList.add('hidden'); document.body.style.overflow = ''; }
    modalCloses.forEach(btn => btn.addEventListener('click', closeB2BModal));

    document.querySelectorAll('.join-pool-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.getAttribute('data-pool-name');
            const html = `<div class="text-center"><h2 class="text-3xl font-black font-headline mb-2">${name}</h2><p class="text-on-surface-variant mb-8">Related Products & Tiered Pricing</p></div><div class="space-y-4"><div class="flex justify-between items-center p-4 bg-surface-container rounded-2xl"><div><p class="font-bold">Tier 1 (Current)</p><p class="text-xs text-on-surface-variant">0 - 4500 MT</p></div><p class="font-black text-xl">₹38,500/MT</p></div><div class="flex justify-between items-center p-4 bg-primary/20 border border-primary rounded-2xl"><div><p class="font-bold text-primary">Tier 2 (Goal)</p></div><p class="font-black text-xl text-primary">₹34,200/MT</p></div></div><button class="w-full py-5 bg-primary text-white font-bold rounded-2xl shadow-lg mt-6">Confirm Participation</button>`;
            openB2BModal(html);
        });
    });

    document.querySelectorAll('.view-group-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const html = `<h2 class="text-2xl font-black font-headline mb-6">Farmer Group: Coimbatore West</h2><div class="space-y-4"><div class="flex items-center gap-4 p-4 hover:bg-surface-container rounded-2xl border border-outline-variant/10"><div><p class="font-bold">S. Kumarasamy</p><p class="text-xs text-on-surface-variant">Contributes: 450kg Premium Carrots</p></div></div><div class="flex items-center gap-4 p-4 hover:bg-surface-container rounded-2xl border border-outline-variant/10"><div><p class="font-bold">M. Arulmani</p><p class="text-xs text-on-surface-variant">Contributes: 1200kg Red Tomatoes</p></div></div></div>`;
            openB2BModal(html);
        });
    });

    // --- PAYMENT & CHECKOUT logic --- //
    const paymentForm = document.getElementById('payment-form');
    if (paymentForm) {
        const totalDisplay = document.getElementById('payment-total');
        if (totalDisplay) totalDisplay.innerText = `₹${localStorage.getItem('kisan_checkout_total') || '0.00'}`;
        paymentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const address = document.querySelector('textarea').value, checkoutTotal = localStorage.getItem('kisan_checkout_total');
            try {
                const res = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cartTotal: parseFloat(checkoutTotal), orderDetails: { address } }) });
                const data = await res.json();
                localStorage.removeItem('kisan_cart');
                alert(data.msg); window.location.href = "tracking.html";
            } catch (err) { alert("Payment error."); }
        });
    }

    // --- CART PAGE RENDER --- //
    const cartContainer = document.getElementById('cart-items-container');
    if (cartContainer) renderCartPage();

    function renderCartPage() {
        if (cart.length === 0) { cartContainer.innerHTML = `<p class="p-8 text-center text-on-surface-variant font-bold">Empty Cart.</p>`; return; }
        let html = '', subtotal = 0;
        cart.forEach((item, index) => {
            subtotal += item.price * item.qty;
            html += `<div class="bg-white p-6 rounded-3xl mb-4 flex justify-between items-center border border-outline-variant/10"><span class="font-bold flex-1">${item.name}</span><span class="px-4 font-black">₹${(item.price * item.qty).toFixed(2)}</span></div>`;
        });
        cartContainer.innerHTML = html;
        const total = subtotal * 1.05;
        document.getElementById('cart-total').innerText = `₹${total.toFixed(2)}`;
        localStorage.setItem('kisan_checkout_total', total.toFixed(2));
    }

    // --- CROP MANAGEMENT --- //
    const fieldAContainer = document.getElementById('field-a-crops-container'), fieldBContainer = document.getElementById('field-b-crops-container');
    let cropsA = JSON.parse(localStorage.getItem('kisan_crops_a')) || ['Tomato', 'Chilli'], cropsB = JSON.parse(localStorage.getItem('kisan_crops_b')) || ['Maize'];
    function renderCrops(field) {
        const container = field === 'A' ? fieldAContainer : fieldBContainer, list = field === 'A' ? cropsA : cropsB;
        if (!container) return;
        container.innerHTML = list.map((crop, idx) => `<div class="flex items-center gap-2 px-4 py-2 bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/10"><span class="text-sm font-semibold">${crop}</span><button class="text-error ml-2 remove-crop" data-field="${field}" data-index="${idx}"><span class="material-symbols-outlined text-sm">close</span></button></div>`).join('');
        container.querySelectorAll('.remove-crop').forEach(btn => btn.addEventListener('click', () => { const f = btn.getAttribute('data-field'), i = parseInt(btn.getAttribute('data-index')); if (f === 'A') cropsA.splice(i, 1); else cropsB.splice(i, 1); renderCrops(f); }));
    }
    function setupAddCrop(field) {
        const addBtn = document.getElementById(`btn-add-crop-${field.toLowerCase()}`), confirmBtn = document.getElementById(`btn-confirm-crop-${field.toLowerCase()}`), input = document.getElementById(`field-${field.toLowerCase()}-crop-input`);
        if (!addBtn || !confirmBtn || !input) return;
        addBtn.addEventListener('click', () => { addBtn.classList.add('hidden'); input.classList.remove('hidden'); confirmBtn.classList.remove('hidden'); input.focus(); });
        confirmBtn.addEventListener('click', () => { const val = input.value.trim(); if (val) { if (field === 'A') cropsA.push(val); else cropsB.push(val); renderCrops(field); } input.value = ''; input.classList.add('hidden'); confirmBtn.classList.add('hidden'); addBtn.classList.remove('hidden'); });
    }

    // --- PROFILE MANAGEMENT --- //
    const nameInput = document.getElementById('farmer-name-input'), ageInput = document.getElementById('farmer-age-input'), salesInput = document.getElementById('total-sales-input'), landInput = document.getElementById('land-size-input'), saveProfileBtn = document.getElementById('save-profile-btn');
    function loadProfile() { if (!nameInput) return; nameInput.value = localStorage.getItem('kisan_farmer_name') || 'M. Rajendran'; ageInput.value = localStorage.getItem('kisan_farmer_age') || '58'; salesInput.value = localStorage.getItem('kisan_total_sales') || '485000'; landInput.value = localStorage.getItem('kisan_land_size') || '6.7'; }
    if (saveProfileBtn) { saveProfileBtn.addEventListener('click', () => { localStorage.setItem('kisan_farmer_name', nameInput.value); localStorage.setItem('kisan_farmer_age', ageInput.value); localStorage.setItem('kisan_total_sales', salesInput.value); localStorage.setItem('kisan_land_size', landInput.value); localStorage.setItem('kisan_crops_a', JSON.stringify(cropsA)); localStorage.setItem('kisan_crops_b', JSON.stringify(cropsB)); saveProfileBtn.innerHTML = "Saved!"; setTimeout(() => { window.location.href = 'index.html'; }, 1000); }); }
    function syncFarmerProfile() {
        const savedName = localStorage.getItem('kisan_farmer_name') || 'M. Rajendran';
        const displayEl = document.getElementById('display-farmer-name');
        if (displayEl) displayEl.innerText = `Farmer ${savedName.split(' ')[0]}`;

        // Sync Total Sales to Dashboard
        const savedSales = localStorage.getItem('kisan_total_sales') || '485000';
        const salesEl = document.getElementById('display-total-sales');
        if (salesEl) {
            const formatted = new Intl.NumberFormat('en-IN').format(savedSales);
            salesEl.innerText = `₹${formatted}`;
        }
    }

    // --- FINAL INIT --- //
    updateCartCount(); syncFarmerProfile(); loadProfile();
    if (fieldAContainer) { renderCrops('A'); renderCrops('B'); setupAddCrop('A'); setupAddCrop('B'); }
});
