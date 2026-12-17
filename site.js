// ----- SMOOTH SCROLL FOR NAV LINKS -----
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            const offsetTop = targetElement.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ----- SCROLL-TRIGGERED FADE-IN (Pure Glass, No 3D) -----
const cards = document.querySelectorAll('.glass-card');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('card-visible');
        }
    });
}, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
});

cards.forEach(card => {
    observer.observe(card);
});

// Force reveal any cards already in view on page load
setTimeout(() => {
    cards.forEach(card => {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
            card.classList.add('card-visible');
        }
    });
}, 100);

// ----- MOUSE-DRIVEN BACKGROUND PARALLAX (Only moves the background, NOT the cards) -----
const bgLayer = document.querySelector('.bg-layer');
const orb1 = document.querySelector('.orb-1');
const orb2 = document.querySelector('.orb-2');
const orb3 = document.querySelector('.orb-3');

if (bgLayer && orb1 && orb2 && orb3) {
    document.addEventListener('mousemove', (e) => {
        // Normalize mouse position (-0.5 to 0.5)
        const x = (e.clientX / window.innerWidth) - 0.5;
        const y = (e.clientY / window.innerHeight) - 0.5;

        // 1. Shift the main gradient focal point (up to 12% in any direction)
        bgLayer.style.backgroundPosition = `${50 + x * 12}% ${50 + y * 12}%`;

        // 2. Shift the floating orbs using margin (does NOT conflict with CSS animations)
        orb1.style.marginLeft = `${x * 70}px`;
        orb1.style.marginTop = `${y * 70}px`;

        orb2.style.marginLeft = `${-x * 50}px`;
        orb2.style.marginTop = `${-y * 50}px`;

        orb3.style.marginLeft = `${x * 30}px`;
        orb3.style.marginTop = `${y * 30}px`;
    });
}