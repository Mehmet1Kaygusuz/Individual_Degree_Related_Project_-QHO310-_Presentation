const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;
let currentSlide = 0;

// Create nav dots
const navDotsContainer = document.getElementById('navDots');
slides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.className = 'nav-dot' + (index === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(index));
    navDotsContainer.appendChild(dot);
});

function goToSlide(index) {
    if (index < 0 || index >= totalSlides) return;
    currentSlide = index;
    slides[index].scrollIntoView({ behavior: 'smooth' });
    updateNav();
}

function updateNav() {
    document.querySelectorAll('.nav-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === currentSlide);
    });
    document.getElementById('slideCounter').textContent = (currentSlide + 1) + ' / ' + totalSlides;

    // Progress bar
    const progress = ((currentSlide + 1) / totalSlides) * 100;
    document.getElementById('progressBar').style.width = progress + '%';
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        goToSlide(currentSlide - 1);
    } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
    } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(totalSlides - 1);
    }
});

// Scroll observer for current slide
const observerOptions = { root: null, rootMargin: '0px', threshold: 0.5 };
const slideObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const index = Array.from(slides).indexOf(entry.target);
            currentSlide = index;
            updateNav();
        }
    });
}, observerOptions);
slides.forEach(slide => slideObserver.observe(slide));

// ========== ANIMATIONS ==========
const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

// ========== NUMBER ANIMATION ==========
function animateNumbers() {
    document.querySelectorAll('.stat-number[data-target]').forEach(el => {
        const target = parseInt(el.getAttribute('data-target'));
        const duration = 2000;
        const start = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(easeOut * target);

            if (target >= 1000) {
                el.textContent = current.toLocaleString();
            } else {
                el.textContent = current;
            }

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    });
}

// Trigger number animation when slide 1 or 12 is visible
const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateNumbers();
            statObserver.disconnect();
        }
    });
}, { threshold: 0.3 });

const firstSlide = document.getElementById('slide-1');
if (firstSlide) statObserver.observe(firstSlide);

// ========== GANTT BAR ANIMATION ==========
const ganttObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            document.querySelectorAll('.gantt-bar').forEach((bar, index) => {
                setTimeout(() => {
                    bar.style.width = bar.style.width;
                }, index * 150);
            });
            ganttObserver.disconnect();
        }
    });
}, { threshold: 0.3 });

const ganttSlide = document.getElementById('slide-10');
if (ganttSlide) ganttObserver.observe(ganttSlide);

// ========== TOUCH SWIPE ==========
let touchStartY = 0;
document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, { passive: true });

document.addEventListener('touchend', (e) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY - touchEndY;
    if (Math.abs(diff) > 50) {
        if (diff > 0) {
            goToSlide(currentSlide + 1);
        } else {
            goToSlide(currentSlide - 1);
        }
    }
}, { passive: true });

// ========== WHEEL NAVIGATION ==========
let wheelTimeout;
document.addEventListener('wheel', (e) => {
    clearTimeout(wheelTimeout);
    wheelTimeout = setTimeout(() => {
        if (e.deltaY > 30) {
            goToSlide(currentSlide + 1);
        } else if (e.deltaY < -30) {
            goToSlide(currentSlide - 1);
        }
    }, 50);
}, { passive: true });
