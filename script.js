// ===========================
// HAMBURGER MENU TOGGLE
// ===========================
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        console.log('Menu toggled. Active:', navMenu.classList.contains('active'));
    });

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', (e) => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            console.log('Menu closed from link click');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.navbar')) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

// ===========================
// SMOOTH SCROLL NAVIGATION
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });
});

// ===========================
// ACTIVE LINK HIGHLIGHTING
// ===========================
window.addEventListener('scroll', () => {
    const scrollPosition = window.scrollY + 150;
    
    document.querySelectorAll('section[id]').forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            const activeLink = document.querySelector(`.nav-link[href="#${section.id}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }
        }
    });
});

// ===========================
// FORM VALIDATION & SUBMISSION
// ===========================
const contactForms = document.querySelectorAll('#contactForm');

contactForms.forEach(contactForm => {
    contactForm.addEventListener('submit', function(e) {
        const firstName = this.querySelector('#firstName')?.value.trim() || '';
        const lastName = this.querySelector('#lastName')?.value.trim() || '';
        const email = this.querySelector('#email')?.value.trim() || '';
        const phone = this.querySelector('#phone')?.value.trim() || '';
        const message = this.querySelector('#message')?.value.trim() || '';
        
        // Validation
        if (!firstName || !lastName || !email || !phone || !message) {
            e.preventDefault();
            alert('Por favor completa todos los campos requeridos (*)');
            return false;
        }
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            e.preventDefault();
            alert('Por favor ingresa un email válido');
            return false;
        }
        
        // Allow form submission to Formspree
        return true;
    });
});

// ===========================
// NAVBAR SCROLL EFFECT
// ===========================
const navbar = document.querySelector('.navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.08)';
        }
    });
}

// ===========================
// HERO CAROUSEL - AUTO SLIDING
// ===========================
const initHeroCarousel = async () => {
    const carousel = document.querySelector('.hero-carousel');
    const dotsContainer = document.querySelector('.hero-dots');
    const prevBtn = document.querySelector('.hero-arrow-prev');
    const nextBtn = document.querySelector('.hero-arrow-next');
    const heroSection = document.querySelector('.hero');

    if (!carousel) return;

    let imagePaths = [];
    try {
        const response = await fetch('carousel-images.php', { cache: 'no-store' });
        if (response.ok) {
            const payload = await response.json();
            if (Array.isArray(payload.images)) {
                imagePaths = payload.images;
            }
        }
    } catch (error) {
        console.error('Error loading carousel images:', error);
    }

    if (imagePaths.length === 0) {
        console.warn('No local images found for carousel.');
        return;
    }

    carousel.innerHTML = '';
    imagePaths.forEach((path, index) => {
        const slide = document.createElement('div');
        slide.className = index === 0 ? 'hero-slide active' : 'hero-slide';
        slide.style.backgroundImage = `url('${path}')`;
        carousel.appendChild(slide);
    });

    let slides = Array.from(document.querySelectorAll('.hero-slide'));
    let currentSlide = 0;
    let autoPlayTimer = null;
    const autoPlayDelay = 3000;

    if (dotsContainer) {
        dotsContainer.innerHTML = '';
    }

    const showSlide = (index) => {
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });

        document.querySelectorAll('.hero-dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    };

    const nextSlide = () => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    };

    const prevSlide = () => {
        currentSlide = (currentSlide - 1 + slides.length) % slides.length;
        showSlide(currentSlide);
    };

    const restartAutoPlay = () => {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
        }
        autoPlayTimer = setInterval(nextSlide, autoPlayDelay);
    };

    if (dotsContainer) {
        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = index === 0 ? 'hero-dot active' : 'hero-dot';
            dot.setAttribute('aria-label', `Go to image ${index + 1}`);
            dot.addEventListener('click', () => {
                currentSlide = index;
                showSlide(currentSlide);
                restartAutoPlay();
            });
            dotsContainer.appendChild(dot);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            nextSlide();
            restartAutoPlay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            prevSlide();
            restartAutoPlay();
        });
    }

    if (heroSection) {
        heroSection.addEventListener('mouseenter', () => {
            if (autoPlayTimer) {
                clearInterval(autoPlayTimer);
            }
        });
        heroSection.addEventListener('mouseleave', restartAutoPlay);
    }

    showSlide(currentSlide);
    restartAutoPlay();
};

// Initialize carousel when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroCarousel);
} else {
    initHeroCarousel();
}

// ===========================
// TOURS DROPDOWN FUNCTIONALITY
// ===========================
const toursDropdown = document.getElementById('tours-dropdown');

if (toursDropdown) {
    toursDropdown.addEventListener('change', (e) => {
        const selectedValue = e.target.value;
        
        if (selectedValue) {
            // Remove # from the value if it exists
            const tripId = selectedValue.replace('#', '');
            const tripElement = document.getElementById(tripId);
            
            if (tripElement) {
                // Scroll to the trip element smoothly
                tripElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                
                // Optional: Add a highlight effect
                tripElement.style.backgroundColor = '#fffbf0';
                setTimeout(() => {
                    tripElement.style.backgroundColor = '';
                }, 2000);
            }
        }
    });
}

// ===========================
// NAVBAR DROPDOWN POSITIONING
// ===========================
function positionDropdown() {
    const navDropdown = document.querySelector('.nav-dropdown');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    
    if (navDropdown && dropdownMenu) {
        const rect = navDropdown.getBoundingClientRect();
        dropdownMenu.style.left = rect.left + 'px';
    }
}

// Position dropdown on page load
window.addEventListener('load', positionDropdown);

// Reposition on window resize
window.addEventListener('resize', positionDropdown);

// Reposition when hovering over dropdown
document.querySelector('.nav-dropdown')?.addEventListener('mouseenter', positionDropdown);
