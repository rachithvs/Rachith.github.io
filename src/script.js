// Initialize Icons
lucide.createIcons();

// ==========================================================================
// CONFIG LOADER
// ==========================================================================
const loadConfig = async () => {
    try {
        const response = await fetch('src/config.json');
        const config = await response.json();
        
        // 1. Personal Details
        document.getElementById('conf-name-hero').innerText = config.personal.name;
        document.getElementById('conf-name-hero').setAttribute('data-text', config.personal.name);
        document.getElementById('conf-title-hero').innerText = config.personal.title;
        document.getElementById('conf-email').innerText = config.personal.email;
        document.getElementById('conf-phone').innerText = config.personal.phone;
        document.getElementById('conf-status').innerText = config.personal.status;
        
        // 2. Education Details
        const eduGrid = document.getElementById('education-grid');
        config.education.forEach(edu => {
            const merits = edu.achievements.map(a => `<li>${a}</li>`).join('');
            eduGrid.innerHTML += `
                <div class="data-card">
                    <div class="card-head"><i data-lucide="graduation-cap"></i> ${edu.institution} (${edu.period})</div>
                    <div class="card-body">
                        <p><strong>${edu.degree}</strong></p>
                        <p>${edu.department ? edu.department + ' | ' : ''}GPA: ${edu.gpa}</p>
                        <br>
                        <p><strong>Awards:</strong></p>
                        <ul class="docket-list">${merits}</ul>
                    </div>
                    <div class="scan-line"></div>
                </div>
            `;
        });
        
        // Tactical Capabilities (Skills)
        eduGrid.innerHTML += `
            <div class="data-card">
                <div class="card-head"><i data-lucide="cpu"></i> TACTICAL CAPABILITIES</div>
                <div class="card-body">
                    <p class="color-secondary">[PROGRAMMING]</p>
                    <p>${config.skills.programming.join(', ')}</p><br>
                    <p class="color-secondary">[SOFTWARE]</p>
                    <p>${config.skills.software.join(', ')}</p><br>
                    <p class="color-secondary">[ML FRAMEWORKS]</p>
                    <p>${config.skills.ml_frameworks.join(', ')}</p>
                </div>
                <div class="scan-line"></div>
            </div>
        `;

        // 3. Projects
        const projList = document.getElementById('projects-list');
        config.projects.forEach(proj => {
            projList.innerHTML += `
                <div class="target-item">
                    <div class="target-image">
                        <div class="image-overlay"></div>
                        <i data-lucide="${proj.icon}" class="icon-lg text-glow"></i>
                    </div>
                    <div class="target-info">
                        <h3>${proj.title}</h3>
                        <div class="tech-stack">[${proj.period}] [${proj.location}] ${proj.technologies ? '[' + proj.technologies + ']' : ''}</div>
                        <p class="desc">${proj.description}</p>
                    </div>
                    <div class="target-action">
                        <button class="icon-btn"><i data-lucide="file-text"></i></button>
                    </div>
                </div>
            `;
        });

        // 4. Experience
        const expLogs = document.getElementById('experience-logs');
        config.experience.forEach(exp => {
            expLogs.innerHTML += `
                <div class="log-entry">
                    <div class="log-timestamp color-secondary">${exp.period}</div>
                    <div class="log-details">
                        <h4 class="color-primary">${exp.title}</h4>
                        <p><strong>${exp.subtitle}</strong></p>
                        <p>${exp.description}</p>
                    </div>
                </div>
            `;
        });

        lucide.createIcons();
    } catch (e) {
        console.error("Config load failed", e);
    }
};

// ==========================================================================
// 3D GLOBE (SPACE VIEW)
// ==========================================================================
let myGlobe;
const satelliteData = [
    { lat: 20, lng: 50, alt: 0.35, text: `SAT-INTEL`, color: '#00ffcc', size: 1.5 },
    { lat: -30, lng: 120, alt: 0.45, text: `SAT-TARGETS`, color: '#ff3366', size: 1.5 },
    { lat: 40, lng: -80, alt: 0.55, text: `SAT-LOGS`, color: '#a855f7', size: 1.5 }
];

const createSatelliteMesh = (color) => {
    const satGroup = new THREE.Group();
    // Body
    const bodyGeo = new THREE.CylinderGeometry(1.5, 1.5, 5, 8);
    // Solar panels
    const panelGeo = new THREE.BoxGeometry(12, 0.2, 3);
    const material = new THREE.MeshBasicMaterial({ color: color });
    const panelMat = new THREE.MeshBasicMaterial({ color: 0x4488ff, wireframe: true });
    
    const body = new THREE.Mesh(bodyGeo, material);
    const panel = new THREE.Mesh(panelGeo, panelMat);
    
    satGroup.add(body);
    satGroup.add(panel);
    
    satGroup.rotation.x = Math.PI / 4;
    return satGroup;
};

const initGlobe = () => {
    const globeContainer = document.getElementById('globeViz');
    if (globeContainer && typeof Globe !== 'undefined') {
        myGlobe = Globe()(globeContainer)
            .backgroundColor('rgba(0,0,0,0)')
            .showGlobe(true)
            .showAtmosphere(true)
            .atmosphereColor('#00ffcc')
            .atmosphereAltitude(0.2)
            .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-water.png')
            .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png');

        const globeMaterial = myGlobe.globeMaterial();
        globeMaterial.color.set('#03080e');
        globeMaterial.emissive.set('#00ffcc');
        globeMaterial.emissiveIntensity = 0.1;
        globeMaterial.wireframe = true;
        globeMaterial.transparent = true;

        myGlobe.labelsData(satelliteData)
               .labelLat('lat').labelLng('lng').labelAltitude(d => d.alt + 0.05) // float text slightly above satellite
               .labelDotRadius(0).labelColor('color').labelText('text')
               .labelSize('size').labelResolution(2);

        myGlobe.customLayerData(satelliteData)
               .customThreeObject(d => {
                   const obj = createSatelliteMesh(d.color);
                   const coords = myGlobe.getCoords(d.lat, d.lng, d.alt);
                   obj.position.set(coords.x, coords.y, coords.z);
                   obj.lookAt(new THREE.Vector3(0,0,0));
                   return obj;
               });

        // Setup Starfield
        const starGeo = new THREE.BufferGeometry();
        const starVerts = [];
        for(let i=0; i<3000; i++) {
            const r = 400 + Math.random() * 400;
            const theta = 2 * Math.PI * Math.random();
            const phi = Math.acos(2 * Math.random() - 1);
            starVerts.push( r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi) );
        }
        starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.5, transparent: true, opacity: 0.9 });
        const stars = new THREE.Points(starGeo, starMat);
        myGlobe.scene().add(stars);

        const controls = myGlobe.controls();
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2.0; // Spin globe + satellites automatically
        controls.enableZoom = false;

        myGlobe.pointOfView({ altitude: 2.0 });
    }
};

// ==========================================================================
// CINEMATIC 3D TERRAIN FLIGHT (Mountains -> Forest -> River -> Ocean -> Island)
// ==========================================================================
let terrainScene, terrainCamera, terrainRenderer;
let flightGroup;

const initTerrains = () => {
    // We recreate the terrainCanvas dynamically to ensure it stays behind UI but over Grid.
    // Wait, it is already in index.html with z-index: -1.
    let canvas = document.getElementById('terrainCanvas');
    if(!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'terrainCanvas';
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.zIndex = '-1';
        canvas.style.opacity = '0';
        canvas.style.pointerEvents = 'none';
        document.body.appendChild(canvas);
    }

    terrainScene = new THREE.Scene();
    terrainScene.fog = new THREE.FogExp2(0x03080e, 0.0006); // Reduced fog density for immense draw distance
    
    terrainCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 8000);
    terrainCamera.position.set(0, 1000, 2000); // Start high up in the clouds
    terrainCamera.lookAt(0, 0, 0);
    
    terrainRenderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    terrainRenderer.setClearColor(0x03080e, 1.0); // Solid dark background to hide globe when faded in
    terrainRenderer.setSize(window.innerWidth, window.innerHeight);
    terrainRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    flightGroup = new THREE.Group();
    terrainScene.add(flightGroup);

    // Common Materials
    const mountainMat = new THREE.MeshBasicMaterial({ color: 0xff3366, wireframe: true, transparent: true, opacity: 0.3 });
    const forestMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc, wireframe: true, transparent: true, opacity: 0.3 });
    const oceanMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true, transparent: true, opacity: 0.4 });
    const cloudMat = new THREE.PointsMaterial({ color: 0xffffff, size: 35, transparent: true, opacity: 0.9, sizeAttenuation: true });

    // 0. TERRAIN STARS (To keep sky filled after Globe fades)
    const tStarGeo = new THREE.BufferGeometry();
    const tStarVerts = [];
    for(let i=0; i<3500; i++) {
        const r = 1000 + Math.random() * 4000;
        const theta = 2 * Math.PI * Math.random();
        const phi = Math.acos(2 * Math.random() - 1);
        tStarVerts.push( r*Math.sin(phi)*Math.cos(theta), Math.abs(r*Math.cos(phi)), r*Math.sin(phi)*Math.sin(theta) );
    }
    tStarGeo.setAttribute('position', new THREE.Float32BufferAttribute(tStarVerts, 3));
    window.terrainStars = new THREE.Points(tStarGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, transparent: true, opacity: 0.9 }));
    flightGroup.add(window.terrainStars);

    // 1. CLOUDS (Particles high up at Z = 1500)
    const cloudGeo = new THREE.BufferGeometry();
    const cloudVerts = [];
    for(let i=0; i<1000; i++) {
        cloudVerts.push((Math.random()-0.5)*3000, (Math.random()-0.5)*500 + 500, (Math.random()-0.5)*500 + 1500);
    }
    cloudGeo.setAttribute('position', new THREE.Float32BufferAttribute(cloudVerts, 3));
    const clouds = new THREE.Points(cloudGeo, cloudMat);
    flightGroup.add(clouds);

    // 2. UNIFIED PROCEDURAL TERRAIN (Mountains -> Forest -> Ocean)
    const landGeo = new THREE.PlaneGeometry(4000, 8000, 150, 250);
    landGeo.rotateX(-Math.PI / 2);
    const pos = landGeo.attributes.position;
    const colors = [];
    
    const colorMount = new THREE.Color(0xff3366); // Red
    const colorForest = new THREE.Color(0x00ff00); // 100% Pure Neon Green for ground to avoid fog tinting
    const colorOcean = new THREE.Color(0x0066ff); // Deep Blue
    const colorRiver = new THREE.Color(0x0066ff); // Deep Blue

    // Procedural Pine Tree Generator
    const createPineTree = () => {
        const tree = new THREE.Group();
        // Trunk
        const trunkGeo = new THREE.CylinderGeometry(2, 2, 12, 4);
        const trunkMat = new THREE.MeshBasicMaterial({ color: 0x8B4513, wireframe: true });
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 6;
        tree.add(trunk);
        // Foliage Layers
        const leafGeo = new THREE.ConeGeometry(12, 35, 5);
        const leafMat = new THREE.MeshBasicMaterial({ color: 0x55ff77, wireframe: true, transparent: true, opacity: 0.8 });
        const tier1 = new THREE.Mesh(leafGeo, leafMat);
        tier1.position.y = 20;
        tree.add(tier1);
        const tier2 = new THREE.Mesh(leafGeo, leafMat);
        tier2.scale.set(0.8, 0.8, 0.8);
        tier2.position.y = 35;
        tree.add(tier2);
        const tier3 = new THREE.Mesh(leafGeo, leafMat);
        tier3.scale.set(0.6, 0.6, 0.6);
        tier3.position.y = 45;
        tree.add(tier3);
        return tree;
    };
    const landMesh = new THREE.Group();

    for(let i=0; i<pos.count; i++) {
        const x = pos.getX(i); 
        const lZ = pos.getZ(i);    // Local Z: 4000 to -4000
        const wZ = lZ - 1000;      // World Z: 3000 to -5000
        
        // Base Massive Mountain Heights (Significantly taller)
        let y = Math.sin(x/400) * Math.cos(wZ/400) * 450;
        y += Math.sin(x/120) * Math.cos(wZ/120) * 150;
        y += Math.sin(x/35) * Math.cos(wZ/35) * 40;
        y = Math.max(0, y);
        
        let heightMultiplier = 1.0;
        let vColor = colorMount.clone();

        // 1. Blend Heights & Colors based on extended Z Depth transitions
        if (wZ > 1000) {
            // Mountains (Full height peaks)
            heightMultiplier = 1.0;
            vColor = colorMount.clone();
        } else if (wZ <= 1000 && wZ > -1000) {
            // Mountains tapering gradually over a massive stretch down into Forest
            const t = (wZ + 1000) / 2000; 
            heightMultiplier = t;
            vColor.lerpColors(colorForest, colorMount, t);
        } else if (wZ <= -1000 && wZ > -2000) {
            // Flat Forest Floor
            heightMultiplier = 0;
            vColor = colorForest.clone();
        } else if (wZ <= -2000 && wZ > -2500) {
            // Forest transitioning to Ocean shore
            heightMultiplier = 0;
            const t = (wZ + 2500) / 500; // t=1 at -2000, 0 at -2500
            vColor.lerpColors(colorOcean, colorForest, t);
        } else {
            // Ocean
            heightMultiplier = 0;
            vColor = colorOcean.clone();
        }

        y *= heightMultiplier;

        // 2. Carve River Valley
        const riverCenterOffset = Math.sin(wZ/150)*150;
        const distFromRiver = Math.abs(x + riverCenterOffset);
        
        if (distFromRiver < 250 && wZ < 1000 && wZ > -3000) {
            y *= Math.max(0.1, distFromRiver / 250); 
            if (distFromRiver < 80) {
                // Color deepest part of river
                vColor.lerp(colorRiver, 1.0 - (distFromRiver/80));
            }
        }

        pos.setY(i, y);
        colors.push(vColor.r, vColor.g, vColor.b);

        // 3. Spawn procedural Pine trees mapping to slopes and flat forest
        if (wZ < 1000 && wZ > -2200 && distFromRiver > 250) {
            const density = Math.min(1.0, (1000 - wZ) / 3000); // More trees deeper in
            if (Math.random() < 0.03 * density) {
                 const tree = createPineTree();
                 tree.position.set(x, y, lZ); // Base of trunk sits on vertex
                 landMesh.add(tree);
            }
        }
    }
    
    landGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const landWire = new THREE.Mesh(landGeo, new THREE.MeshBasicMaterial({ 
        vertexColors: true, wireframe: true, transparent: true, opacity: 0.45 
    }));
    landMesh.add(landWire);
    
    // 4. Distant Organic Island (Mountain-to-Green Transition)
    const islandGroup = new THREE.Group();
    
    // Distort a smoothed domed base to break the perfect sphere appearance
    const islandBaseGeo = new THREE.SphereGeometry(300, 64, 32);
    const islandPos = islandBaseGeo.attributes.position;
    const islandColors = [];
    const colorIslandTop = new THREE.Color(0x55ff77); 
    
    for(let i=0; i<islandPos.count; i++) {
        let ix = islandPos.getX(i);
        const iy = islandPos.getY(i); 
        let iz = islandPos.getZ(i);

        // Add organic mathematical distortion
        const angle = Math.atan2(iz, ix);
        const distForm = 1 + 0.18 * Math.sin(angle * 3) + 0.12 * Math.cos(angle * 5);
        ix *= distForm;
        iz *= distForm;
        islandPos.setX(i, ix);
        islandPos.setZ(i, iz);

        // Normalize height: Shoreline starts around 100 
        const normalizedHigh = Math.max(0, Math.min(1, (iy - 80) / 220));
        // Transition from Mountain color at shore -> Green landscape at top
        const c = new THREE.Color().lerpColors(colorMount, colorIslandTop, normalizedHigh);
        islandColors.push(c.r, c.g, c.b);
    }
    islandBaseGeo.setAttribute('color', new THREE.Float32BufferAttribute(islandColors, 3));

    const islandBase = new THREE.Mesh(
        islandBaseGeo, 
        new THREE.MeshBasicMaterial({ vertexColors: true, wireframe: true, transparent: true, opacity: 0.8 })
    );
    islandBase.scale.set(1, 0.15, 1); // Flatten it into a smooth disc/hill
    islandBase.position.y = -15; // Sink bottom half into the water
    islandGroup.add(islandBase);

    // Populate island with reduced, realistic pine forest
    for (let i = 0; i < 18; i++) {
        const tree = createPineTree();
        const r = Math.random() * 250; 
        const theta = Math.random() * 2 * Math.PI;
        
        // Approximate elevation finding against the distorted base
        const distForm = 1 + 0.18 * Math.sin(theta * 3) + 0.12 * Math.cos(theta * 5);
        const distortedR = r / distForm;
        // Safety guard against NaN if random throws a point outside boundary
        const rawHeightSq = Math.max(0, 300*300 - distortedR*distortedR);
        const domeHeight = Math.sqrt(rawHeightSq) * 0.15;
        
        // Plant trees only securely on upper green reaches
        if (domeHeight > 15) {
            tree.position.set(Math.cos(theta)*r, domeHeight - 15, Math.sin(theta)*r);
            tree.scale.set(0.9, 0.9, 0.9);
            islandGroup.add(tree);
        }
    }
    
    islandGroup.position.set(300, 10, -2500); // Set onto the ocean layout
    landMesh.add(islandGroup);

    landMesh.position.set(0, -200, -1000); 
    flightGroup.add(landMesh);
    window.oceanGeometry = landGeo;

    // Render loop
    const animateTerrain = () => {
        requestAnimationFrame(animateTerrain);
        // Animate ocean waves and flowing river
        if(window.oceanGeometry) {
            const time = Date.now() * 0.003;
            const pos = window.oceanGeometry.attributes.position;
            for(let i=0; i<pos.count; i++) {
                const x = pos.getX(i); 
                const lZ = pos.getZ(i);
                const wZ = lZ - 1000;
                
                if (wZ < -2500) {
                    // Waves powerfully rolling forwards towards the land (Z axis)
                    pos.setY(i, Math.sin(wZ/40 - time*2)*15 + Math.sin(x/60 + time)*4);
                } else if (wZ > -2500 && wZ < 1000) {
                    // Make the river actively flow towards the ocean
                    const riverCenterOffset = Math.sin(wZ/150)*150;
                    const distFromRiver = Math.abs(x + riverCenterOffset);
                    if (distFromRiver < 80) {
                        pos.setY(i, Math.sin(wZ/30 - time*3)*3 + Math.sin(x/15)*2);
                    }
                }
            }
            window.oceanGeometry.attributes.position.needsUpdate = true;
        }
        // Slowly drift the clouds and stars
        clouds.rotation.y += 0.0005;
        if (window.terrainStars) window.terrainStars.rotation.y += 0.0002;

        terrainRenderer.render(terrainScene, terrainCamera);
    };
    animateTerrain();
};

// ==========================================================================
// SCROLL-SYNCED FLIGHT DIRECTING
// ==========================================================================
const initCinematicScroll = () => {
    gsap.registerPlugin(ScrollTrigger);
    
    let globeProxy = { altitude: 2.0 };
    
    // TIMELINE 1: UPLINK -> INTEL (Zoom into Earth, hit Clouds)
    const tl1 = gsap.timeline({
        scrollTrigger: { trigger: "#intel", start: "top bottom", end: "center center", scrub: 1 }
    });
    
    tl1.to(globeProxy, {
        altitude: 0.05, ease: "power2.inOut",
        onUpdate: () => { if(myGlobe) myGlobe.pointOfView({ altitude: globeProxy.altitude }); }
    }, 0)
    .to("#terrainCanvas", { opacity: 1, ease: "power2.inOut" }, 0.1) // Fade in opaque canvas earlier and smoother
    // Terrain Camera starts far above the peaks looking down, swooping majestically between them
    .fromTo(terrainCamera.position, 
        { z: 3500, y: 1500 }, 
        { z: 1200, y: 350, ease: "power2.inOut" }, 0
    )
    .fromTo(terrainCamera.rotation, 
        { x: -0.4 }, // Fly-in starts angled aggressively down at the Earth
        { x: -0.15, ease: "power2.inOut" }, 0 // Smoothly levels out over the mountains
    );
    
    // TIMELINE 2: INTEL -> TARGETS (Fly over Mountains towards Forest/River)
    const tl2 = gsap.timeline({
        scrollTrigger: { trigger: "#targets", start: "top bottom", end: "top center", scrub: 1 }
    });
    
    tl2.to(terrainCamera.position, {
        z: -500, // Arrive at Forest
        y: 100,  // Lower altitude
        ease: "power1.inOut"
    }, 0)
    .to(terrainCamera.rotation, { x: -0.15 }, 0);
    
    // TIMELINE 3: TARGETS -> LOGS (Follow River to the Ocean & Island)
    const tl3 = gsap.timeline({
        scrollTrigger: { trigger: "#logs", start: "top bottom", end: "bottom bottom", scrub: 1 }
    });
    
    tl3.to(terrainCamera.position, {
        z: -2500, // Coast over Ocean
        y: 50,    // Fly very low over waves
        ease: "power1.inOut"
    }, 0)
    .to(terrainCamera.rotation, { x: 0 }, 0); // look straight at horizon / Island
};

// ==========================================================================
// Anime.js Interactive Grid Generation
// ==========================================================================
const gridContainer = document.getElementById('animeGrid');
let columns = 0, rows = 0;
let toggled = false;

const createGrid = () => {
    gridContainer.innerHTML = '';
    const size = 60; 
    columns = Math.ceil(window.innerWidth / size);
    rows = Math.ceil(window.innerHeight / size);
    
    gridContainer.style.width = `${columns * size}px`;
    gridContainer.style.height = `${rows * size}px`;
    gridContainer.style.left = `calc(50% - ${(columns * size) / 2}px)`;
    gridContainer.style.top = `calc(50% - ${(rows * size) / 2}px)`;

    for (let i = 0; i < columns * rows; i++) {
        const el = document.createElement('div');
        el.classList.add('grid-el');
        const dot = document.createElement('div');
        dot.classList.add('grid-dot');
        el.appendChild(dot);
        el.addEventListener('click', () => handleGridClick(i));
        gridContainer.appendChild(el);
    }
};

const handleGridClick = (index) => {
    toggled = !toggled;
    anime({
        targets: '.grid-dot',
        opacity: [ { value: 1, duration: 200 }, { value: toggled ? 0.8 : 0, duration: 500 } ],
        scale: [ { value: 3, duration: 200 }, { value: toggled ? 1 : 0, duration: 500 } ],
        backgroundColor: toggled ? '#ff3366' : '#00ffcc',
        delay: anime.stagger(50, { grid: [columns, rows], from: index }),
        easing: 'easeInOutQuad'
    });
};

const runInitialSweep = () => {
    anime({
        targets: '.grid-dot',
        opacity: [0, 1, 0], scale: [0, 2, 0],
        delay: anime.stagger(100, { grid: [columns, rows], from: 'last' }),
        duration: 2000, easing: 'easeOutSine',
        complete: () => {
             document.querySelectorAll('.grid-dot').forEach(dot => {
                 if (Math.random() > 0.95) {
                     dot.style.opacity = '0.5';
                     dot.style.scale = '1';
                 }
             });
        }
    });
};

const introAnimation = () => {
    const timeline = anime.timeline({ easing: 'easeOutExpo' });
    timeline.add({ targets: '.hud-frame', opacity: [0, 1], duration: 1000 })
    .add({ targets: '.hud-corner', scale: [1.5, 1], opacity: [0, 1], duration: 800, delay: anime.stagger(200) }, '-=500')
    .add({ targets: '.anime-element', translateY: [50, 0], opacity: [0, 1], duration: 1200, delay: anime.stagger(150) }, '-=800');
};

const coordDisplay = document.getElementById('cursorCoords');
window.addEventListener('mousemove', (e) => {
    const lat = (e.clientX / window.innerWidth) * 180 - 90;
    const lng = (e.clientY / window.innerHeight) * 360 - 180;
    if(coordDisplay) coordDisplay.innerText = `LAT:${lat.toFixed(4)} LNG:${lng.toFixed(4)}`;
});

// Initialization
window.addEventListener('resize', () => {
    createGrid();
    if(myGlobe) {
        myGlobe.width(window.innerWidth);
        myGlobe.height(window.innerHeight);
    }
    if(terrainCamera && terrainRenderer) {
        terrainCamera.aspect = window.innerWidth / window.innerHeight;
        terrainCamera.updateProjectionMatrix();
        terrainRenderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// Bootstrap
window.onload = async () => {
    await loadConfig();
    initGlobe();
    createGrid();
    runInitialSweep();
    introAnimation();
    initTerrains();
    initCinematicScroll();
};
