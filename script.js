document.addEventListener('DOMContentLoaded', () => {

    // --- NEW: Burger Menu Toggle Logic ---
    const burgerMenu = document.querySelector('.burger-menu');
    const navLinks = document.querySelector('.nav-links');
    const navLinkItems = document.querySelectorAll('.nav-links li a');

    burgerMenu.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    // Close menu when a link is clicked (for single-page navigation)
    navLinkItems.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });
    });

    // --- Hide/Show Header on Scroll Logic ---
    const header = document.querySelector('header');
    let lastScrollY = window.scrollY;
    window.addEventListener('scroll', () => {
        if (window.innerWidth < 768) {
            header.classList.remove('header-hidden');
            return;
        }
        const currentScrollY = window.scrollY;
        if (currentScrollY > lastScrollY && currentScrollY > header.offsetHeight) {
            header.classList.add('header-hidden');
        } else {
            header.classList.remove('header-hidden');
        }
        lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
    });

    // --- Testimonial Slider Logic ---
    let testimonialIndex = 0;
    const testimonials = document.querySelectorAll('.testimonial-slide');
    function showTestimonial() { if (testimonials.length === 0) return; testimonials.forEach((s, i) => s.classList.toggle('active', i === testimonialIndex)); }
    window.moveTestimonial = function(n) { testimonialIndex = (testimonialIndex + n + testimonials.length) % testimonials.length; showTestimonial(); };
    setInterval(() => moveTestimonial(1), 5000);
    showTestimonial();

    // --- Portfolio Gallery Logic ---
    const imagePaths = {
        kitchen: Array.from({length: 10}, (_, i) => `gallery/Kitchen/${i + 1}.jpg`),
        living: Array.from({length: 11}, (_, i) => `gallery/Living space/${i + 1}.jpg`),
        bedroom: Array.from({length: 25}, (_, i) => `gallery/Bedroom/${i + 1}.jpg`),
        beyond: Array.from({length: 15}, (_, i) => `gallery/Beyond rooms/${i + 1}.jpg`),
        commercial: Array.from({length: 2}, (_, i) => `gallery/Commercial/${i + 1}.jpg`)
    };
    const sliderState = {
        kitchen: { currentIndex: 0, intervalId: null, lightgallery: null },
        living: { currentIndex: 0, intervalId: null, lightgallery: null },
        bedroom: { currentIndex: 0, intervalId: null, lightgallery: null },
        beyond: { currentIndex: 0, intervalId: null, lightgallery: null },
        commercial: { currentIndex: 0, intervalId: null, lightgallery: null }
    };

    function updateImage(category, index) {
        const slideshow = document.getElementById(`slideshow-${category}`);
        const mainImage = slideshow.querySelector('.main-image-container img');
        mainImage.src = imagePaths[category][index];
        sliderState[category].currentIndex = index;
    }
    function moveImage(category, direction) {
        const totalImages = imagePaths[category].length;
        const newIndex = (sliderState[category].currentIndex + direction + totalImages) % totalImages;
        updateImage(category, newIndex);
    }
    window.manualMove = function(category, direction) {
        stopAutoPlay(category);
        moveImage(category, direction);
    };
    function startAutoPlay(category) {
        stopAutoPlay(category); 
        sliderState[category].intervalId = setInterval(() => { moveImage(category, 1); }, 3000); 
    }
    function stopAutoPlay(category) {
        if (sliderState[category].intervalId) {
            clearInterval(sliderState[category].intervalId);
            sliderState[category].intervalId = null;
        }
    }
    window.switchCategory = function(newCategory) {
        Object.keys(sliderState).forEach(stopAutoPlay);
        document.querySelectorAll('.portfolio-category-slider').forEach(slider => {
            slider.classList.toggle('active', slider.id === `slideshow-${newCategory}`);
        });
        document.querySelectorAll('.filter-btn').forEach(button => {
            const buttonCategory = button.getAttribute('onclick').match(/'([^']+)'/)[1];
            button.classList.toggle('active', buttonCategory === newCategory);
        });
        sliderState[newCategory].currentIndex = 0;
        updateImage(newCategory, 0);
        startAutoPlay(newCategory);
    };
    
    Object.keys(imagePaths).forEach(category => {
        const slideshow = document.getElementById(`slideshow-${category}`);
        const galleryItems = slideshow.querySelector('.gallery-items');
        galleryItems.innerHTML = imagePaths[category].map(path => `<a href="${path}"></a>`).join('');
        
        sliderState[category].lightgallery = lightGallery(galleryItems, {
            download: false,
            selector: 'a',
            swipeToClose: true
        });
    });

    window.openGallery = function(category) {
        stopAutoPlay(category);
        const state = sliderState[category];
        state.lightgallery.openGallery(state.currentIndex);
    };

    // --- Initialize Swipe Gestures for Portfolio Slideshow ---
    function initSwipeGestures() {
        document.querySelectorAll('.portfolio-category-slider').forEach(slider => {
            const category = slider.id.replace('slideshow-', '');
            const imageContainer = slider.querySelector('.main-image-container');
            let touchStartX = 0, touchEndX = 0, touchStartY = 0, touchEndY = 0;
            imageContainer.addEventListener('touchstart', (event) => {
                touchStartX = event.changedTouches[0].screenX;
                touchStartY = event.changedTouches[0].screenY;
            }, { passive: true });
            imageContainer.addEventListener('touchend', (event) => {
                touchEndX = event.changedTouches[0].screenX;
                touchEndY = event.changedTouches[0].screenY;
                handleSwipeGesture();
            });
            function handleSwipeGesture() {
                const swipeDistX = touchEndX - touchStartX;
                const swipeDistY = touchEndY - touchStartY;
                if (Math.abs(swipeDistX) > Math.abs(swipeDistY) && Math.abs(swipeDistX) > 50) {
                    if (swipeDistX < 0) { // Swiped Left
                        window.manualMove(category, 1);
                    } else { // Swiped Right
                        window.manualMove(category, -1);
                    }
                }
            }
        });
    }

    // Initial setup
    switchCategory('kitchen');
    initSwipeGestures();
});