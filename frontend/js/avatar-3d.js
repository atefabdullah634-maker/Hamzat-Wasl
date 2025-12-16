// Three.js Avatar Controller with Custom GLB Model
class AvatarController {
    constructor(containerElement) {
        this.container = containerElement;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.avatar = null;
        this.mixer = null;
        this.currentAnimation = null;
        this.animations = {};
        this.isLoaded = false;

        this.init();
    }

    init() {
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLights();
        this.loadAvatar();
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2d3561);
        this.scene.fog = new THREE.Fog(0x2d3561, 10, 50);
    }

    setupCamera() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000); // Wide FOV for close-up
        this.camera.position.set(0, 3, 2.5); // Close and high for upper body
        this.camera.lookAt(0, 2, 0); // Look at chest level
    }

    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.container.appendChild(this.renderer.domElement);

        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        // Directional light (key light)
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(2, 3, 2);
        dirLight.castShadow = true;
        this.scene.add(dirLight);

        // Fill light
        const fillLight = new THREE.DirectionalLight(0x7799ff, 0.3);
        fillLight.position.set(-2, 1, -1);
        this.scene.add(fillLight);

        // Rim light
        const rimLight = new THREE.DirectionalLight(0xffffff, 0.4);
        rimLight.position.set(0, 2, -2);
        this.scene.add(rimLight);
    }

    loadAvatar() {
        const loader = new THREE.GLTFLoader();

        // Load the custom avatar model
        loader.load(
            'models/avatar.glb',
            (gltf) => {
                this.avatar = gltf.scene;

                // Center the model
                const box = new THREE.Box3().setFromObject(this.avatar);
                const center = box.getCenter(new THREE.Vector3());
                const size = box.getSize(new THREE.Vector3());

                // Move to center
                this.avatar.position.x = -center.x;
                this.avatar.position.y = -center.y;
                this.avatar.position.z = -center.z;

                // Scale to appropriate size
                const maxDim = Math.max(size.x, size.y, size.z);
                const scale = 3.5 / maxDim; // Moderate size
                this.avatar.scale.setScalar(scale);

                // Center in view  
                this.avatar.position.y = 0;

                // Add to scene
                this.scene.add(this.avatar);

                // Setup animations if available
                if (gltf.animations && gltf.animations.length > 0) {
                    this.mixer = new THREE.AnimationMixer(this.avatar);

                    gltf.animations.forEach((clip) => {
                        this.animations[clip.name] = this.mixer.clipAction(clip);
                    });

                    console.log('✅ Available animations:', Object.keys(this.animations));
                } else {
                    console.warn('⚠️ No animations found in model - using rotation fallback');
                }

                // Hide loading spinner
                const spinner = document.getElementById('loadingSpinner');
                if (spinner) spinner.style.display = 'none';

                this.isLoaded = true;
                window.dispatchEvent(new CustomEvent('avatarReady'));

                console.log('✅ Custom avatar loaded!');
                console.log('Scale:', this.avatar.scale);
                console.log('Size:', size);
            },
            (progress) => {
                const percent = (progress.loaded / progress.total * 100).toFixed(0);
                console.log(`Loading: ${percent}%`);
            },
            (error) => {
                console.error('❌ Error loading avatar:', error);
                const spinner = document.getElementById('loadingSpinner');
                if (spinner) {
                    spinner.innerHTML = '<p style="color: #ef4444;">فشل تحميل النموذج<br>راجع Console للتفاصيل</p>';
                }
            }
        );
    }

    playAnimation(animationName, subtitle = '') {
        if (!this.isLoaded) {
            console.warn('Avatar not loaded yet');
            return;
        }

        // Update subtitle
        if (subtitle) {
            this.updateSubtitle(subtitle);
        }

        // Check if animation exists in model
        if (this.animations[animationName]) {
            // Stop current animation
            if (this.currentAnimation) {
                this.currentAnimation.fadeOut(0.3);
            }

            // Play new animation from model
            this.currentAnimation = this.animations[animationName];
            this.currentAnimation.reset().fadeIn(0.3).play();

            console.log(`▶️ Playing model animation: ${animationName}`);
        } else {
            // No animation in model - use programmed gestures
            const gestureType = this.detectGestureType(subtitle || animationName);
            this.performSimpleGesture(gestureType);
        }
    }

    detectGestureType(text) {
        if (!text) return 'wave';
        const t = text.toLowerCase();

        if (t.includes('أهلا') || t.includes('مرحب')) return 'welcome';
        if (t.includes('اجلس') || t.includes('تفضل')) return 'sit';
        if (t.includes('انتظر') || t.includes('لحظة')) return 'wait';
        if (t.includes('شكر')) return 'thank';
        if (t.includes('نعم') || t.includes('موافق')) return 'yes';
        if (t.includes('لا') || t.includes('غير')) return 'no';
        if (t.includes('هات') || t.includes('أحضر')) return 'give';
        if (t.includes('توقيع') || t.includes('هنا')) return 'point';
        if (t.includes('ادفع') || t.includes('مبلغ') || t.includes('فلوس')) return 'money';
        if (t.includes('استلم') || t.includes('إيصال')) return 'receive';

        return 'wave';
    }

    performSimpleGesture(gestureType = 'wave') {
        if (!this.avatar) return;

        // Try to find bones for manipulation
        const bones = {};
        this.avatar.traverse((child) => {
            if (child.isBone) {
                const name = child.name.toLowerCase();
                if (name.includes('spine') || name.includes('chest')) bones.spine = child;
                if (name.includes('head')) bones.head = child;
                if (name.includes('arm') && name.includes('left')) bones.leftArm = child;
                if (name.includes('arm') && name.includes('right')) bones.rightArm = child;
                if (name.includes('hand') && name.includes('left')) bones.leftHand = child;
                if (name.includes('hand') && name.includes('right')) bones.rightHand = child;
            }
        });

        const duration = 2000;
        const startTime = Date.now();

        // Store initial rotations
        const initialRotations = {};
        Object.keys(bones).forEach(key => {
            if (bones[key]) {
                initialRotations[key] = bones[key].rotation.clone();
            }
        });

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeInOut = t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            const easedProgress = easeInOut(progress);

            switch (gestureType) {
                case 'welcome': // أهلاً بك - both arms up
                    if (bones.leftArm) bones.leftArm.rotation.z = Math.sin(easedProgress * Math.PI) * 0.8;
                    if (bones.rightArm) bones.rightArm.rotation.z = -Math.sin(easedProgress * Math.PI) * 0.8;
                    if (bones.spine) bones.spine.rotation.y = Math.sin(easedProgress * Math.PI * 2) * 0.1;
                    break;

                case 'sit': // تفضل بالجلوس - gesture downward
                    if (bones.rightArm) bones.rightArm.rotation.x = Math.sin(easedProgress * Math.PI) * 0.5;
                    if (bones.head) bones.head.rotation.x = Math.sin(easedProgress * Math.PI) * 0.2;
                    break;

                case 'wait': // انتظر - hand up
                    if (bones.rightArm) {
                        bones.rightArm.rotation.z = -Math.sin(easedProgress * Math.PI) * 0.6;
                        bones.rightArm.rotation.x = Math.sin(easedProgress * Math.PI) * 0.3;
                    }
                    break;

                case 'thank': // شكراً - bow
                    if (bones.spine) bones.spine.rotation.x = Math.sin(easedProgress * Math.PI) * 0.3;
                    if (bones.head) bones.head.rotation.x = Math.sin(easedProgress * Math.PI) * 0.2;
                    if (bones.rightArm) bones.rightArm.rotation.z = -Math.sin(easedProgress * Math.PI) * 0.4;
                    break;

                case 'yes': // نعم - nod
                    if (bones.head) bones.head.rotation.x = Math.sin(easedProgress * Math.PI * 3) * 0.3;
                    break;

                case 'no': // لا - shake head
                    if (bones.head) bones.head.rotation.y = Math.sin(easedProgress * Math.PI * 3) * 0.4;
                    break;

                case 'give': // هات - extend arm
                    if (bones.rightArm) {
                        bones.rightArm.rotation.x = -Math.sin(easedProgress * Math.PI) * 0.6;
                        bones.rightArm.rotation.z = -Math.sin(easedProgress * Math.PI) * 0.3;
                    }
                    break;

                case 'point': // التوقيع هنا - point
                    if (bones.rightArm) {
                        bones.rightArm.rotation.x = -Math.sin(easedProgress * Math.PI) * 0.7;
                    }
                    if (bones.rightHand) bones.rightHand.rotation.x = Math.sin(easedProgress * Math.PI) * 0.5;
                    break;

                case 'money': // ادفع - counting gesture
                    if (bones.rightArm) bones.rightArm.rotation.z = -0.3 + Math.sin(easedProgress * Math.PI * 4) * 0.2;
                    if (bones.rightHand) bones.rightHand.rotation.y = Math.sin(easedProgress * Math.PI * 4) * 0.3;
                    break;

                case 'receive': // استلم - pulling gesture
                    if (bones.leftArm) bones.leftArm.rotation.x = -Math.sin(easedProgress * Math.PI) * 0.4;
                    if (bones.rightArm) bones.rightArm.rotation.x = -Math.sin(easedProgress * Math.PI) * 0.4;
                    break;

                default: // wave
                    if (bones.rightArm) bones.rightArm.rotation.z = -Math.sin(easedProgress * Math.PI * 2) * 0.5;
                    if (bones.leftArm) bones.leftArm.rotation.z = Math.sin(easedProgress * Math.PI * 2) * 0.5;
                    // Fallback to whole model rotation if no bones
                    if (Object.keys(bones).length === 0) {
                        this.avatar.rotation.y = Math.sin(easedProgress * Math.PI * 2) * 0.3;
                    }
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Reset to initial
                Object.keys(initialRotations).forEach(key => {
                    if (bones[key]) {
                        bones[key].rotation.copy(initialRotations[key]);
                    }
                });
                if (Object.keys(bones).length === 0) {
                    this.avatar.rotation.y = 0;
                }
            }
        };

        animate();
        console.log(`🎭 Performing gesture: ${gestureType}`);
    }

    updateSubtitle(text) {
        const subtitleElement = document.getElementById('subtitleText');
        if (subtitleElement) {
            subtitleElement.textContent = text;
        }
    }

    onWindowResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Update animations
        if (this.mixer) {
            this.mixer.update(0.016);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Export globally
window.AvatarController = AvatarController;
