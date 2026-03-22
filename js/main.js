// js/main.js
document.addEventListener('DOMContentLoaded', () => {
    const flowerBtn = document.getElementById('flower-btn');
    const landingScreen = document.getElementById('landing-screen');
    const mainScreen = document.getElementById('main-screen');
    const singleTulip = document.querySelector('.single-tulip');
    
    const bgMusic = document.getElementById('bg-music');
    const muteBtn = document.getElementById('mute-btn');
    const iconUnmute = document.getElementById('icon-unmute');
    const iconMute = document.getElementById('icon-mute');
    
    const messageContainer = document.querySelector('.message-container');
    const photosSection = document.querySelector('.photos-section');
    const particlesContainer = document.getElementById('particles-container');
    const loveCounter = document.getElementById('love-counter');

    let isPlaying = false;
    let isTransitioning = false;

    // Counter logic
    const startDate = new Date('2026-01-01T00:00:00');
    function updateCounter() {
        if (!loveCounter) return;
        const now = new Date();
        const diff = Math.max(0, now - startDate); // Prevent negative if date is in future
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);
        
        loveCounter.innerHTML = `${days} dias, ${hours} hs, ${minutes} min, ${seconds} seg`;
    }
    updateCounter();
    setInterval(updateCounter, 1000);

    // Handle initial tap on the flower
    flowerBtn.addEventListener('click', () => {
        if (isTransitioning) return;
        isTransitioning = true;

        // 1. Play audio (Cinematic slow fade) - Make sure audio is loaded
        bgMusic.load(); // Force reload/initialization to fix mobile Safari/Chrome bugs
        bgMusic.volume = 0;
        bgMusic.play().then(() => {
            isPlaying = true;
            fadeAudioIn(bgMusic, 0.5, 3000); 
            muteBtn.classList.remove('hidden');
        }).catch(err => {
            console.error("Autoplay prevents audio. Show mute button so user can click it:", err);
            muteBtn.classList.remove('hidden');
        });

        // 2. Tulip zoom out animation
        singleTulip.classList.remove('anim-sway');
        flowerBtn.classList.add('zoom-in-fade');

        // 3. Screen transition
        setTimeout(() => {
            landingScreen.style.transition = 'opacity 2s ease-in-out';
            landingScreen.style.opacity = '0';
            
            setTimeout(() => {
                landingScreen.classList.add('hidden');
            }, 2000);
            
            mainScreen.classList.remove('hidden');
            mainScreen.style.opacity = '0';
            // Trigger reflow
            void mainScreen.offsetWidth;
            mainScreen.style.transition = 'opacity 3s ease-in-out';
            mainScreen.style.opacity = '1';
            
            // 4. Fade in message and photos
            setTimeout(() => {
                messageContainer.classList.remove('hidden-message');
                photosSection.classList.remove('hidden-photos');
            }, 3000); // Delayed to let the viewer see the tulips first
            
            // Start producing light motes
            startParticles();
        }, 1500); // Wait for zoom to peak before revealing field
    });

    // Audio Controls
    muteBtn.addEventListener('click', () => {
        if (bgMusic.muted || bgMusic.volume === 0) {
            bgMusic.muted = false;
            if (bgMusic.paused) bgMusic.play();
            bgMusic.volume = 0.5;
            iconMute.classList.add('hidden');
            iconUnmute.classList.remove('hidden');
        } else {
            bgMusic.volume = 0;
            bgMusic.muted = true;
            iconMute.classList.remove('hidden');
            iconUnmute.classList.add('hidden');
        }
    });

    // Helper: Fade in audio
    function fadeAudioIn(audio, targetVolume, duration) {
        let volume = 0;
        audio.volume = volume;
        const step = (targetVolume / (duration / 50));
        
        const fadeInterval = setInterval(() => {
            if (volume < targetVolume) {
                volume += step;
                if(volume > 1) volume = 1;
                audio.volume = volume;
            } else {
                clearInterval(fadeInterval);
            }
        }, 50);
    }

    // Particle System (Glowing dust & petals)
    function startParticles() {
        const createParticle = () => {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            
            // Mix of light motes and soft petals
            const isLightMote = Math.random() > 0.4;
            
            if (isLightMote) {
                // Light mote (bokeh)
                const size = Math.random() * 8 + 3; 
                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.background = 'rgba(255, 240, 220, 0.6)';
                particle.style.borderRadius = '50%';
                particle.style.boxShadow = `0 0 ${size*2}px rgba(255, 230, 200, 0.8)`;
            } else {
                // Soft petal element
                particle.innerText = '🌸';
                particle.style.fontSize = `${Math.random() * 12 + 6}px`;
                particle.style.opacity = '0.4';
                particle.style.filter = 'blur(1px)';
            }
            
            // Randomize position, size, and duration
            particle.style.left = `${Math.random() * 100}vw`;
            
            const duration = Math.random() * 8 + 7; // 7s to 15s (slower, organic)
            particle.style.animationDuration = `${duration}s`;
            
            // Add a horizontal sway
            particle.style.transform = `translateX(${Math.random() * 50 - 25}px)`;

            particlesContainer.appendChild(particle);
            
            // Clean up
            setTimeout(() => {
                particle.remove();
            }, duration * 1000);
        };
        
        setInterval(createParticle, 600);
        
        for(let i=0; i<8; i++) {
            setTimeout(createParticle, i * 300);
        }
    }
    
    // Initial particles on landing page before interaction
    // (A bit slower and subtler golden hour motes)
    function initialParticles() {
        if(isTransitioning) return;
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 5 + 2; 
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.background = 'rgba(255, 230, 210, 0.5)';
        particle.style.borderRadius = '50%';
        particle.style.boxShadow = `0 0 ${size}px rgba(255, 230, 210, 0.4)`;
        
        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.animationDuration = `${Math.random() * 10 + 10}s`;
        
        particlesContainer.appendChild(particle);
        setTimeout(() => particle.remove(), 20000);
        
        if (!isTransitioning) {
            setTimeout(initialParticles, 1500);
        }
    }
    initialParticles();
});
