// Ensure scripts are initialized perfectly
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. FALLBACK IMAGE RESOLVER ---
    function resolveImagePaths() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            const src = img.getAttribute('src');
            if (src) {
                // Setup automatic fallback in case they are nested or not in the files dir
                img.addEventListener('error', function errorHandler() {
                    if (src.startsWith('./Saif DK - Ultimate Motorsport Presentation 2026_files/')) {
                        const filename = src.replace('./Saif DK - Ultimate Motorsport Presentation 2026_files/', '');
                        this.src = './' + filename;
                    } else {
                        const filename = src.replace('./', '');
                        this.src = './Saif DK - Ultimate Motorsport Presentation 2026_files/' + filename;
                    }
                    this.removeEventListener('error', errorHandler);
                });
            }
        });
    }
    resolveImagePaths();

    // --- 2. CINEMATIC PRELOADER ---
    const preloader = document.getElementById('preloader');
    const loaderCircle = document.getElementById('loader-circle');
    const loaderNum = document.getElementById('loader-num');
    
    let loadPercent = 0;
    const dashArray = 440; // 2 * Math.PI * 70

    function updateLoader() {
        loadPercent += Math.floor(Math.random() * 8) + 2;
        if (loadPercent >= 100) {
            loadPercent = 100;
            loaderCircle.style.strokeDashoffset = 0;
            loaderNum.textContent = "100%";
            
            // Exit preloader animation
            setTimeout(() => {
                preloader.classList.add('loaded');
                // Trigger hero texts immediately after preloader finishes
                initHeroReveal();
            }, 500);
        } else {
            const offset = dashArray - (loadPercent / 100) * dashArray;
            loaderCircle.style.strokeDashoffset = offset;
            loaderNum.textContent = String(loadPercent).padStart(2, '0') + "%";
            setTimeout(updateLoader, 80 + Math.random() * 80);
        }
    }
    // Trigger preloader counting
    updateLoader();

    // --- 3. LENIS SMOOTH SCROLL ---
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // premium cubic out
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.0,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // --- 4. WEBGL THREE.JS VORTEX TRACK ---
    const canvas = document.getElementById('webgl-canvas');
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 8;
    camera.position.y = 3;
    camera.rotation.x = -0.2;

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Grid Mesh
    const gridWidth = 40;
    const gridHeight = 40;
    const gridSegments = 45;
    const gridGeometry = new THREE.PlaneGeometry(gridWidth, gridHeight, gridSegments, gridSegments);
    
    // Wireframe Shader / Mesh
    const gridMaterial = new THREE.MeshBasicMaterial({
        color: 0xff1e27,
        wireframe: true,
        transparent: true,
        opacity: 0.08
    });
    
    const gridMesh = new THREE.Mesh(gridGeometry, gridMaterial);
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.y = -2;
    scene.add(gridMesh);

    // Floating Space Particles
    const particleCount = window.innerWidth < 768 ? 400 : 1200; // optimized for mobile
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    
    for(let i=0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 30; // X
        positions[i+1] = (Math.random() - 0.5) * 20; // Y
        positions[i+2] = (Math.random() - 0.5) * 30; // Z
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    // Create circular glowing particle texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 16;
    pCanvas.height = 16;
    const pCtx = pCanvas.getContext('2d');
    const grad = pCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 30, 39, 1)');
    grad.addColorStop(1, 'rgba(255, 30, 39, 0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 16, 16);
    const pTexture = new THREE.CanvasTexture(pCanvas);

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xff1e27,
        size: 0.08,
        transparent: true,
        opacity: 0.45,
        map: pTexture,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Light sources inside WebGL
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(0, 10, 10);
    scene.add(light);

    // Animation variables
    let clock = new THREE.Clock();
    let mouseX = 0, mouseY = 0;
    
    window.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) - 0.5;
        mouseY = (e.clientY / window.innerHeight) - 0.5;
    });

    function animateWebGL() {
        requestAnimationFrame(animateWebGL);
        
        const time = clock.getElapsedTime();
        
        // Waving Grid displacement
        const positionAttribute = gridGeometry.attributes.position;
        const vertex = new THREE.Vector3();
        
        for (let i = 0; i < positionAttribute.count; i++) {
            vertex.fromBufferAttribute(positionAttribute, i);
            
            // Wave formula for race track surface
            const zWave = Math.sin(vertex.x * 0.15 + time * 1.2) * Math.cos(vertex.y * 0.15 + time * 0.9) * 0.7;
            positionAttribute.setY(i, zWave); // Plane is rotated, so displacing Y affects height
        }
        gridGeometry.computeVertexNormals();
        positionAttribute.needsUpdate = true;
        
        // Gently rotate grid
        gridMesh.rotation.z = time * 0.02;
        
        // Slowly float particles
        particles.rotation.y = time * 0.03;
        particles.rotation.x = time * 0.01;
        
        // Mouse inertia movement for camera parallax
        camera.position.x += (mouseX * 4 - camera.position.x) * 0.05;
        camera.position.y += (-mouseY * 2 + 3 - camera.position.y) * 0.05;
        camera.lookAt(new THREE.Vector3(0, 0, 0));

        renderer.render(scene, camera);
    }
    
    // Performance check: Bypassing full WebGL displacement calculations on low-end mobile systems
    if (window.innerWidth >= 768) {
        animateWebGL();
    } else {
        // Simplified render loop for mobile
        function mobileRender() {
            requestAnimationFrame(mobileRender);
            particles.rotation.y += 0.002;
            renderer.render(scene, camera);
        }
        mobileRender();
    }

    // Window Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });


    // --- 5. CUSTOM CURSOR MOTION ---
    const cursorDot = document.getElementById('cursor-dot');
    const cursorRing = document.getElementById('cursor-ring');
    
    let mouseX_C = 0, mouseY_C = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX_C = e.clientX;
        mouseY_C = e.clientY;
    });

    function updateCursor() {
        // Lerp formula for smooth trailing
        ringX += (mouseX_C - ringX) * 0.12;
        ringY += (mouseY_C - ringY) * 0.12;

        cursorDot.style.transform = `translate3d(${mouseX_C}px, ${mouseY_C}px, 0)`;
        cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

        requestAnimationFrame(updateCursor);
    }
    requestAnimationFrame(updateCursor);

    // Add hover classes
    const hoverables = document.querySelectorAll('a, button, .img-slot, .pro-card, .timeline-card, .hud-btn, .logo-box');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });


    // --- 6. NAVBAR HUD SCROLL SHRINK & OVERLAY MENU ---
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const menuOverlay = document.getElementById('menu-overlay');
    const menuLinks = document.querySelectorAll('.menu-link a');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        menuOverlay.classList.toggle('open');
    });

    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            hamburger.classList.remove('active');
            menuOverlay.classList.remove('open');
            
            const targetId = link.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                lenis.scrollTo(targetEl, { offset: -80 });
            }
        });
    });


    // --- 7. MAGNETIC BUTTONS EFFECT ---
    function applyMagneticEffect() {
        const magneticElements = document.querySelectorAll('.magnetic');
        magneticElements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                // Pull element towards cursor (40% distance)
                gsap.to(el, {
                    x: x * 0.4,
                    y: y * 0.4,
                    duration: 0.3,
                    ease: 'power2.out'
                });

                // Slightly pull inner text (15% distance)
                const btnText = el.querySelector('.btn-text');
                if (btnText) {
                    gsap.to(btnText, {
                        x: x * 0.15,
                        y: y * 0.15,
                        duration: 0.3,
                        ease: 'power2.out'
                    });
                }
            });

            el.addEventListener('mouseleave', () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.6,
                    ease: 'elastic.out(1.1, 0.35)'
                });
                const btnText = el.querySelector('.btn-text');
                if (btnText) {
                    gsap.to(btnText, {
                        x: 0,
                        y: 0,
                        duration: 0.6,
                        ease: 'elastic.out(1.1, 0.35)'
                    });
                }
            });
        });
    }
    applyMagneticEffect();


    // --- 8. 3D TILT EFFECT & SPOTLIGHT HOVER ---
    function apply3DTilt() {
        const tiltTargets = document.querySelectorAll('.tilt-target');
        tiltTargets.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Tilt formula (max 10deg rotation)
                const tiltX = ((centerY - y) / centerY) * 10;
                const tiltY = ((x - centerX) / centerX) * 10;

                gsap.to(el, {
                    rotateX: tiltX,
                    rotateY: tiltY,
                    transformPerspective: 800,
                    duration: 0.3,
                    ease: 'power2.out'
                });

                // Update spotlight coordinates
                const spotlight = el.querySelector('.spotlight');
                if (spotlight) {
                    gsap.to(spotlight, {
                        opacity: 1,
                        left: `${x}px`,
                        top: `${y}px`,
                        duration: 0.1
                    });
                }

                // For Stripe-style gradient border
                el.style.setProperty('--mouse-x', `${x}px`);
                el.style.setProperty('--mouse-y', `${y}px`);
            });

            el.addEventListener('mouseleave', (e) => {
                gsap.to(el, {
                    rotateX: 0,
                    rotateY: 0,
                    duration: 0.6,
                    ease: 'power2.out'
                });

                const spotlight = el.querySelector('.spotlight');
                if (spotlight) {
                    gsap.to(spotlight, {
                        opacity: 0,
                        duration: 0.3
                    });
                }
            });
        });
    }
    apply3DTilt();


    // --- 9. GSAP SCROLLTRIGGER & SPLIT-TEXT ANIMATIONS ---
    gsap.registerPlugin(ScrollTrigger);

    // Reusable SplitType & Reveal Animations
    function initHeroReveal() {
        // Hero Reveal
        const titleSplit = new SplitType('.hero-title', { types: 'chars' });
        gsap.from(titleSplit.chars, {
            y: 100,
            opacity: 0,
            rotateX: -90,
            stagger: 0.03,
            duration: 1.4,
            ease: 'power4.out'
        });

        const wordReveals = document.querySelectorAll('.reveal-text-words');
        wordReveals.forEach(el => {
            const split = new SplitType(el, { types: 'words' });
            gsap.from(split.words, {
                y: 50,
                opacity: 0,
                stagger: 0.02,
                duration: 1.2,
                ease: 'power3.out'
            });
        });
    }

    // ScrollTrigger for all Sections Titles
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        const split = new SplitType(title, { types: 'words, lines' });
        gsap.from(split.words, {
            scrollTrigger: {
                trigger: title,
                start: 'top 85%',
                toggleActions: 'play none none reverse'
            },
            y: 60,
            opacity: 0,
            stagger: 0.03,
            duration: 1.2,
            ease: 'power4.out'
        });
    });

    // Feature List Items reveal
    const featureItems = document.querySelectorAll('.reveal-item-left');
    featureItems.forEach(item => {
        gsap.from(item, {
            scrollTrigger: {
                trigger: item,
                start: 'top 90%',
                toggleActions: 'play none none reverse'
            },
            x: 60,
            opacity: 0,
            duration: 0.8,
            ease: 'power3.out'
        });
    });

    // Cards & Timelines fade-up reveal
    const revealCards = document.querySelectorAll('.reveal-item-up');
    revealCards.forEach(card => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none reverse'
            },
            y: 80,
            opacity: 0,
            duration: 1.0,
            ease: 'power3.out'
        });
    });

    // Parallax Images scrolling effect
    const images = document.querySelectorAll('.img-slot img');
    images.forEach(img => {
        gsap.to(img, {
            scrollTrigger: {
                trigger: img,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1
            },
            y: '-12%',
            ease: 'none'
        });
    });

    // --- 10. SPEEDOMETER SCROLL TRIGGER ---
    const speedMeter = document.getElementById('speed-meter');
    const metricCounter = document.getElementById('metric-counter');
    
    ScrollTrigger.create({
        trigger: '#roi',
        start: 'top 70%',
        onEnter: () => {
            // Animate speedometer ring gauge
            const maxOffset = 630;
            const finalOffset = 630 - (0.85 * 630); // 85% full dial
            speedMeter.style.strokeDashoffset = finalOffset;

            // Digital count up
            let counterObj = { val: 0 };
            gsap.to(counterObj, {
                val: 5,
                duration: 2.0,
                ease: 'power2.out',
                onUpdate: () => {
                    metricCounter.textContent = `+${Math.floor(counterObj.val)}M`;
                }
            });
        },
        onLeaveBack: () => {
            // Reset
            speedMeter.style.strokeDashoffset = 630;
            metricCounter.textContent = '+0M';
        }
    });


    // --- 11. SCROLL HUD TRACKER & ACTIVE LINKS ---
    const sections = document.querySelectorAll('.hud-section');
    const hudFill = document.getElementById('hud-track-fill');
    const navLinks = document.querySelectorAll('.nav-link');
    const trackDots = document.querySelectorAll('.track-hud .hud-dot');
    const hudProgress = document.getElementById('hud-progress');

    function updateHUDActiveState() {
        const scrollPos = window.scrollY + window.innerHeight / 3;
        let activeSecIdx = 0;

        sections.forEach((sec, idx) => {
            const top = sec.offsetTop;
            const height = sec.offsetHeight;
            if (scrollPos >= top && scrollPos < top + height) {
                activeSecIdx = idx;
            }
        });

        // Update Progress bar percentage
        const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        hudFill.style.height = `${scrollPercent}%`;

        // Update active link in navbar
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (parseInt(link.getAttribute('data-section')) === activeSecIdx) {
                link.classList.add('active');
            }
        });

        // Update HUD Progress string (e.g. 04 / 11)
        const currentStr = String(activeSecIdx + 1).padStart(2, '0');
        const totalStr = String(sections.length).padStart(2, '0');
        hudProgress.textContent = `${currentStr} / ${totalStr}`;
    }

    window.addEventListener('scroll', updateHUDActiveState);
    updateHUDActiveState();


    // --- 12. CONTROLLER BUTTONS (PREV / NEXT ACTION) ---
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');

    function getCurrentSectionIndex() {
        let currentIdx = 0;
        const scrollPos = window.scrollY + window.innerHeight / 3;
        sections.forEach((sec, idx) => {
            if (scrollPos >= sec.offsetTop) {
                currentIdx = idx;
            }
        });
        return currentIdx;
    }

    prevBtn.addEventListener('click', () => {
        const currentIdx = getCurrentSectionIndex();
        if (currentIdx > 0) {
            lenis.scrollTo(sections[currentIdx - 1], { offset: -40 });
        }
    });

    nextBtn.addEventListener('click', () => {
        const currentIdx = getCurrentSectionIndex();
        if (currentIdx < sections.length - 1) {
            lenis.scrollTo(sections[currentIdx + 1], { offset: -40 });
        }
    });

    // Connect click events in Navbar for smooth scroll
    navLinks.forEach(link => {
        const anchor = link.querySelector('a');
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = anchor.getAttribute('href');
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                lenis.scrollTo(targetEl, { offset: -70 });
            }
        });
    });

    document.getElementById('nav-cta-btn').addEventListener('click', (e) => {
        e.preventDefault();
        lenis.scrollTo(document.getElementById('contact'), { offset: -70 });
    });

    // Presentation Keyboard binds (Space, Right/Left arrows)
    document.addEventListener('keydown', (e) => {
        const currentIdx = getCurrentSectionIndex();
        if (e.key === 'ArrowDown' || e.key === 'Space') {
            if (currentIdx < sections.length - 1) {
                e.preventDefault();
                lenis.scrollTo(sections[currentIdx + 1], { offset: -40 });
            }
        }
        if (e.key === 'ArrowUp') {
            if (currentIdx > 0) {
                e.preventDefault();
                lenis.scrollTo(sections[currentIdx - 1], { offset: -40 });
            }
        }
    });
    
});
