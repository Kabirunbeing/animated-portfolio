// ===================================
// Three.js Solar System Scene
// Luxury Assassin Theme
// ===================================

let scene, camera, renderer, sun, planets = [], stars;
let mouse = { x: 0, y: 0 };
let targetMouse = { x: 0, y: 0 };

// Initialize Three.js Solar System
function initThree() {
    // Scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0D0D0D, 30, 100);

    // Camera
    camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 15, 40);
    camera.lookAt(0, 0, 0);

    // Renderer
    const canvas = document.getElementById('webgl-canvas');
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lighting - Gold and Red theme
    const ambientLight = new THREE.AmbientLight(0xD4AF37, 0.3);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xD4AF37, 2, 100);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const redLight = new THREE.PointLight(0xA4161A, 0.8, 80);
    redLight.position.set(20, 10, 20);
    scene.add(redLight);

    // Create solar system
    createSolarSystem();
    createStarfield();

    // Handle resize
    window.addEventListener('resize', onWindowResize);

    // Mouse movement
    document.addEventListener('mousemove', onMouseMove);

    // Start animation loop
    animate();
}

// Create the Sun and Planets
function createSolarSystem() {
    // Sun - Golden with glow
    const sunGeometry = new THREE.SphereGeometry(3, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({
        color: 0xD4AF37,
        emissive: 0xD4AF37,
        emissiveIntensity: 1
    });
    sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Sun glow effect
    const glowGeometry = new THREE.SphereGeometry(3.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xD4AF37,
        transparent: true,
        opacity: 0.3,
        side: THREE.BackSide
    });
    const sunGlow = new THREE.Mesh(glowGeometry, glowMaterial);
    sun.add(sunGlow);

    // Planet configurations [distance, size, color, speed]
    const planetConfigs = [
        { distance: 8, size: 0.5, color: 0xFAF6E5, speed: 0.02, name: 'Mercury' },
        { distance: 12, size: 0.8, color: 0xD4AF37, speed: 0.015, name: 'Venus' },
        { distance: 16, size: 0.9, color: 0x3b82f6, speed: 0.01, name: 'Earth' },
        { distance: 20, size: 0.7, color: 0xA4161A, speed: 0.008, name: 'Mars' },
        { distance: 28, size: 1.5, color: 0xc4a57b, speed: 0.005, name: 'Jupiter' },
        { distance: 36, size: 1.3, color: 0xD4AF37, speed: 0.003, name: 'Saturn' }
    ];

    planetConfigs.forEach(config => {
        const planet = createPlanet(config);
        planets.push(planet);
        scene.add(planet.system);
    });
}

// Create individual planet
function createPlanet(config) {
    const system = new THREE.Group();

    // Orbit ring
    const orbitGeometry = new THREE.RingGeometry(config.distance - 0.1, config.distance + 0.1, 64);
    const orbitMaterial = new THREE.MeshBasicMaterial({
        color: 0xD4AF37,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.1
    });
    const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbit.rotation.x = Math.PI / 2;
    system.add(orbit);

    // Planet
    const planetGeometry = new THREE.SphereGeometry(config.size, 32, 32);
    const planetMaterial = new THREE.MeshPhongMaterial({
        color: config.color,
        emissive: config.color,
        emissiveIntensity: 0.2,
        shininess: 30
    });
    const planetMesh = new THREE.Mesh(planetGeometry, planetMaterial);

    // Position planet on orbit
    planetMesh.position.x = config.distance;

    // Planet glow
    const planetGlowGeometry = new THREE.SphereGeometry(config.size * 1.2, 32, 32);
    const planetGlowMaterial = new THREE.MeshBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: 0.2,
        side: THREE.BackSide
    });
    const planetGlow = new THREE.Mesh(planetGlowGeometry, planetGlowMaterial);
    planetMesh.add(planetGlow);

    system.add(planetMesh);

    return {
        system: system,
        planet: planetMesh,
        speed: config.speed,
        angle: Math.random() * Math.PI * 2,
        distance: config.distance
    };
}

// Create starfield background
function createStarfield() {
    const starsGeometry = new THREE.BufferGeometry();
    const starCount = 1000;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        // Random position in sphere
        const radius = 80 + Math.random() * 20;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);

        // Color variation - gold, red, white
        const colorChoice = Math.random();
        if (colorChoice < 0.3) {
            colors[i * 3] = 0.83;     // Gold
            colors[i * 3 + 1] = 0.69;
            colors[i * 3 + 2] = 0.22;
        } else if (colorChoice < 0.5) {
            colors[i * 3] = 0.64;     // Red
            colors[i * 3 + 1] = 0.09;
            colors[i * 3 + 2] = 0.10;
        } else {
            colors[i * 3] = 1;        // White
            colors[i * 3 + 1] = 1;
            colors[i * 3 + 2] = 1;
        }
    }

    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starsMaterial = new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });

    stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

// Mouse movement handler
function onMouseMove(event) {
    targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
}

// Window resize handler
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Smooth mouse following
    mouse.x += (targetMouse.x - mouse.x) * 0.05;
    mouse.y += (targetMouse.y - mouse.y) * 0.05;

    // Rotate sun
    if (sun) {
        sun.rotation.y += 0.002;
    }

    // Animate planets
    planets.forEach(planetObj => {
        planetObj.angle += planetObj.speed;
        planetObj.planet.position.x = Math.cos(planetObj.angle) * planetObj.distance;
        planetObj.planet.position.z = Math.sin(planetObj.angle) * planetObj.distance;
        planetObj.planet.rotation.y += 0.01;
    });

    // Rotate starfield slowly
    if (stars) {
        stars.rotation.y += 0.0002;
    }

    // Camera movement based on mouse
    camera.position.x += mouse.x * 0.5;
    camera.position.y += mouse.y * 0.5;

    // Update camera position based on scroll
    const scrollY = window.scrollY;
    camera.position.z = 40 - (scrollY * 0.01);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
}

// ===================================
// Skills Data & Rendering
// ===================================

const skillsData = [
    {
        icon: '⚛️',
        name: 'Frontend Development',
        description: 'Building responsive, interactive interfaces with modern frameworks',
        tags: ['React', 'Vue', 'JavaScript', 'HTML/CSS']
    },
    {
        icon: '⚙️',
        name: 'Backend Development',
        description: 'Architecting scalable server-side applications and APIs',
        tags: ['Node.js', 'Express', 'Python', 'REST APIs']
    },
    {
        icon: '🗄️',
        name: 'Database Design',
        description: 'Modeling efficient data structures and optimizing queries',
        tags: ['PostgreSQL', 'MongoDB', 'MySQL', 'Supabase']
    },
    {
        icon: '✨',
        name: 'Animation & 3D',
        description: 'Creating immersive experiences with modern web technologies',
        tags: ['Three.js', 'GSAP', 'WebGL', 'Canvas']
    },
    {
        icon: '🔧',
        name: 'DevOps & Tools',
        description: 'Streamlining development workflows and deployment',
        tags: ['Git', 'Docker', 'CI/CD', 'Netlify']
    },
    {
        icon: '🎨',
        name: 'UI/UX Design',
        description: 'Crafting beautiful, user-centered design systems',
        tags: ['Figma', 'Tailwind', 'Accessibility', 'Typography']
    }
];

function renderSkills() {
    const skillsGrid = document.getElementById('skills-grid');

    skillsData.forEach((skill, index) => {
        const skillCard = document.createElement('div');
        skillCard.className = 'skill-card';
        skillCard.style.opacity = '0';
        skillCard.style.transform = 'translateY(30px)';

        skillCard.innerHTML = `
            <div class="skill-icon">${skill.icon}</div>
            <h3 class="skill-name">${skill.name}</h3>
            <p class="skill-description">${skill.description}</p>
            <div class="skill-tags">
                ${skill.tags.map(tag => `<span class="skill-tag">${tag}</span>`).join('')}
            </div>
        `;

        skillsGrid.appendChild(skillCard);
    });
}

// ===================================
// Projects Data & Rendering
// ===================================

const projectsData = [
    {
        icon: '🎭',
        title: 'Role Play Forge',
        description: 'Immersive AI-powered roleplay platform with character creation, dynamic conversations, and personalized storytelling experiences.',
        tech: ['React', 'Supabase', 'AI API', 'Tailwind CSS'],
        link: 'https://role-play-forge.netlify.app/'
    },
    {
        icon: '💬',
        title: 'WhatsBot Pro',
        description: 'WhatsApp automation platform with intelligent bot responses, message scheduling, and business communication tools.',
        tech: ['React', 'Node.js', 'WhatsApp API', 'Poppins'],
        link: 'https://startup-kabeer.netlify.app/'
    },
    {
        icon: '🛒',
        title: 'DigiShop',
        description: 'Modern e-commerce platform with seamless shopping experience, secure checkout, and inventory management system.',
        tech: ['React', 'Node.js', 'MongoDB', 'Stripe'],
        link: 'https://digishopp.xyz/'
    },
    {
        icon: '🎨',
        title: '3D Portfolio Experience',
        description: 'Immersive portfolio website with Three.js solar system, smooth GSAP transitions, and luxury design aesthetics.',
        tech: ['Three.js', 'GSAP', 'WebGL', 'Vanilla JS'],
        link: '#'
    },
    {
        icon: '📊',
        title: 'Data Visualization Tool',
        description: 'Interactive data visualization platform with real-time updates, custom charts, and analytics dashboard.',
        tech: ['D3.js', 'React', 'Python', 'FastAPI'],
        link: '#'
    },
    {
        icon: '🤖',
        title: 'AI Chat Application',
        description: 'Real-time chat application with AI-powered responses, natural language processing, and intelligent conversations.',
        tech: ['React', 'OpenAI API', 'WebSocket', 'Redis'],
        link: '#'
    }
];

function renderProjects() {
    const projectsGrid = document.getElementById('projects-grid');

    projectsData.forEach((project, index) => {
        const projectCard = document.createElement('div');
        projectCard.className = 'project-card';
        projectCard.style.opacity = '0';
        projectCard.style.transform = 'translateY(30px)';

        projectCard.innerHTML = `
            <div class="project-image">${project.icon}</div>
            <div class="project-content">
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.description}</p>
                <div class="project-tech">
                    ${project.tech.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                </div>
                <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="project-link">
                    View Project →
                </a>
            </div>
        `;

        projectsGrid.appendChild(projectCard);
    });
}

// ===================================
// Backend Visualization
// ===================================

function createBackendVisualization() {
    const container = document.getElementById('backend-visual');
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    // Node positions with gold/red colors
    const nodes = [
        { x: 0.2, y: 0.3, label: 'API', radius: 30, color: '#D4AF37' },
        { x: 0.5, y: 0.2, label: 'Server', radius: 35, color: '#A4161A' },
        { x: 0.8, y: 0.3, label: 'DB', radius: 30, color: '#D4AF37' },
        { x: 0.35, y: 0.6, label: 'Auth', radius: 25, color: '#A4161A' },
        { x: 0.65, y: 0.7, label: 'Cache', radius: 25, color: '#D4AF37' }
    ];

    // Connections
    const connections = [
        [0, 1], [1, 2], [1, 3], [1, 4], [0, 3], [2, 4]
    ];

    function animateBackend() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const time = Date.now() * 0.001;

        // Draw connections with gradient
        connections.forEach(([i, j], index) => {
            const node1 = nodes[i];
            const node2 = nodes[j];

            const x1 = node1.x * canvas.width;
            const y1 = node1.y * canvas.height;
            const x2 = node2.x * canvas.width;
            const y2 = node2.y * canvas.height;

            // Create gradient for connection
            const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
            gradient.addColorStop(0, 'rgba(212, 175, 55, 0.3)');
            gradient.addColorStop(1, 'rgba(164, 22, 26, 0.3)');

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            // Animated pulse
            const pulsePos = ((time + index * 0.3) % 2) / 2;
            const pulseX = x1 + (x2 - x1) * pulsePos;
            const pulseY = y1 + (y2 - y1) * pulsePos;

            const pulseGradient = ctx.createRadialGradient(pulseX, pulseY, 0, pulseX, pulseY, 8);
            pulseGradient.addColorStop(0, 'rgba(212, 175, 55, 1)');
            pulseGradient.addColorStop(0.5, 'rgba(164, 22, 26, 0.8)');
            pulseGradient.addColorStop(1, 'rgba(212, 175, 55, 0)');

            ctx.fillStyle = pulseGradient;
            ctx.beginPath();
            ctx.arc(pulseX, pulseY, 8, 0, Math.PI * 2);
            ctx.fill();
        });

        // Draw nodes
        nodes.forEach((node, i) => {
            const x = node.x * canvas.width;
            const y = node.y * canvas.height;
            const pulse = Math.sin(time * 2 + i) * 0.15 + 1;

            // Outer glow
            const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, node.radius * pulse * 1.8);
            glowGradient.addColorStop(0, node.color + '60');
            glowGradient.addColorStop(0.5, node.color + '30');
            glowGradient.addColorStop(1, node.color + '00');

            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(x, y, node.radius * pulse * 1.8, 0, Math.PI * 2);
            ctx.fill();

            // Node circle with gradient
            const nodeGradient = ctx.createRadialGradient(x - 5, y - 5, 0, x, y, node.radius);
            nodeGradient.addColorStop(0, '#252525');
            nodeGradient.addColorStop(1, '#1a1a1a');

            ctx.fillStyle = nodeGradient;
            ctx.strokeStyle = node.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, node.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Label
            ctx.fillStyle = '#FAF6E5';
            ctx.font = '600 12px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.label, x, y);
        });

        requestAnimationFrame(animateBackend);
    }

    animateBackend();
}

// ===================================
// Frontend Visualization
// ===================================

function createFrontendVisualization() {
    const container = document.getElementById('frontend-visual');
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    // Component boxes
    const components = [
        { x: 0.15, y: 0.2, width: 0.25, height: 0.15, label: 'Header', color: '#D4AF37' },
        { x: 0.15, y: 0.4, width: 0.15, height: 0.35, label: 'Sidebar', color: '#A4161A' },
        { x: 0.35, y: 0.4, width: 0.5, height: 0.35, label: 'Content', color: '#D4AF37' },
        { x: 0.15, y: 0.8, width: 0.7, height: 0.1, label: 'Footer', color: '#A4161A' }
    ];

    function animateFrontend() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const time = Date.now() * 0.001;

        components.forEach((comp, i) => {
            const x = comp.x * canvas.width;
            const y = comp.y * canvas.height;
            const w = comp.width * canvas.width;
            const h = comp.height * canvas.height;

            const pulse = Math.sin(time * 1.5 + i * 0.5) * 0.08 + 1;

            // Glow effect
            ctx.shadowColor = comp.color + '60';
            ctx.shadowBlur = 20 * pulse;

            // Component box with gradient
            const boxGradient = ctx.createLinearGradient(x, y, x + w, y + h);
            boxGradient.addColorStop(0, 'rgba(26, 26, 26, 0.9)');
            boxGradient.addColorStop(1, 'rgba(31, 31, 31, 0.9)');

            ctx.fillStyle = boxGradient;
            ctx.strokeStyle = comp.color;
            ctx.lineWidth = 2;

            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 8);
            ctx.fill();
            ctx.stroke();

            // Reset shadow
            ctx.shadowBlur = 0;

            // Label
            ctx.fillStyle = '#c4c0b0';
            ctx.font = '600 11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(comp.label, x + w / 2, y + h / 2);
        });

        requestAnimationFrame(animateFrontend);
    }

    animateFrontend();
}

// ===================================
// GSAP Scroll Animations
// ===================================

function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Animate skill cards with stagger
    gsap.utils.toArray('.skill-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // Animate project cards
    gsap.utils.toArray('.project-card').forEach((card, i) => {
        gsap.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // Animate stat cards
    gsap.utils.toArray('.stat-card').forEach((card, i) => {
        gsap.from(card, {
            opacity: 0,
            x: 50,
            duration: 0.7,
            delay: i * 0.15,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // Animate feature items
    gsap.utils.toArray('.feature-item').forEach((item, i) => {
        gsap.from(item, {
            opacity: 0,
            x: -30,
            duration: 0.6,
            delay: i * 0.1,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: item,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            }
        });
    });

    // Animate contact card with bounce
    gsap.from('#contact-card', {
        opacity: 0,
        scale: 0.9,
        duration: 1,
        ease: 'back.out(1.4)',
        scrollTrigger: {
            trigger: '#contact-card',
            start: 'top 80%',
            toggleActions: 'play none none reverse'
        }
    });
}

// ===================================
// Smooth Scrolling
// ===================================

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===================================
// Initialize Everything
// ===================================

window.addEventListener('DOMContentLoaded', () => {
    // Initialize Three.js Solar System
    initThree();

    // Render content
    renderSkills();
    renderProjects();

    // Create visualizations
    setTimeout(() => {
        createBackendVisualization();
        createFrontendVisualization();
    }, 100);

    // Initialize animations
    initScrollAnimations();
    initSmoothScroll();
});

// Handle visibility change
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause animations if needed
    } else {
        // Resume animations
    }
});
