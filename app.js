document.addEventListener('DOMContentLoaded', () => {

    // ----------------------------------------------------------------------
    // --- GLOBAL NAVIGATION INJECTION & ACTIVE STATE ---
    // ----------------------------------------------------------------------
    const navPlaceholder = document.querySelector('header.minimal-nav');
    if (navPlaceholder) {
        // Active state logic
        const currentPath = window.location.pathname.split('/').pop() || 'index.html';
        const links = navPlaceholder.querySelectorAll('a');
        links.forEach(link => {
            const linkPath = link.getAttribute('href');
            if (linkPath === currentPath) {
                link.classList.add('active');
            }
        });
    }

    // ----------------------------------------------------------------------
    // --- LOGIC FOR LANDING PAGE (INDEX.HTML) ONLY ---
    // ----------------------------------------------------------------------
    if (document.body.classList.contains('dark-body')) {

        // 1. Define your video file paths here (Video Randomizer Logic)
        const videoFiles = [
            'videos/1.mp4', 
            'videos/2.mp4', 
            'videos/3.mp4', 
            'videos/4.mp4', 
            'videos/5.mp4', 
            'videos/6.mp4', 
            'videos/7.mp4', 
            'videos/8.mp4', 
        ];

        // 2. Select a random index and path
        const randomIndex = Math.floor(Math.random() * videoFiles.length);
        const selectedVideoPath = videoFiles[randomIndex];

        // 3. Apply the random path to the video element
        const videoElement = document.getElementById('fullPageVideo');

        if (videoElement) {
            let sourceElement = videoElement.querySelector('source');

            if (!sourceElement) {
                sourceElement = document.createElement('source');
                videoElement.appendChild(sourceElement);
            }

            sourceElement.src = selectedVideoPath;
            sourceElement.type = 'video/mp4';

            videoElement.load();
        }

        // --- SIMPLIFIED VIDEO & MENU LOGIC ---
        const fullPageVideo = document.getElementById('fullPageVideo');
        const videoOverlayNav = document.getElementById('videoOverlayNav');

        if (fullPageVideo && videoOverlayNav) {

            // Auto-play video on load
            fullPageVideo.play().catch(error => console.log("Autoplay failed:", error));

            // Show menu on any scroll or after 1 second
            let menuShown = false;

            const showMenu = () => {
                if (!menuShown) {
                    videoOverlayNav.classList.add('is-visible');
                    menuShown = true;
                }
            };

            // Show menu after 1 second delay
            setTimeout(showMenu, 1000);

            // Also show menu on any scroll
            window.addEventListener('scroll', showMenu, { once: true });

            // Show menu on any mouse movement (optional)
            window.addEventListener('mousemove', showMenu, { once: true });
        }
    }
    // --- END LANDING PAGE LOGIC ---


    // ----------------------------------------------------------------------
    // --- PHOTOGRAPHY.HTML (ARCHIVES) NEW COLLECTION SYSTEM ---
    // ----------------------------------------------------------------------
    
    // Define all collections with their paths and photo counts
    const collections = [
        { name: 'Staying Home', path: 'images/ALLCOLLECTIONS/staying home', count: 'auto' },
        { name: 'Concrete, Paper, and Wood', path: 'images/ALLCOLLECTIONS/concrete, paper, and wood', count: 'auto' },
        { name: 'Up Above', path: 'images/ALLCOLLECTIONS/up above', count: 'auto' },
        { name: 'Never Meant to Fly', path: 'images/ALLCOLLECTIONS/never meant to fly', count: 'auto' },
        { name: 'Faith', path: 'images/ALLCOLLECTIONS/faith', count: 'auto' },
        { name: 'Retards', path: 'images/ALLCOLLECTIONS/retards', count: 'auto' },
        { name: 'Faces. Shown and Hidden', path: 'images/ALLCOLLECTIONS/faces. shown and hidden', count: 'auto' },
        { name: 'Coming and Going', path: 'images/ALLCOLLECTIONS/coming and going', count: 'auto' },
        { name: 'Neons', path: 'images/ALLCOLLECTIONS/neons', count: 'auto' },
        { name: 'Lack of Subject', path: 'images/ALLCOLLECTIONS/lack of subject', count: 'auto' },
        { name: 'Water', path: 'images/ALLCOLLECTIONS/water', count: 'auto' },
        { name: 'Fun and Games', path: 'images/ALLCOLLECTIONS/fun and games', count: 'auto' },
        { name: 'Decay', path: 'images/ALLCOLLECTIONS/decay', count: 'auto' },
        { name: 'Tracks', path: 'images/ALLCOLLECTIONS/tracks', count: 'auto' },
        { name: 'Exercise', path: 'images/ALLCOLLECTIONS/exercise', count: 'auto' },
        { name: 'Yards', path: 'images/ALLCOLLECTIONS/yards', count: 'auto' },
        { name: 'Valencia vs Tenderloin', path: 'images/ALLCOLLECTIONS/valencia vs tenderloin', count: 'auto' },
        { name: 'Digital Spinning', path: 'images/ALLCOLLECTIONS/digital spinning', count: 'auto' },
        { name: 'Find a Space', path: 'images/ALLCOLLECTIONS/find a space', count: 'auto' },
        { name: 'Peeking Around Corners', path: 'images/ALLCOLLECTIONS/peeking around corners', count: 'auto' },
        { name: 'Fences Two', path: 'images/ALLCOLLECTIONS/fences two', count: 'auto' },
        { name: 'Hands', path: 'images/ALLCOLLECTIONS/hands', count: 'auto' },
        { name: 'Fences', path: 'images/ALLCOLLECTIONS/fences', count: 'auto' },
        { name: 'Yards Two', path: 'images/ALLCOLLECTIONS/yards two', count: 'auto' }
    ];

    const collectionsGrid = document.getElementById('collectionsGrid');
    const collectionsView = document.getElementById('collectionsView');
    const galleryView = document.getElementById('galleryView');
    const galleryTitle = document.getElementById('galleryTitle');
    const photoGalleryContainer = document.getElementById('photoGalleryContainer');
    const backBtn = document.getElementById('backBtn');
    const photoLightbox = document.getElementById('photoLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxCounter = document.getElementById('lightboxCounter');

    let currentCollection = null;
    let currentPhotoIndex = 0;
    let currentPhotos = [];

    // Function to auto-detect photo count in a collection
    async function detectPhotoCount(collectionPath, maxPhotos = 200) {
        let count = 0;
        console.log('Detecting photos in:', collectionPath);
        
        // Check images sequentially until we get a 404
        for (let i = 1; i <= maxPhotos; i++) {
            try {
                const response = await fetch(`${collectionPath}/${i}.jpg`, { method: 'HEAD' });
                if (response.ok) {
                    count = i;
                } else {
                    break;
                }
            } catch {
                break;
            }
        }
        
        console.log('Found', count, 'photos in', collectionPath);
        return count;
    }

    if (collectionsGrid) {
        // Render collection grid with proper async handling
        (async () => {
            for (let index = 0; index < collections.length; index++) {
                const collection = collections[index];
                const collectionItem = document.createElement('div');
                collectionItem.classList.add('collection-item');
                collectionItem.dataset.index = index;

                // Set background image to first photo of collection
                const thumbnailPath = `${collection.path}/1.jpg`;

                // Auto-detect photo count if set to 'auto'
                let photoCount = collection.count;
                if (collection.count === 'auto') {
                    photoCount = await detectPhotoCount(collection.path);
                    collection.count = photoCount; // Update the collection object
                }

                collectionItem.innerHTML = `
                    <div class="collection-placeholder" style="background-image: url('${thumbnailPath}'); background-size: cover; background-position: center;"></div>
                    <div class="collection-count">${photoCount} PHOTOS</div>
                    <div class="collection-name">${collection.name}</div>
                `;

                collectionItem.addEventListener('click', () => {
                    loadCollection(collection);
                });

                collectionsGrid.appendChild(collectionItem);
            }
        })();
    }

    function loadCollection(collection) {
        currentCollection = collection;
        currentPhotos = [];

        // Get the actual count (which may have been auto-detected)
        const photoCount = typeof collection.count === 'number' ? collection.count : 0;

        // Generate array of photo paths based on collection's photo count
        for (let i = 1; i <= photoCount; i++) {
            currentPhotos.push(`${collection.path}/${i}.jpg`);
        }

        // Update title
        galleryTitle.textContent = collection.name;

        // Clear and populate photo gallery with frame numbers
        photoGalleryContainer.innerHTML = '';
        currentPhotos.forEach((photoPath, index) => {
            const photoItem = document.createElement('div');
            photoItem.classList.add('gallery-photo-item');
            
            const img = document.createElement('img');
            img.src = photoPath;
            img.alt = `${collection.name} - Photo ${index + 1}`;
            img.loading = 'lazy';
            
            // Add photo index number
            const photoIndex = document.createElement('div');
            photoIndex.classList.add('photo-index');
            photoIndex.textContent = `GT-${String(index + 1).padStart(3, '0')}`;
            
            photoItem.appendChild(img);
            photoItem.appendChild(photoIndex);
            
            photoItem.addEventListener('click', () => {
                openLightbox(index);
            });

            photoGalleryContainer.appendChild(photoItem);
        });

        // Switch views
        collectionsView.style.display = 'none';
        galleryView.style.display = 'block';
        window.scrollTo(0, 0);
    }

    if (backBtn) {
        backBtn.addEventListener('click', () => {
            galleryView.style.display = 'none';
            collectionsView.style.display = 'block';
            window.scrollTo(0, 0);
        });
    }

    function openLightbox(index) {
        currentPhotoIndex = index;
        updateLightboxImage();
        photoLightbox.classList.add('is-visible');
    }

    function closeLightbox() {
        photoLightbox.classList.remove('is-visible');
    }

    function updateLightboxImage() {
        lightboxImg.src = currentPhotos[currentPhotoIndex];
        lightboxCounter.textContent = `${currentPhotoIndex + 1} / ${currentPhotos.length}`;
        
        // Update or create metadata bar
        let metadataBar = document.getElementById('lightboxMetadata');
        if (!metadataBar) {
            metadataBar = document.createElement('div');
            metadataBar.id = 'lightboxMetadata';
            metadataBar.classList.add('lightbox-metadata');
            photoLightbox.appendChild(metadataBar);
        }
        metadataBar.textContent = `${currentCollection.name} — GT-${String(currentPhotoIndex + 1).padStart(3, '0')}`;
    }

    function nextPhoto() {
        currentPhotoIndex = (currentPhotoIndex + 1) % currentPhotos.length;
        updateLightboxImage();
    }

    function prevPhoto() {
        currentPhotoIndex = (currentPhotoIndex - 1 + currentPhotos.length) % currentPhotos.length;
        updateLightboxImage();
    }

    if (lightboxCloseBtn) {
        lightboxCloseBtn.addEventListener('click', closeLightbox);
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', nextPhoto);
    }

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', prevPhoto);
    }

    if (photoLightbox) {
        photoLightbox.addEventListener('click', (e) => {
            if (e.target === photoLightbox) {
                closeLightbox();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!photoLightbox.classList.contains('is-visible')) return;

            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') nextPhoto();
            if (e.key === 'ArrowLeft') prevPhoto();
        });
    }

    // --- END ARCHIVES LOGIC ---


    // ----------------------------------------------------------------------
    // --- VIDEOS PAGE COLLECTION SYSTEM WITH CATALOG NUMBERS ---
    // ----------------------------------------------------------------------

    // Define video collections with catalog numbers


    // ----------------------------------------------------------------------
    // --- BOOKS + ZINES PAGE - ARCHIVE INDEX CATALOG ---
    // ----------------------------------------------------------------------

    const publicationsCatalog = [
        {
            number: 'PUB-001',
            title: 'Process Notes Vol. 1',
            year: '2024',
            format: 'Hardcover',
            description: 'A collection of studio documentation, sketches, and written reflections from 2023. This limited edition artist book explores the creative process through intimate documentation.',
            specs: {
                pages: '120 pages',
                dimensions: '8.5" × 11"',
                edition: '50 copies',
                isbn: '978-0-000000-00-0'
            },
            status: 'available',
            price: '$75.00',
            coverImage: 'images/bookcovers/book1.jpg',
            detailPage: 'book-detail-1.html'
        },
        {
            number: 'PUB-002',
            title: 'Digital Archaeology',
            year: '2023',
            format: 'Softcover',
            description: 'Photographic documentation of the Digital Archaeology series with essays exploring the intersection of analog and digital preservation.',
            specs: {
                pages: '88 pages',
                dimensions: '9" × 12"',
                edition: '100 copies',
                isbn: '978-0-000000-01-0'
            },
            status: 'sold-out',
            price: '$65.00',
            coverImage: 'images/bookcovers/book2.jpg',
            detailPage: 'book-detail-2.html'
        },
        {
            number: 'PUB-003',
            title: 'Fragments & Traces',
            year: '2022',
            format: 'Hardcover',
            description: 'A visual exploration of memory, decay, and preservation through mixed media. Featuring original prints and hand-bound construction.',
            specs: {
                pages: '156 pages',
                dimensions: '10" × 13"',
                edition: '75 copies',
                isbn: '978-0-000000-02-0'
            },
            status: 'available',
            price: '$95.00',
            coverImage: 'images/bookcovers/book3.jpg',
            detailPage: 'book-detail-3.html'
        },
        {
            number: 'ZINE-004',
            title: 'Studio Bulletin #4',
            year: '2024',
            format: 'Risograph',
            description: 'Quarterly update featuring recent work and experiments. Printed in two-color risograph on recycled paper stock.',
            specs: {
                pages: '24 pages',
                dimensions: '5.5" × 8.5"',
                edition: 'Unlimited',
                isbn: 'N/A'
            },
            status: 'available',
            price: '$12.00',
            coverImage: 'images/bookcovers/zine1.jpg',
            detailPage: 'book-detail-4.html'
        },
        {
            number: 'ZINE-005',
            title: 'Studio Bulletin #3',
            year: '2024',
            format: 'Risograph',
            description: 'Winter 2024 edition with new photography and writings. Features work from the studio archives.',
            specs: {
                pages: '24 pages',
                dimensions: '5.5" × 8.5"',
                edition: 'Unlimited',
                isbn: 'N/A'
            },
            status: 'available',
            price: '$12.00',
            coverImage: 'images/bookcovers/zine2.jpg',
            detailPage: 'book-detail-5.html'
        },
        {
            number: 'ZINE-006',
            title: 'Scan Studies',
            year: '2023',
            format: 'Xerox',
            description: 'A zine exploring scanner-based image making and glitches. Created entirely using flatbed scanner techniques.',
            specs: {
                pages: '16 pages',
                dimensions: '8.5" × 11"',
                edition: '200 copies',
                isbn: 'N/A'
            },
            status: 'available',
            price: '$8.00',
            coverImage: 'images/bookcovers/zine3.jpg',
            detailPage: 'book-detail-6.html'
        },
        {
            number: 'ZINE-007',
            title: 'Studio Bulletin #2',
            year: '2023',
            format: 'Risograph',
            description: 'Fall 2023 edition documenting ongoing projects. Includes process notes and contact sheets.',
            specs: {
                pages: '24 pages',
                dimensions: '5.5" × 8.5"',
                edition: 'Unlimited',
                isbn: 'N/A'
            },
            status: 'available',
            price: '$12.00',
            coverImage: 'images/bookcovers/zine4.jpg',
            detailPage: 'book-detail-7.html'
        },
        {
            number: 'ZINE-008',
            title: 'Untitled (Test Print)',
            year: '2023',
            format: 'Photocopy',
            description: 'Experimental photo studies and process documentation. Raw and unedited studio experiments.',
            specs: {
                pages: '12 pages',
                dimensions: '8.5" × 14"',
                edition: '50 copies',
                isbn: 'N/A'
            },
            status: 'sold-out',
            price: '$6.00',
            coverImage: 'images/bookcovers/zine5.jpg',
            detailPage: 'book-detail-8.html'
        },
        {
            number: 'ZINE-009',
            title: 'Studio Bulletin #1',
            year: '2023',
            format: 'Risograph',
            description: 'Inaugural issue featuring studio notes and images. The beginning of an ongoing documentation practice.',
            specs: {
                pages: '20 pages',
                dimensions: '5.5" × 8.5"',
                edition: 'Unlimited',
                isbn: 'N/A'
            },
            status: 'available',
            price: '$12.00',
            coverImage: 'images/bookcovers/zine6.jpg',
            detailPage: 'book-detail-9.html'
        }
    ];

    const catalogList = document.getElementById('catalogList');

    if (catalogList) {
        // Render catalog entries
        publicationsCatalog.forEach((pub, index) => {
            const entry = document.createElement('div');
            entry.classList.add('catalog-entry');
            entry.dataset.index = index;

            // Status badge
            let statusBadge = '';
            let statusClass = '';
            if (pub.status === 'sold-out') {
                statusBadge = '<span class="catalog-status sold-out">Sold Out</span>';
                statusClass = 'sold-out';
            } else if (pub.status === 'available') {
                statusBadge = '<span class="catalog-status available">Available</span>';
                statusClass = 'available';
            }

            entry.innerHTML = `
                <div class="catalog-row">
                    <div class="catalog-number">${pub.number}</div>
                    <div class="catalog-title">${pub.title}${statusBadge}</div>
                    <div class="catalog-year">${pub.year}</div>
                    <div class="catalog-format">${pub.format}</div>
                    <div class="catalog-expand">+</div>
                </div>
                <div class="catalog-details">
                    <div class="catalog-details-inner">
                        <div class="catalog-preview-wrapper">
                            <div class="catalog-preview" style="background-image: url('${pub.coverImage}'); background-size: cover; background-position: center;">
                            </div>
                        </div>
                        <div class="catalog-info">
                            <p class="catalog-description">${pub.description}</p>
                            <div class="catalog-specs">
                                <div class="catalog-spec-item"><strong>Pages:</strong> ${pub.specs.pages}</div>
                                <div class="catalog-spec-item"><strong>Dimensions:</strong> ${pub.specs.dimensions}</div>
                                <div class="catalog-spec-item"><strong>Edition:</strong> ${pub.specs.edition}</div>
                                ${pub.specs.isbn !== 'N/A' ? `<div class="catalog-spec-item"><strong>ISBN:</strong> ${pub.specs.isbn}</div>` : ''}
                                <div class="catalog-spec-item"><strong>Price:</strong> ${pub.price}</div>
                            </div>
                            <div class="catalog-actions">
                                <button class="catalog-btn primary" onclick="window.location.href='${pub.detailPage}'">View Details</button>
                                ${pub.status === 'available' ? '<button class="catalog-btn" onclick="window.location.href=\'shop.html\'">Purchase</button>' : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            // Toggle expand/collapse
            const catalogRow = entry.querySelector('.catalog-row');
            catalogRow.addEventListener('click', () => {
                // Close all other entries
                document.querySelectorAll('.catalog-entry').forEach(e => {
                    if (e !== entry) {
                        e.classList.remove('expanded');
                    }
                });
                // Toggle current entry
                entry.classList.toggle('expanded');
            });

            catalogList.appendChild(entry);
        });
    }

    // --- END BOOKS ARCHIVE CATALOG LOGIC ---


    // ----------------------------------------------------------------------
    // --- CONTACT FORM LOGIC (MODAL) & EXHIBITIONS LIGHTBOX ---
    // ----------------------------------------------------------------------
    
    // Contact Form Logic
    const contactForm = document.getElementById('contactForm');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalCloseBtn = document.getElementById('modalClose');

    if (contactForm && modalOverlay && modalCloseBtn) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            modalOverlay.classList.add('is-visible');
            e.target.reset(); 
        });

        modalCloseBtn.addEventListener('click', () => {
            modalOverlay.classList.remove('is-visible');
        });

        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.classList.remove('is-visible');
            }
        });
    }
    
    // Exhibitions Lightbox Logic
    const galleryItems = document.querySelectorAll('.gallery-item-horizontal');
    const lightbox = document.getElementById('exhibitionLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');

    if (galleryItems.length > 0 && lightbox && lightboxImage) {
        
        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const imgSrc = item.querySelector('img').src;
                lightboxImage.src = imgSrc;
                lightbox.classList.add('is-visible');
            });
        });

        const closeLightboxExhibition = () => {
            lightbox.classList.remove('is-visible');
        };

        lightboxClose.addEventListener('click', closeLightboxExhibition);
        
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightboxExhibition();
            }
        });
    }

// ======================================================================
// SHOPPING CART SYSTEM
// ======================================================================

function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('#cartCount');
    cartCountElements.forEach(el => el.textContent = count);
}

function addToCart(productId, productName, productPrice) {
    const size = document.getElementById('size') ? document.getElementById('size').value : 'N/A';
    const quantity = parseInt(document.getElementById('quantity') ? document.getElementById('quantity').value : 1);
    
    const cart = getCart();
    const existingItemIndex = cart.findIndex(item => item.id === productId && item.size === size);
    
    if (existingItemIndex > -1) {
        cart[existingItemIndex].quantity += quantity;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            size: size,
            quantity: quantity
        });
    }
    
    saveCart(cart);
    alert(`${productName} added to cart!`);
}

function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    loadCartPage();
}

function updateQuantity(index, newQuantity) {
    const cart = getCart();
    if (newQuantity <= 0) {
        removeFromCart(index);
        return;
    }
    cart[index].quantity = parseInt(newQuantity);
    saveCart(cart);
    loadCartPage();
}

function loadCartPage() {
    const cart = getCart();
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartContainer = document.querySelector('.cart-container');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        cartContainer.style.display = 'none';
        emptyCart.style.display = 'block';
        return;
    }
    
    cartContainer.style.display = 'grid';
    emptyCart.style.display = 'none';
    
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.classList.add('cart-item');
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>Size: ${item.size}</p>
                <p class="cart-item-price">$${item.price.toFixed(2)}</p>
            </div>
            <div class="cart-item-controls">
                <input type="number" value="${item.quantity}" min="1" max="10" 
                       onchange="updateQuantity(${index}, this.value)" class="cart-quantity-input">
                <button onclick="removeFromCart(${index})" class="remove-btn">Remove</button>
            </div>
            <div class="cart-item-total">
                $${itemTotal.toFixed(2)}
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    const shipping = 10;
    const total = subtotal + shipping;
    
    document.getElementById('cartSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('cartShipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('cartTotal').textContent = `$${total.toFixed(2)}`;
}

function loadCheckoutPage() {
    const cart = getCart();
    const checkoutItemsContainer = document.getElementById('checkoutItems');
    
    if (!checkoutItemsContainer) return;
    
    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }
    
    checkoutItemsContainer.innerHTML = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const checkoutItem = document.createElement('div');
        checkoutItem.classList.add('checkout-item');
        checkoutItem.innerHTML = `
            <div class="checkout-item-details">
                <span>${item.name} (${item.size})</span>
                <span>x${item.quantity}</span>
            </div>
            <div class="checkout-item-price">$${itemTotal.toFixed(2)}</div>
        `;
        checkoutItemsContainer.appendChild(checkoutItem);
    });
    
    const shipping = 10;
    const total = subtotal + shipping;
    
    document.getElementById('checkoutSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkoutShipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('checkoutTotal').textContent = `$${total.toFixed(2)}`;
}

const checkoutForm = document.getElementById('checkoutForm');
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const orderModal = document.getElementById('orderModal');
        orderModal.classList.add('is-visible');
        localStorage.removeItem('cart');
        updateCartCount();
    });
}

async function loadProductImages(productPath, productSlug) {
    const mainImage = document.getElementById('mainProductImage');
    const thumbnailsContainer = document.getElementById('productThumbnails');
    
    if (!mainImage || !thumbnailsContainer) return;
    
    const images = [];
    for (let i = 1; i <= 10; i++) {
        try {
            const response = await fetch(`${productPath}/${i}.jpg`, { method: 'HEAD' });
            if (response.ok) {
                images.push(`${productPath}/${i}.jpg`);
            } else {
                break;
            }
        } catch {
            break;
        }
    }
    
    if (images.length === 0) return;
    
    mainImage.src = images[0];
    
    thumbnailsContainer.innerHTML = '';
    images.forEach((imgPath, index) => {
        const thumb = document.createElement('img');
        thumb.src = imgPath;
        thumb.alt = `Product image ${index + 1}`;
        thumb.classList.add('product-thumbnail');
        if (index === 0) thumb.classList.add('active');
        
        thumb.addEventListener('click', () => {
            mainImage.src = imgPath;
            document.querySelectorAll('.product-thumbnail').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
        
        thumbnailsContainer.appendChild(thumb);
    });
}

updateCartCount();

if (window.location.pathname.includes('cart.html')) {
    loadCartPage();
}
if (window.location.pathname.includes('checkout.html')) {
    loadCheckoutPage();
}


// ======================================================================
// VIDEO CATEGORIES SYSTEM (SHORTFORM/LONGFORM)
// ======================================================================

const videoCategoriesView = document.getElementById('videoCategoriesView');
const videoListView = document.getElementById('videoListView');
const shortformBtn = document.getElementById('shortformBtn');
const longformBtn = document.getElementById('longformBtn');
const videoBackBtn = document.getElementById('videoBackBtn');
const videoListContainer = document.getElementById('videoListContainer');

const videoCategories = {
    shortform: {
        name: 'SHORTFORM',
        path: 'videos/shortform',
        count: 'auto'
    },
    longform: {
        name: 'LONGFORM',
        path: 'videos/longform',
        count: 'auto'
    }
};

async function detectVideoCount(folderPath, maxVideos = 100) {
    let count = 0;
    for (let i = 1; i <= maxVideos; i++) {
        try {
            const response = await fetch(`${folderPath}/${i}.mp4`, { method: 'HEAD' });
            if (response.ok) {
                count = i;
            } else {
                break;
            }
        } catch {
            break;
        }
    }
    return count;
}

async function loadVideoCategory(category) {
    const categoryData = videoCategories[category];
    
    let videoCount = categoryData.count;
    if (categoryData.count === 'auto') {
        videoCount = await detectVideoCount(categoryData.path);
        categoryData.count = videoCount;
    }

    if (videoCategoriesView) videoCategoriesView.style.display = 'none';
    if (videoListView) videoListView.style.display = 'block';

    if (videoListContainer) {
        videoListContainer.innerHTML = '';
        
        for (let i = 1; i <= videoCount; i++) {
            const videoPath = `${categoryData.path}/${i}.mp4`;
            
            const videoItem = document.createElement('div');
            videoItem.classList.add('video-list-item');
            
            videoItem.innerHTML = `
                <video controls width="100%">
                    <source src="${videoPath}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            `;
            
            videoListContainer.appendChild(videoItem);
        }
    }
}

if (shortformBtn) {
    shortformBtn.addEventListener('click', () => {
        console.log('SHORTFORM clicked');
        loadVideoCategory('shortform');
    });
}

if (longformBtn) {
    longformBtn.addEventListener('click', () => {
        console.log('LONGFORM clicked');
        loadVideoCategory('longform');
    });
}

if (videoBackBtn) {
    videoBackBtn.addEventListener('click', () => {
        if (videoListView) videoListView.style.display = 'none';
        if (videoCategoriesView) videoCategoriesView.style.display = 'flex';
    });
}

// Video page background
if (document.body.classList.contains('video-page-body')) {
    const videoFiles = [
        'videos/1.mp4', 
        'videos/2.mp4', 
        'videos/3.mp4', 
        'videos/4.mp4', 
        'videos/5.mp4', 
        'videos/6.mp4', 
        'videos/7.mp4', 
        'videos/8.mp4', 
    ];

    const randomIndex = Math.floor(Math.random() * videoFiles.length);
    const selectedVideoPath = videoFiles[randomIndex];

    const videoBgPlayer = document.getElementById('videoBgPlayer');

    if (videoBgPlayer) {
        let sourceElement = videoBgPlayer.querySelector('source');

        if (!sourceElement) {
            sourceElement = document.createElement('source');
            videoBgPlayer.appendChild(sourceElement);
        }

        sourceElement.src = selectedVideoPath;
        sourceElement.type = 'video/mp4';

        videoBgPlayer.load();
        videoBgPlayer.play().catch(error => console.log("Autoplay failed:", error));
    }
}

// Close DOMContentLoaded
});