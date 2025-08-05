// --- Animated Starfield Effect ---
const canvas = document.getElementById('starfield-canvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let starsArray;

class Star {
    constructor(x, y, size, speed, opacity) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speed = speed;
        this.opacity = opacity;
        this.opacityDirection = 1;
    }

    draw() {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }

    update() {
        this.y += this.speed;
        if (this.opacityDirection === 1) {
            this.opacity += 0.005;
            if (this.opacity >= 1) this.opacityDirection = -1;
        } else {
            this.opacity -= 0.005;
            if (this.opacity <= 0.1) this.opacityDirection = 1;
        }
        if (this.y > canvas.height) {
            this.y = 0 - this.size;
            this.x = Math.random() * canvas.width;
        }
    }
}

function initStars() {
    starsArray = [];
    const numberOfStars = 200;
    for (let i = 0; i < numberOfStars; i++) {
        const size = Math.random() * 1.5;
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const speed = Math.random() * 0.2 + 0.1;
        const opacity = Math.random();
        starsArray.push(new Star(x, y, size, speed, opacity));
    }
}

function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    starsArray.forEach(star => {
        star.update();
        star.draw();
    });
    requestAnimationFrame(animateStars);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initStars();
});

initStars();
animateStars();

// --- Dynamic Card Loading & Content Protection ---
document.addEventListener('DOMContentLoaded', () => {
    // --- ADDED: Age Verification Logic ---
    const overlay = document.getElementById('age-verification-overlay');
    const confirmButton = document.getElementById('age-confirm-button');

    if (overlay && confirmButton) {
        confirmButton.addEventListener('click', () => {
            overlay.classList.add('overlay-hidden');
            // To prevent the overlay from interfering after it's hidden
            overlay.addEventListener('transitionend', () => {
                overlay.style.display = 'none';
            }, { once: true });
        });
    }
    // --- End Age Verification Logic ---

    // --- Disable Content Copying ---
    // Disable right-click context menu
    document.addEventListener('contextmenu', (e) => e.preventDefault());

    // Disable specific key combinations
    document.addEventListener('keydown', (e) => {
        // Disable Ctrl+C (Copy), Ctrl+A (Select All), Ctrl+U (View Source)
        if (e.ctrlKey && ['c', 'a', 'u'].includes(e.key.toLowerCase())) {
            e.preventDefault();
        }
        // Disable F12 (Developer Tools)
        if (e.key === 'F12') {
            e.preventDefault();
        }
    });
    // --- End Disable Content Copying ---
    
    loadContent();
});

async function loadContent() {
    try {
        const response = await fetch('kaszik.cfg');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const configData = await response.json();
        
        if (configData.pageSubtitle) {
            document.querySelector('.subtitle').textContent = configData.pageSubtitle;
        }

        // Set Profile Picture Size from CFG
        if (configData.profilePicture && configData.profilePicture.size) {
            const profilePicElement = document.querySelector('.pfp');
            if (profilePicElement) {
                profilePicElement.style.width = configData.profilePicture.size;
                profilePicElement.style.height = configData.profilePicture.size;
            }
        }

        const casinos = configData.casinos || [];
        const container = document.querySelector('.card-container');
        container.innerHTML = ''; 

        casinos.forEach(casino => {
            const card = document.createElement('div');
            card.className = 'card';
            
            if (casino.color) {
                card.style.setProperty('--card-accent-color', casino.color);
            }

            if (casino.backgroundImage) {
                card.style.setProperty('--card-background-image', `url('${casino.backgroundImage}')`);
            }

            const headerContent = casino.image 
                ? `<img src="${casino.image}" class="casino-logo" alt="Casino Logo">`
                : '';

            card.innerHTML = `
                <div class="card-header">
                    ${headerContent}
                </div>
                <div class="card-body">
                    <p>${casino.description}</p>
                    <a href="${casino.url}" target="_blank" rel="noopener noreferrer" class="card-cta">Visit Site</a>
                </div>
            `;
            
            container.appendChild(card);
        });

        applyCardEffects();

    } catch (error) {
        console.error("Could not load page data:", error);
        const container = document.querySelector('.card-container');
        container.innerHTML = "<p style='color: var(--accent-gold);'>Failed to load content.</p>";
    }
}


// --- Interactive Card 3D Tilt Effect ---
function applyCardEffects() {
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;
            card.style.transform = `translateZ(20px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateZ(0) rotateX(0) rotateY(0)';
        });
    });
}