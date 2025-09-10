/**
 * ProteinChain.js - Class for managing protein chain visualization and animation
 */
class ProteinChain {
    constructor(scene, atomCount = 8) {
        this.scene = scene;
        this.atomCount = atomCount;
        this.atoms = [];
        this.bonds = [];
        this.time = 0;
        this.glowPulseTime = 0;
        this.PULSE_INTERVAL = 3; // seconds
        this.PULSE_DURATION = 1; // seconds
        
        this.init();
    }
    
    init() {
        this.createAtoms();
        this.createBonds();
    }
    
    createAtoms() {
        for (let i = 0; i < this.atomCount; i++) {
            const geometry = new THREE.SphereGeometry(0.5, 16, 16);
            const hue = i / this.atomCount;
            const color = new THREE.Color().setHSL(hue, 0.8, 0.6);
            
            const material = new THREE.MeshPhongMaterial({ 
                color: color,
                emissive: color.clone().multiplyScalar(0.2),
                shininess: 100
            });
            
            const atom = new THREE.Mesh(geometry, material);
            
            // Position atoms in a chain
            atom.position.x = (i - this.atomCount / 2) * 2;
            atom.position.y = Math.sin(i * 0.5) * 2;
            atom.position.z = 0;
            
            atom.castShadow = true;
            atom.receiveShadow = true;
            atom.userData = { originalColor: color.clone(), index: i };
            
            this.scene.add(atom);
            this.atoms.push(atom);
        }
    }
    
    createBonds() {
        for (let i = 0; i < this.atomCount - 1; i++) {
            const start = this.atoms[i].position;
            const end = this.atoms[i + 1].position;
            const distance = start.distanceTo(end);
            
            const geometry = new THREE.CylinderGeometry(0.1, 0.1, distance, 8);
            const material = new THREE.MeshPhongMaterial({ 
                color: 0x44aaff,
                emissive: new THREE.Color(0x001133),
                transparent: true,
                opacity: 0.8
            });
            
            const bond = new THREE.Mesh(geometry, material);
            
            // Position and orient the bond
            bond.position.copy(start).add(end).multiplyScalar(0.5);
            bond.lookAt(end);
            bond.rotateX(Math.PI / 2);
            
            this.scene.add(bond);
            this.bonds.push(bond);
        }
    }
    
    update(deltaTime) {
        this.time += deltaTime;
        this.glowPulseTime += deltaTime;
        
        // Calculate glow pulse intensity
        const pulsePhase = (this.glowPulseTime % this.PULSE_INTERVAL) / this.PULSE_INTERVAL;
        let glowIntensity = 0.2; // Base glow
        
        // Create intense pulse every few seconds
        if (pulsePhase > 0.8) {
            const pulseProgress = (pulsePhase - 0.8) / 0.2;
            const pulse = Math.sin(pulseProgress * Math.PI * 2) * 0.5 + 0.5;
            glowIntensity = 0.2 + pulse * 1.5;
        }
        
        // Update atoms
        this.atoms.forEach((atom, index) => {
            // Animate folding motion
            atom.position.y = Math.sin(this.time + index * 0.5) * 2;
            atom.position.z = Math.cos(this.time * 0.5 + index * 0.3) * 1;
            atom.rotation.y += 0.02;
            
            // Apply glow effect
            const atomGlowVariation = Math.sin(this.time * 0.5 + index * 0.3) * 0.1;
            const finalGlowIntensity = glowIntensity + atomGlowVariation;
            atom.material.emissive = atom.userData.originalColor.clone().multiplyScalar(finalGlowIntensity);
        });
        
        // Update bonds
        this.updateBonds(glowIntensity);
    }
    
    updateBonds(glowIntensity) {
        for (let i = 0; i < this.bonds.length; i++) {
            const start = this.atoms[i].position;
            const end = this.atoms[i + 1].position;
            const distance = start.distanceTo(end);
            
            this.bonds[i].position.copy(start).add(end).multiplyScalar(0.5);
            this.bonds[i].lookAt(end);
            this.bonds[i].rotateX(Math.PI / 2);
            this.bonds[i].scale.y = distance / 2;
            
            // Sync bond glow with atom glow
            const bondGlowIntensity = glowIntensity * 0.5;
            this.bonds[i].material.emissive = new THREE.Color(0x0066ff).multiplyScalar(bondGlowIntensity);
        }
    }
    
    // Method to change folding pattern
    setFoldingPattern(pattern) {
        // Could implement different folding algorithms here
        // e.g., alpha helix, beta sheet, random coil
    }
    
    // Method to adjust glow settings
    setGlowSettings(interval, intensity) {
        this.PULSE_INTERVAL = interval;
        this.baseGlowIntensity = intensity;
    }
    
    dispose() {
        // Clean up geometry and materials
        this.atoms.forEach(atom => {
            this.scene.remove(atom);
            atom.geometry.dispose();
            atom.material.dispose();
        });
        
        this.bonds.forEach(bond => {
            this.scene.remove(bond);
            bond.geometry.dispose();
            bond.material.dispose();
        });
    }
}
