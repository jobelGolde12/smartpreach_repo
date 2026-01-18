// ThreeDBible.ts
import * as THREE from 'three';

export class ThreeDBible {
    private container: HTMLElement;
    private isOpen: boolean = false;
    private isAnimating: boolean = false;
    private floatHeight: number = 0.5;
    private floatSpeed: number = 1;
    private animationTime: number = 0;
    
    // Book dimensions
    private bookWidth: number = 3;
    private bookHeight: number = 4;
    private bookDepth: number = 0.4;
    private pageThickness: number = 0.05;
    
    // Animation state
    private coverRotation: number = 0;
    private targetCoverRotation: number = 0;
    
    // Scene objects
    private scene: THREE.Scene | null = null;
    private camera: THREE.PerspectiveCamera | null = null;
    private renderer: THREE.WebGLRenderer | null = null;
    private bookGroup: THREE.Group | null = null;
    private cover: THREE.Mesh | null = null;
    private pages: THREE.Mesh[] = [];
    
    private animationFrameId: number | null = null;
    private openBookBound: () => void;
    private closeBookBound: () => void;
    private onWindowResizeBound: () => void;
    private onBookClickBound: (event: MouseEvent) => void;

    constructor(containerId: string) {
        const container = document.getElementById(containerId);
        if (!container) {
            throw new Error(`Container with id "${containerId}" not found`);
        }
        this.container = container;
        
        // Bind event handlers
        this.openBookBound = this.openBook.bind(this);
        this.closeBookBound = this.closeBook.bind(this);
        this.onWindowResizeBound = this.onWindowResize.bind(this);
        this.onBookClickBound = this.onBookClick.bind(this);
        
        this.init();
    }

    /* ---------------- INITIALIZATION ---------------- */
    private init(): void {
        this.setupScene();
        this.createBook();
        this.setupLighting();
        this.setupCamera();
        this.addEventListeners();
        this.animate();
    }

    private setupScene(): void {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf5f5f5);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        this.container.appendChild(this.renderer.domElement);
    }

    private setupCamera(): void {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        this.camera.position.set(0, 2, 10);
        this.camera.lookAt(0, 0, 0);
    }

    private setupLighting(): void {
        if (!this.scene) return;
        
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        // Directional light (sun-like)
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);
        
        // Rim light
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.3);
        rimLight.position.set(-5, 5, -5);
        this.scene.add(rimLight);
        
        // Book spotlight
        const spotLight = new THREE.SpotLight(0xffd700, 0.3);
        spotLight.position.set(0, 8, 3);
        spotLight.angle = Math.PI / 6;
        spotLight.penumbra = 0.2;
        spotLight.decay = 2;
        spotLight.distance = 20;
        spotLight.castShadow = true;
        this.scene.add(spotLight);
    }

    /* ---------------- BOOK CREATION ---------------- */
    private createBook(): void {
        if (!this.scene) return;
        
        this.bookGroup = new THREE.Group();
        this.bookGroup.position.y = 2;
        this.bookGroup.rotation.y = -Math.PI / 12; // Slight rotation for better view
        
        // Create book cover
        this.createCover();
        
        // Create pages
        this.createPages();
        
        // Create spine
        this.createSpine();
        
        // Create cross and title
        this.createDecorations();
        
        this.scene.add(this.bookGroup);
    }

    private createCover(): void {
        if (!this.bookGroup) return;
        
        // Leather cover geometry
        const coverGeometry = new THREE.BoxGeometry(
            this.bookWidth,
            this.bookHeight,
            this.bookDepth * 0.5
        );
        
        // Leather material with texture-like appearance
        const leatherMaterial = new THREE.MeshPhongMaterial({
            color: 0x1a0f0a,
            shininess: 10,
            specular: 0x222222
        });
        
        this.cover = new THREE.Mesh(coverGeometry, leatherMaterial);
        this.cover.position.z = this.bookDepth * 0.25;
        this.cover.castShadow = true;
        this.cover.receiveShadow = true;
        
        // Add cover details (embossed edges)
        const edgeGeometry = new THREE.BoxGeometry(
            this.bookWidth * 1.02,
            this.bookHeight * 1.02,
            this.bookDepth * 0.1
        );
        const edgeMaterial = new THREE.MeshPhongMaterial({
            color: 0x0a0502,
            shininess: 30
        });
        const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
        edge.position.z = this.bookDepth * 0.2;
        this.cover.add(edge);
        
        this.bookGroup.add(this.cover);
    }

    private createPages(): void {
        if (!this.bookGroup) return;
        
        const pageCount = 50; // Number of visible page layers
        const pageMaterial = new THREE.MeshPhongMaterial({
            color: 0xfafafa,
            side: THREE.DoubleSide,
            shininess: 5
        });
        
        for (let i = 0; i < pageCount; i++) {
            const pageGeometry = new THREE.BoxGeometry(
                this.bookWidth * 0.95,
                this.bookHeight * 0.95,
                this.pageThickness * 0.1
            );
            
            const page = new THREE.Mesh(pageGeometry, pageMaterial);
            page.position.z = this.bookDepth * 0.1 + i * 0.001;
            page.position.x = -0.02 * i; // Slight offset for realism
            page.castShadow = true;
            page.receiveShadow = true;
            
            this.pages.push(page);
            this.bookGroup.add(page);
        }
        
        // Create visible page with content
        this.createPageContent();
    }

    private createPageContent(): void {
        if (!this.bookGroup) return;
        
        // Front page
        const pageGeometry = new THREE.PlaneGeometry(
            this.bookWidth * 0.9,
            this.bookHeight * 0.8
        );
        
        const pageMaterial = new THREE.MeshPhongMaterial({
            color: 0xf8f4e8,
            side: THREE.DoubleSide
        });
        
        const frontPage = new THREE.Mesh(pageGeometry, pageMaterial);
        frontPage.position.set(0, 0, this.bookDepth * 0.11);
        frontPage.rotation.y = Math.PI / 2;
        this.bookGroup.add(frontPage);
        
        // Add text content (simplified - in production, use texture or 3D text)
        this.create3DText();
    }

    private create3DText(): void {
        if (!this.bookGroup) return;
        
        // This would require loading a font file
        // For simplicity, using placeholder geometry
        
        const verseGeometry = new THREE.BoxGeometry(0.8, 0.1, 0.01);
        const verseMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
        
        // Title
        const title = new THREE.Mesh(verseGeometry, verseMaterial);
        title.scale.set(2, 0.5, 1);
        title.position.set(0.1, 0.8, this.bookDepth * 0.12);
        title.rotation.y = Math.PI / 2;
        this.bookGroup.add(title);
        
        // Verse lines
        for (let i = 0; i < 5; i++) {
            const line = new THREE.Mesh(verseGeometry, verseMaterial);
            line.scale.set(1.5, 0.3, 1);
            line.position.set(0.1, 0.5 - i * 0.3, this.bookDepth * 0.12);
            line.rotation.y = Math.PI / 2;
            this.bookGroup.add(line);
        }
    }

    private createSpine(): void {
        if (!this.bookGroup) return;
        
        const spineGeometry = new THREE.BoxGeometry(
            this.bookDepth * 0.6,
            this.bookHeight * 0.98,
            this.bookWidth * 0.1
        );
        
        const spineMaterial = new THREE.MeshPhongMaterial({
            color: 0x0a0502,
            shininess: 20
        });
        
        const spine = new THREE.Mesh(spineGeometry, spineMaterial);
        spine.position.set(-this.bookWidth * 0.5, 0, 0);
        spine.rotation.y = Math.PI / 2;
        spine.castShadow = true;
        
        this.bookGroup.add(spine);
    }

    private createDecorations(): void {
        if (!this.cover || !this.bookGroup) return;
        
        // Create 3D cross
        const crossGroup = new THREE.Group();
        
        // Vertical beam
        const verticalGeometry = new THREE.BoxGeometry(0.2, 1.2, 0.1);
        const verticalMaterial = new THREE.MeshPhongMaterial({
            color: 0xffd700,
            shininess: 100,
            specular: 0xffffff
        });
        const vertical = new THREE.Mesh(verticalGeometry, verticalMaterial);
        
        // Horizontal beam
        const horizontalGeometry = new THREE.BoxGeometry(0.8, 0.2, 0.1);
        const horizontal = new THREE.Mesh(horizontalGeometry, verticalMaterial);
        horizontal.position.y = 0.2;
        
        crossGroup.add(vertical, horizontal);
        crossGroup.position.set(0.4, 0.5, this.bookDepth * 0.26);
        crossGroup.rotation.y = Math.PI / 2;
        
        this.cover.add(crossGroup);
        
        // Create title text placeholder
        const titleGeometry = new THREE.BoxGeometry(1.5, 0.3, 0.05);
        const titleMaterial = new THREE.MeshPhongMaterial({
            color: 0xffd700,
            shininess: 100,
            emissive: 0x222200,
            emissiveIntensity: 0.2
        });
        const title = new THREE.Mesh(titleGeometry, titleMaterial);
        title.position.set(0.4, -1, this.bookDepth * 0.26);
        title.rotation.y = Math.PI / 2;
        
        this.cover.add(title);
    }

    /* ---------------- ANIMATION ---------------- */
    private animate(): void {
        this.animationFrameId = requestAnimationFrame(() => this.animate());
        
        // Update time for floating animation
        this.animationTime += 0.02;
        
        // Floating animation when not open
        if (!this.isOpen && this.bookGroup) {
            const floatOffset = Math.sin(this.animationTime * this.floatSpeed) * this.floatHeight;
            this.bookGroup.position.y = 2 + floatOffset;
        }
        
        // Smooth cover rotation
        if (Math.abs(this.coverRotation - this.targetCoverRotation) > 0.01 && this.cover) {
            this.coverRotation += (this.targetCoverRotation - this.coverRotation) * 0.1;
            this.cover.rotation.y = this.coverRotation;
        }
        
        // Render scene
        if (this.scene && this.camera && this.renderer) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    /* ---------------- INTERACTION ---------------- */
    private addEventListeners(): void {
        // Mouse enter
        this.container.addEventListener('mouseenter', this.openBookBound);
        
        // Mouse leave
        this.container.addEventListener('mouseleave', this.closeBookBound);
        
        // Window resize
        window.addEventListener('resize', this.onWindowResizeBound);
        
        // Click for page turn
        this.container.addEventListener('click', this.onBookClickBound);
    }

    private openBook(): void {
        if (this.isOpen || this.isAnimating) return;
        
        this.isOpen = true;
        this.isAnimating = true;
        this.targetCoverRotation = -Math.PI * 0.4; // Open angle
        
        // Animate camera for better view
        this.animateCameraToPosition(0, 3, 6);
        
        // Delay to allow animation to complete
        setTimeout(() => {
            this.isAnimating = false;
        }, 600);
    }

    private closeBook(): void {
        if (!this.isOpen || this.isAnimating) return;
        
        this.isOpen = false;
        this.isAnimating = true;
        this.targetCoverRotation = 0;
        
        // Return camera to original position
        this.animateCameraToPosition(0, 2, 10);
        
        setTimeout(() => {
            this.isAnimating = false;
        }, 600);
    }

    private animateCameraToPosition(x: number, y: number, z: number): void {
        if (!this.camera) return;
        
        const startPos = this.camera.position.clone();
        const targetPos = new THREE.Vector3(x, y, z);
        const duration = 600;
        const startTime = Date.now();
        
        const animateCamera = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeProgress = this.easeInOutCubic(progress);
            
            this.camera!.position.lerpVectors(startPos, targetPos, easeProgress);
            this.camera!.lookAt(0, 0, 0);
            
            if (progress < 1) {
                requestAnimationFrame(animateCamera);
            }
        };
        
        animateCamera();
    }

    private onBookClick(event: MouseEvent): void {
        if (!this.isOpen) return;
        
        // Calculate click position for page turning
        const rect = this.container.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        
        // Simple page turn animation based on click position
        if (x > 0 && this.pages.length > 0) {
            this.turnPage();
        }
    }

    private turnPage(): void {
        // Simple page turning animation
        const page = this.pages[0];
        if (!page || !this.bookGroup) return;
        
        const startRotation = { y: 0 };
        const targetRotation = { y: Math.PI };
        
        // Animate page turn
        this.animatePageTurn(page, startRotation, targetRotation, 1000);
        
        // Move turned page to back
        setTimeout(() => {
            this.bookGroup!.remove(page);
            this.bookGroup!.add(page);
            page.rotation.y = 0;
            page.position.z = this.bookDepth * 0.1;
            page.position.x = -0.02 * this.pages.length;
        }, 1000);
    }

    private animatePageTurn(
        page: THREE.Mesh, 
        start: { y: number }, 
        target: { y: number }, 
        duration: number
    ): void {
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeProgress = this.easeInOutCubic(progress);
            
            page.rotation.y = start.y + (target.y - start.y) * easeProgress;
            
            // Add slight curl effect
            page.position.x = -0.02 + Math.sin(page.rotation.y) * 0.1;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }

    private easeInOutCubic(t: number): number {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    private onWindowResize(): void {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;
        
        if (this.camera && this.renderer) {
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        }
    }

    /* ---------------- CLEANUP ---------------- */
    public destroy(): void {
        // Remove event listeners
        this.container.removeEventListener('mouseenter', this.openBookBound);
        this.container.removeEventListener('mouseleave', this.closeBookBound);
        window.removeEventListener('resize', this.onWindowResizeBound);
        this.container.removeEventListener('click', this.onBookClickBound);
        
        // Cancel animation frame
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        
        // Clear Three.js resources
        if (this.renderer) {
            this.renderer.dispose();
            this.renderer.forceContextLoss();
        }
        
        // Remove canvas
        if (this.container.contains(this.renderer?.domElement || null)) {
            this.container.removeChild(this.renderer!.domElement);
        }
        
        // Clear scene
        if (this.scene) {
            while(this.scene.children.length > 0) { 
                this.scene.remove(this.scene.children[0]); 
            }
        }
    }
}

// Export for module usage
export default ThreeDBible;