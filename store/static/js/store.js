(function () {
    "use strict";

    const CART_STORAGE_KEY = "mystore_cart_v1";

    // DOM Elements
    const productGrid = document.getElementById("product-grid");
    const searchInput = document.getElementById("product-search");
    const clearSearchBtn = document.getElementById("clear-search");
    const stockFilter = document.getElementById("stock-filter");
    const productSort = document.getElementById("product-sort");
    const productCountEl = document.getElementById("product-count");
    const searchEmptyEl = document.getElementById("search-empty");
    const resetFiltersBtn = document.getElementById("reset-filters-btn");

    const navToggle = document.getElementById("nav-toggle");
    const navMenu = document.getElementById("nav-menu");

    const cartToggle = document.getElementById("cart-toggle");
    const cartDrawer = document.getElementById("cart-drawer");
    const cartOverlay = document.getElementById("cart-overlay");
    const cartClose = document.getElementById("cart-close");
    const cartShopBtn = document.getElementById("cart-shop-btn");
    const cartItemsEl = document.getElementById("cart-items");
    const cartEmptyEl = document.getElementById("cart-empty");
    const cartCountEl = document.getElementById("cart-count");
    const cartLiveStatusEl = document.getElementById("cart-live-status");
    const cartSubtotalEl = document.getElementById("cart-subtotal");
    const cartClearBtn = document.getElementById("cart-clear");
    const cartCheckoutBtn = document.getElementById("cart-checkout");
    const cartFeedbackEl = document.getElementById("cart-feedback");

    const quickViewModal = document.getElementById("quick-view-modal");
    const modalImageWrap = document.getElementById("modal-image-wrap");
    const modalBadge = document.getElementById("modal-badge");
    const modalTitle = document.getElementById("modal-title");
    const modalPrice = document.getElementById("modal-price");
    const modalStock = document.getElementById("modal-stock");
    const modalDescription = document.getElementById("modal-description");
    const modalAddCartBtn = document.getElementById("modal-add-cart");
    const modalCloseBtn = document.getElementById("modal-close");

    const contactForm = document.getElementById("contact-form");
    const contactFeedback = document.getElementById("contact-feedback");

    // State
    let cart = loadCart();
    let lastFocusedElement = null;
    const productCards = productGrid
        ? Array.from(productGrid.querySelectorAll(".product-card")).map((card, index) => ({
              el: card,
              order: index,
              id: String(card.dataset.id || index + 1),
              name: (card.dataset.name || card.querySelector(".product-title")?.textContent || "").trim(),
              price: parseFloat(card.dataset.price || "0") || 0,
              stock: parseInt(card.dataset.stock || "0", 10) || 0,
              image: (card.dataset.image || "").trim(),
              description: (card.dataset.description || card.querySelector(".product-description")?.textContent || "").trim(),
          }))
        : [];
    const productMap = new Map(productCards.map((item) => [item.id, item]));

    // Utilities
    function formatINR(amount) {
        const value = Number(amount) || 0;
        return "₹" + value.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }

    function escapeHTML(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function createFallbackSVG(label) {
        const wrapper = document.createElement("div");
        wrapper.className = "product-image-fallback";
        wrapper.setAttribute("role", "img");
        wrapper.setAttribute("aria-label", label + " image placeholder");
        wrapper.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<rect x="3" y="3" width="18" height="18" rx="3"/>' +
            '<circle cx="8.5" cy="8.5" r="1.5"/>' +
            '<path d="m21 15-5-5L5 21"/>' +
            "</svg>" +
            "<span>" + escapeHTML(label) + "</span>";
        return wrapper;
    }

    function attachImageFallback(img, label) {
        if (!img) return;
        const replaceWithFallback = () => {
            if (!img.parentNode) return;
            img.replaceWith(createFallbackSVG(label));
        };
        img.addEventListener("error", replaceWithFallback, { once: true });
        if (img.complete && img.naturalWidth === 0) {
            replaceWithFallback();
        }
    }

    function getStockMeta(stock) {
        if (stock <= 0) {
            return { cls: "out-of-stock", label: "Out of Stock", note: "Currently out of stock" };
        }
        if (stock <= 5) {
            return {
                cls: "low-stock",
                label: "Low Stock (" + stock + " left)",
                note: "Only " + stock + " unit" + (stock === 1 ? "" : "s") + " left in stock",
            };
        }
        return { cls: "in-stock", label: "In Stock", note: stock + " units ready to ship" };
    }

    // Toast Notifications
    function getToastContainer() {
        let container = document.getElementById("toast-container");
        if (!container) {
            container = document.createElement("div");
            container.id = "toast-container";
            container.className = "toast-container";
            container.setAttribute("aria-live", "polite");
            container.setAttribute("aria-atomic", "true");
            document.body.appendChild(container);
        }
        return container;
    }

    function showToast(message, type) {
        const container = getToastContainer();
        const toast = document.createElement("div");
        toast.className = "toast " + (type ? "toast-" + type : "toast-success");
        toast.textContent = message;
        container.appendChild(toast);

        window.setTimeout(() => {
            toast.classList.add("is-leaving");
            window.setTimeout(() => {
                toast.remove();
            }, 220);
        }, 2800);
    }

    // LocalStorage Cart Persistence
    function loadCart() {
        try {
            const raw = window.localStorage.getItem(CART_STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (_err) {
            return [];
        }
    }

    function saveCart() {
        try {
            window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch (_err) {
            // Ignore storage quota / privacy mode errors
        }
    }

    function clearCartFeedback() {
        if (!cartFeedbackEl) return;
        cartFeedbackEl.hidden = true;
        cartFeedbackEl.textContent = "";
        cartFeedbackEl.classList.remove("is-warning");
    }

    function showCartFeedback(message, isWarning) {
        if (!cartFeedbackEl) return;
        cartFeedbackEl.textContent = message;
        cartFeedbackEl.classList.toggle("is-warning", Boolean(isWarning));
        cartFeedbackEl.hidden = false;
    }

    // Cart Mutations & Rendering
    function addToCart(productId) {
        const product = productMap.get(String(productId));
        if (!product) return;

        if (product.stock <= 0) {
            showToast(product.name + " is currently out of stock.", "warning");
            return;
        }

        clearCartFeedback();
        const existing = cart.find((item) => item.id === product.id);
        if (existing) {
            if (existing.quantity >= product.stock) {
                showToast("Maximum available stock (" + product.stock + ") reached for " + product.name + ".", "warning");
                return;
            }
            existing.quantity += 1;
            existing.stock = product.stock;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                stock: product.stock,
                quantity: 1,
            });
        }

        saveCart();
        renderCart();
        showToast('Added "' + product.name + '" to cart.', "success");
    }

    function updateCartQuantity(productId, delta) {
        const idx = cart.findIndex((item) => item.id === String(productId));
        if (idx === -1) return;

        clearCartFeedback();
        const item = cart[idx];
        const liveProduct = productMap.get(item.id);
        const maxStock = liveProduct ? liveProduct.stock : item.stock;
        const nextQty = item.quantity + delta;

        if (nextQty <= 0) {
            const removedName = item.name;
            cart.splice(idx, 1);
            saveCart();
            renderCart();
            showToast('Removed "' + removedName + '" from cart.', "warning");
            return;
        }

        if (maxStock > 0 && nextQty > maxStock) {
            showToast("Only " + maxStock + " unit(s) available for " + item.name + ".", "warning");
            return;
        }

        item.quantity = nextQty;
        saveCart();
        renderCart();
    }

    function removeFromCart(productId) {
        const idx = cart.findIndex((item) => item.id === String(productId));
        if (idx === -1) return;

        clearCartFeedback();
        const removedName = cart[idx].name;
        cart.splice(idx, 1);
        saveCart();
        renderCart();
        showToast('Removed "' + removedName + '" from cart.', "warning");
    }

    function clearCart() {
        if (cart.length === 0) {
            showCartFeedback("Your cart is already empty.", true);
            return;
        }
        cart = [];
        saveCart();
        renderCart();
        showCartFeedback("Cart cleared.", false);
        showToast("Cleared all items from cart.", "warning");
    }

    function renderCart() {
        const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

        if (cartCountEl) {
            cartCountEl.textContent = String(totalQty);
        }
        const liveText = totalQty + " item" + (totalQty === 1 ? "" : "s") + " in cart";
        if (cartLiveStatusEl) {
            cartLiveStatusEl.textContent = liveText;
        }
        if (cartToggle) {
            cartToggle.setAttribute("aria-label", "Open shopping cart, " + liveText);
        }
        if (cartSubtotalEl) {
            cartSubtotalEl.textContent = formatINR(subtotal);
        }

        if (!cartItemsEl || !cartEmptyEl) return;

        const hasItems = cart.length > 0;
        cartEmptyEl.hidden = hasItems;
        cartItemsEl.hidden = !hasItems;

        if (cartClearBtn) cartClearBtn.disabled = !hasItems;
        if (cartCheckoutBtn) cartCheckoutBtn.disabled = !hasItems;

        cartItemsEl.innerHTML = "";
        if (!hasItems) return;

        const fragment = document.createDocumentFragment();
        cart.forEach((item) => {
            const row = document.createElement("div");
            row.className = "cart-item";
            row.dataset.id = item.id;

            const thumb = document.createElement("div");
            thumb.className = "cart-item-thumb";
            if (item.image) {
                const img = document.createElement("img");
                img.src = item.image;
                img.alt = item.name;
                img.addEventListener("error", () => {
                    thumb.textContent = "Item";
                }, { once: true });
                thumb.appendChild(img);
            } else {
                thumb.textContent = item.name.slice(0, 2).toUpperCase();
            }

            const info = document.createElement("div");
            info.className = "cart-item-info";

            const top = document.createElement("div");
            top.className = "cart-item-top";

            const title = document.createElement("h3");
            title.className = "cart-item-title";
            title.textContent = item.name;

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "cart-item-remove";
            removeBtn.dataset.action = "remove";
            removeBtn.setAttribute("aria-label", "Remove " + item.name + " from cart");
            removeBtn.textContent = "Remove";

            top.appendChild(title);
            top.appendChild(removeBtn);

            const price = document.createElement("div");
            price.className = "cart-item-price";
            price.textContent = formatINR(item.price) + " each";

            const controls = document.createElement("div");
            controls.className = "cart-item-controls";

            const qtyBox = document.createElement("div");
            qtyBox.className = "cart-qty";

            const decBtn = document.createElement("button");
            decBtn.type = "button";
            decBtn.className = "qty-btn";
            decBtn.dataset.action = "dec";
            decBtn.setAttribute("aria-label", "Decrease quantity of " + item.name);
            decBtn.textContent = "−";

            const qtyVal = document.createElement("span");
            qtyVal.className = "qty-value";
            qtyVal.textContent = String(item.quantity);

            const incBtn = document.createElement("button");
            incBtn.type = "button";
            incBtn.className = "qty-btn";
            incBtn.dataset.action = "inc";
            incBtn.setAttribute("aria-label", "Increase quantity of " + item.name);
            incBtn.textContent = "+";
            if (item.stock > 0 && item.quantity >= item.stock) {
                incBtn.disabled = true;
            }

            qtyBox.appendChild(decBtn);
            qtyBox.appendChild(qtyVal);
            qtyBox.appendChild(incBtn);

            const lineTotal = document.createElement("span");
            lineTotal.className = "cart-line-total";
            lineTotal.textContent = formatINR(item.price * item.quantity);

            controls.appendChild(qtyBox);
            controls.appendChild(lineTotal);

            info.appendChild(top);
            info.appendChild(price);
            info.appendChild(controls);

            row.appendChild(thumb);
            row.appendChild(info);
            fragment.appendChild(row);
        });

        cartItemsEl.appendChild(fragment);
    }

    // Drawer Open / Close
    function openCartDrawer() {
        if (!cartDrawer || !cartOverlay) return;
        lastFocusedElement = document.activeElement;
        cartDrawer.classList.add("open");
        cartOverlay.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
        cartOverlay.setAttribute("aria-hidden", "false");
        if (cartToggle) cartToggle.setAttribute("aria-expanded", "true");
        document.body.classList.add("drawer-open");
        if (cartClose) cartClose.focus();
    }

    function closeCartDrawer() {
        if (!cartDrawer || !cartOverlay) return;
        cartDrawer.classList.remove("open");
        cartOverlay.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
        cartOverlay.setAttribute("aria-hidden", "true");
        if (cartToggle) cartToggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("drawer-open");
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }

    // Quick-View Modal
    function openQuickView(productId) {
        if (!quickViewModal) return;
        const product = productMap.get(String(productId));
        if (!product) return;

        lastFocusedElement = document.activeElement;
        const stockMeta = getStockMeta(product.stock);

        if (modalImageWrap) {
            modalImageWrap.innerHTML = "";
            if (product.image) {
                const img = document.createElement("img");
                img.src = product.image;
                img.alt = product.name;
                attachImageFallback(img, product.name);
                modalImageWrap.appendChild(img);
            } else {
                modalImageWrap.appendChild(createFallbackSVG(product.name));
            }
        }

        if (modalBadge) {
            modalBadge.className = "stock-badge " + stockMeta.cls;
            modalBadge.textContent = stockMeta.label;
        }
        if (modalTitle) modalTitle.textContent = product.name;
        if (modalPrice) modalPrice.textContent = formatINR(product.price);
        if (modalStock) modalStock.textContent = stockMeta.note;
        if (modalDescription) modalDescription.textContent = product.description;

        if (modalAddCartBtn) {
            modalAddCartBtn.dataset.id = product.id;
            if (product.stock <= 0) {
                modalAddCartBtn.disabled = true;
                modalAddCartBtn.setAttribute("aria-disabled", "true");
                modalAddCartBtn.textContent = "Sold Out";
            } else {
                modalAddCartBtn.disabled = false;
                modalAddCartBtn.removeAttribute("aria-disabled");
                modalAddCartBtn.textContent = "Add to Cart";
            }
        }

        quickViewModal.classList.add("open");
        quickViewModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeQuickView() {
        if (!quickViewModal || !quickViewModal.classList.contains("open")) return;
        quickViewModal.classList.remove("open");
        quickViewModal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
    }

    // Search, Filter & Sort
    function applyCatalogFilters() {
        if (!productGrid) return;

        const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
        const stockMode = stockFilter ? stockFilter.value : "all";
        const sortMode = productSort ? productSort.value : "featured";

        if (clearSearchBtn) {
            clearSearchBtn.hidden = query.length === 0;
        }

        const sorted = [...productCards].sort((a, b) => {
            if (sortMode === "price-asc") return a.price - b.price;
            if (sortMode === "price-desc") return b.price - a.price;
            if (sortMode === "name-asc") return a.name.localeCompare(b.name);
            return a.order - b.order;
        });

        let visibleCount = 0;
        sorted.forEach((item) => {
            const matchesSearch =
                !query ||
                item.name.toLowerCase().includes(query) ||
                item.description.toLowerCase().includes(query);
            const matchesStock = stockMode !== "in-stock" || item.stock > 0;
            const visible = matchesSearch && matchesStock;

            item.el.classList.toggle("is-hidden", !visible);
            if (visible) visibleCount += 1;
            productGrid.appendChild(item.el);
        });

        if (productCountEl) {
            const total = productCards.length;
            const noun = visibleCount === 1 ? "product" : "products";
            productCountEl.textContent =
                visibleCount === total
                    ? "Showing " + visibleCount + " " + noun
                    : "Showing " + visibleCount + " of " + total + " products";
        }

        if (searchEmptyEl) {
            searchEmptyEl.hidden = productCards.length === 0 || visibleCount > 0;
        }
    }

    function resetCatalogFilters() {
        if (searchInput) searchInput.value = "";
        if (stockFilter) stockFilter.value = "all";
        if (productSort) productSort.value = "featured";
        applyCatalogFilters();
    }

    // Event Wiring
    productCards.forEach((item) => {
        const img = item.el.querySelector("img.product-image");
        if (img) attachImageFallback(img, item.name);
    });

    if (searchInput) {
        searchInput.addEventListener("input", applyCatalogFilters);
    }

    if (clearSearchBtn) {
        clearSearchBtn.addEventListener("click", () => {
            if (searchInput) {
                searchInput.value = "";
                searchInput.focus();
            }
            applyCatalogFilters();
        });
    }

    if (stockFilter) {
        stockFilter.addEventListener("change", applyCatalogFilters);
    }

    if (productSort) {
        productSort.addEventListener("change", applyCatalogFilters);
    }

    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener("click", resetCatalogFilters);
    }

    if (productGrid) {
        productGrid.addEventListener("click", (event) => {
            const addBtn = event.target.closest(".btn-add-cart");
            if (addBtn) {
                addToCart(addBtn.dataset.id);
                return;
            }
            const quickBtn = event.target.closest(".btn-quick-view");
            if (quickBtn) {
                openQuickView(quickBtn.dataset.id);
            }
        });
    }

    if (quickViewModal) {
        quickViewModal.addEventListener("click", (event) => {
            if (event.target.closest("[data-close-modal]")) {
                closeQuickView();
            }
        });
    }

    if (modalAddCartBtn) {
        modalAddCartBtn.addEventListener("click", () => {
            const id = modalAddCartBtn.dataset.id;
            if (id) {
                addToCart(id);
                closeQuickView();
            }
        });
    }

    if (cartToggle) {
        cartToggle.addEventListener("click", openCartDrawer);
    }

    if (cartClose) {
        cartClose.addEventListener("click", closeCartDrawer);
    }

    if (cartOverlay) {
        cartOverlay.addEventListener("click", closeCartDrawer);
    }

    if (cartShopBtn) {
        cartShopBtn.addEventListener("click", () => {
            closeCartDrawer();
            const productsSection = document.getElementById("products");
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: "smooth" });
            }
        });
    }

    if (cartItemsEl) {
        cartItemsEl.addEventListener("click", (event) => {
            const actionBtn = event.target.closest("[data-action]");
            if (!actionBtn) return;
            const row = actionBtn.closest(".cart-item");
            if (!row) return;
            const id = row.dataset.id;
            const action = actionBtn.dataset.action;

            if (action === "inc") updateCartQuantity(id, 1);
            else if (action === "dec") updateCartQuantity(id, -1);
            else if (action === "remove") removeFromCart(id);
        });
    }

    if (cartClearBtn) {
        cartClearBtn.addEventListener("click", clearCart);
    }

    if (cartCheckoutBtn) {
        cartCheckoutBtn.addEventListener("click", () => {
            if (cart.length === 0) {
                showCartFeedback("Add items to your cart before checking out.", true);
                return;
            }
            const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
            const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
            showCartFeedback(
                "Checkout ready: " + totalQty + " item" + (totalQty === 1 ? "" : "s") + " totaling " + formatINR(subtotal) + ".",
                false
            );
            showToast("Proceeding with " + formatINR(subtotal) + " order summary!", "success");
        });
    }

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        navMenu.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                navMenu.classList.remove("open");
                navToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    if (contactForm && contactFeedback) {
        contactForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const nameInput = document.getElementById("contact-name");
            const emailInput = document.getElementById("contact-email");
            const msgInput = document.getElementById("contact-message");

            const nameVal = (nameInput ? nameInput.value : "").trim();
            const emailVal = (emailInput ? emailInput.value : "").trim();
            const msgVal = (msgInput ? msgInput.value : "").trim();

            if (!nameVal || !emailVal || !msgVal || !emailVal.includes("@")) {
                contactFeedback.textContent = "Please fill in your name, a valid email address, and your message.";
                contactFeedback.classList.add("is-error");
                contactFeedback.hidden = false;
                return;
            }

            contactFeedback.textContent = "Thanks, " + nameVal + "! Your message has been received. Our team will reply soon.";
            contactFeedback.classList.remove("is-error");
            contactFeedback.hidden = false;
            contactForm.reset();
            showToast("Message sent! We will reply shortly.", "success");
        });
    }

    function trapFocus(container, event) {
        if (!container) return;
        const focusables = Array.from(
            container.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ).filter((el) => !el.hidden && el.offsetParent !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Tab") {
            if (quickViewModal && quickViewModal.classList.contains("open")) {
                trapFocus(quickViewModal.querySelector(".modal-dialog") || quickViewModal, event);
            } else if (cartDrawer && cartDrawer.classList.contains("open")) {
                trapFocus(cartDrawer, event);
            }
            return;
        }
        if (event.key !== "Escape") return;
        if (quickViewModal && quickViewModal.classList.contains("open")) {
            closeQuickView();
        } else if (cartDrawer && cartDrawer.classList.contains("open")) {
            closeCartDrawer();
        } else if (navMenu && navMenu.classList.contains("open")) {
            navMenu.classList.remove("open");
            if (navToggle) navToggle.setAttribute("aria-expanded", "false");
        }
    });

    // Initial render
    applyCatalogFilters();
    renderCart();
})();
