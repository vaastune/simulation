/**
 * UI Controls for the Protein Folding Simulation
 */
class SimulationUI {
    constructor(simulationManager) {
        this.simulation = simulationManager;
        this.createUI();
        this.bindEvents();
    }
    
    createUI() {
        // Create control panel
        const controlPanel = document.createElement('div');
        controlPanel.id = 'control-panel';
        controlPanel.innerHTML = `
            <h3>Simulation Controls</h3>
            
            <div class="control-group">
                <label>Number of Chains:</label>
                <input type="range" id="chain-count" min="1" max="5" value="1">
                <span id="chain-count-value">1</span>
            </div>
            
            <div class="control-group">
                <label>Glow Interval (seconds):</label>
                <input type="range" id="glow-interval" min="1" max="10" value="3" step="0.5">
                <span id="glow-interval-value">3</span>
            </div>
            
            <div class="control-group">
                <label>Animation Speed:</label>
                <input type="range" id="animation-speed" min="0.1" max="2" value="1" step="0.1">
                <span id="animation-speed-value">1x</span>
            </div>
            
            <div class="control-group">
                <button id="add-chain">Add Chain</button>
                <button id="remove-chain">Remove Chain</button>
                <button id="reset-simulation">Reset</button>
            </div>
            
            <div class="info-group">
                <div id="performance-info">FPS: -- | Chains: 1</div>
            </div>
        `;
        
        document.body.appendChild(controlPanel);
    }
    
    bindEvents() {
        // Chain count slider
        const chainCountSlider = document.getElementById('chain-count');
        const chainCountValue = document.getElementById('chain-count-value');
        chainCountSlider.addEventListener('input', (e) => {
            const count = parseInt(e.target.value);
            chainCountValue.textContent = count;
            this.updateChainCount(count);
        });
        
        // Glow interval slider
        const glowIntervalSlider = document.getElementById('glow-interval');
        const glowIntervalValue = document.getElementById('glow-interval-value');
        glowIntervalSlider.addEventListener('input', (e) => {
            const interval = parseFloat(e.target.value);
            glowIntervalValue.textContent = interval;
            this.simulation.setGlobalGlowSettings(interval, 1.5);
        });
        
        // Animation speed slider
        const animationSpeedSlider = document.getElementById('animation-speed');
        const animationSpeedValue = document.getElementById('animation-speed-value');
        animationSpeedSlider.addEventListener('input', (e) => {
            const speed = parseFloat(e.target.value);
            animationSpeedValue.textContent = speed + 'x';
            // This would require modification to the animation system
        });
        
        // Buttons
        document.getElementById('add-chain').addEventListener('click', () => {
            this.simulation.addProteinChain();
            this.updateChainCountDisplay();
        });
        
        document.getElementById('remove-chain').addEventListener('click', () => {
            if (this.simulation.proteinChains.length > 1) {
                this.simulation.removeProteinChain(this.simulation.proteinChains.length - 1);
                this.updateChainCountDisplay();
            }
        });
        
        document.getElementById('reset-simulation').addEventListener('click', () => {
            this.resetSimulation();
        });
    }
    
    updateChainCount(targetCount) {
        const currentCount = this.simulation.proteinChains.length;
        
        if (targetCount > currentCount) {
            // Add chains
            for (let i = currentCount; i < targetCount; i++) {
                this.simulation.addProteinChain();
            }
        } else if (targetCount < currentCount) {
            // Remove chains
            for (let i = currentCount - 1; i >= targetCount; i--) {
                this.simulation.removeProteinChain(i);
            }
        }
        
        this.updateChainCountDisplay();
    }
    
    updateChainCountDisplay() {
        const slider = document.getElementById('chain-count');
        const value = document.getElementById('chain-count-value');
        const count = this.simulation.proteinChains.length;
        
        slider.value = count;
        value.textContent = count;
    }
    
    resetSimulation() {
        // Remove all chains except one
        while (this.simulation.proteinChains.length > 1) {
            this.simulation.removeProteinChain(this.simulation.proteinChains.length - 1);
        }
        
        // Reset UI controls
        document.getElementById('chain-count').value = 1;
        document.getElementById('chain-count-value').textContent = '1';
        document.getElementById('glow-interval').value = 3;
        document.getElementById('glow-interval-value').textContent = '3';
        document.getElementById('animation-speed').value = 1;
        document.getElementById('animation-speed-value').textContent = '1x';
        
        this.updateChainCountDisplay();
    }
}
