/**
 * SimulationManager.js - Main class for managing the entire protein folding simulation
 */
class SimulationManager {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.proteinChains = [];
        this.controls = null;
        this.stats = {
            frameCount: 0,
            startTime: Date.now(),
            lastFrameTime: 0
        };
        
        this.init();
    }
    
    init() {
        this.setupScene();
        this.setupLighting();
        this.setupCamera();
        this.setupRenderer();
        this.setupEventListeners();
        
        // Create initial protein chain
        this.addProteinChain(8);
        
        // Start animation loop
        this.animate();
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 0, 15);
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderer.domElement);
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        // Directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(10, 10, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Point light
        const pointLight = new THREE.PointLight(0x4444ff, 0.5);
        pointLight.position.set(-10, -10, 10);
        this.scene.add(pointLight);
    }
    
    setupEventListeners() {
        // Window resize
        window.addEventListener('resize', () => this.onWindowResize());
        
        // Mouse controls
        let mouseX = 0, mouseY = 0;
        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX - window.innerWidth / 2) * 0.0005;
            mouseY = (event.clientY - window.innerHeight / 2) * 0.0005;
            this.camera.position.x += (mouseX * 10 - this.camera.position.x) * 0.05;
            this.camera.position.y += (-mouseY * 10 - this.camera.position.y) * 0.05;
            this.camera.lookAt(this.scene.position);
        });
    }
    
    addProteinChain(atomCount = 8) {
        const proteinChain = new ProteinChain(this.scene, atomCount);
        this.proteinChains.push(proteinChain);
        return proteinChain;
    }
    
    removeProteinChain(index) {
        if (index >= 0 && index < this.proteinChains.length) {
            this.proteinChains[index].dispose();
            this.proteinChains.splice(index, 1);
        }
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const currentTime = Date.now();
        const deltaTime = (currentTime - this.stats.lastFrameTime) / 1000;
        this.stats.lastFrameTime = currentTime;
        
        // Update all protein chains
        this.proteinChains.forEach(chain => {
            chain.update(deltaTime);
        });
        
        // Rotate entire scene slowly
        this.scene.rotation.y += 0.005;
        
        // Render
        this.renderer.render(this.scene, this.camera);
        
        // Update stats
        this.stats.frameCount++;
        this.updatePerformanceStats();
    }
    
    updatePerformanceStats() {
        const elapsed = (Date.now() - this.stats.startTime) / 1000;
        const fps = Math.round(this.stats.frameCount / elapsed);
        
        // Update info display if it exists
        const infoElement = document.getElementById('performance-info');
        if (infoElement) {
            infoElement.textContent = `FPS: ${fps} | Chains: ${this.proteinChains.length}`;
        }
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    // Public methods for controlling the simulation
    addMultipleChains(count, spacing = 5) {
        for (let i = 0; i < count; i++) {
            const chain = this.addProteinChain();
            // Offset each chain
            chain.atoms.forEach(atom => {
                atom.position.x += i * spacing;
            });
        }
    }
    
    setGlobalGlowSettings(interval, intensity) {
        this.proteinChains.forEach(chain => {
            chain.setGlowSettings(interval, intensity);
        });
    }
    
    pauseSimulation() {
        // Implementation for pausing
    }
    
    resumeSimulation() {
        // Implementation for resuming
    }
}
