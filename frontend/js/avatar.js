// Three.js Avatar System - Implementing Pre-loading strategy as suggested
class AvatarController {
    constructor(containerElement) {
        this.container = containerElement;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.avatar = null;
        this.mixer = null;
        this.currentAnimation = null;
        this.animationCache = {}; // Cache for pre-loaded animations
        this.isLoaded = false;

        this.init();
    }

    init() {
        // Setup Three.js scene
        this.setupScene();
        this.setupCamera();
        this.setupRenderer();
        this.setupLights();

        // Load avatar model
        this.loadAvatar();

        // Start render loop
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x2d3561);

        // Add fog for depth
        this.scene.fog = new THREE.Fog(0x2d3561, 10, 50);
    }

    setupCamera() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
        this.camera.position.set(0, 1.6, 3);
        this.camera.lookAt(0, 1.5, 0);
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

        // Handle window resize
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

        // Load placeholder avatar
        // In production, replace with actual sign language avatar
        this.createPlaceholderAvatar();
    }

    createPlaceholderAvatar() {
        // Create a simple humanoid figure as placeholder
        const group = new THREE.Group();

        // Body
        const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1, 32);
        const bodyMaterial = new THREE.MeshPhongMaterial({ color: 0x667eea });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1;
        group.add(body);

        // Head
        const headGeometry = new THREE.SphereGeometry(0.25, 32, 32);
        const headMaterial = new THREE.MeshPhongMaterial({ color: 0xffdbac });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.75;
        group.add(head);

        // Arms (will be used for sign language gestures)
        const armGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.7, 16);
        const armMaterial = new THREE.MeshPhongMaterial({ color: 0xffdbac });

        const leftArm = new THREE.Mesh(armGeometry, armMaterial);
        leftArm.position.set(-0.4, 1.2, 0);
        leftArm.rotation.z = -0.3;
        group.add(leftArm);

        const rightArm = new THREE.Mesh(armGeometry, armMaterial);
        rightArm.position.set(0.4, 1.2, 0);
        rightArm.rotation.z = 0.3;
        group.add(rightArm);

        // Hands
        const handGeometry = new THREE.SphereGeometry(0.12, 16, 16);
        const handMaterial = new THREE.MeshPhongMaterial({ color: 0xffdbac });

        const leftHand = new THREE.Mesh(handGeometry, handMaterial);
        leftHand.position.set(-0.5, 0.8, 0);
        group.add(leftHand);

        const rightHand = new THREE.Mesh(handGeometry, handMaterial);
        rightHand.position.set(0.5, 0.8, 0);
        group.add(rightHand);

        this.avatar = group;
        this.scene.add(group);

        // Hide loading spinner
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) spinner.style.display = 'none';

        this.isLoaded = true;

        // Dispatch ready event
        window.dispatchEvent(new CustomEvent('avatarReady'));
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

        // Select animation based on phrase content
        const animationType = this.getAnimationType(subtitle);
        this.performGesture(animationType);

        console.log(`Playing animation: ${animationName} (Type: ${animationType})`);
    }

    getAnimationType(text) {
        // Determine gesture type based on Arabic text
        if (!text) return 'wave';

        const lowerText = text.toLowerCase();

        // Welcome gestures
        if (lowerText.includes('أهلا') || lowerText.includes('مرحب')) {
            return 'welcome';
        }
        // Sit down
        if (lowerText.includes('اجلس') || lowerText.includes('تفضل')) {
            return 'sit';
        }
        // Wait
        if (lowerText.includes('انتظر') || lowerText.includes('لحظة')) {
            return 'wait';
        }
        // Thank you
        if (lowerText.includes('شكر')) {
            return 'thank';
        }
        // Yes
        if (lowerText.includes('نعم') || lowerText.includes('موافق')) {
            return 'yes';
        }
        // No
        if (lowerText.includes('لا') || lowerText.includes('غير موافق')) {
            return 'no';
        }
        // Give/bring
        if (lowerText.includes('هات') || lowerText.includes('أحضر')) {
            return 'give';
        }
        // Sign/point here
        if (lowerText.includes('توقيع') || lowerText.includes('هنا')) {
            return 'point';
        }
        // Money/payment
        if (lowerText.includes('ادفع') || lowerText.includes('فلوس') || lowerText.includes('مبلغ')) {
            return 'money';
        }
        // Receive
        if (lowerText.includes('استلم') || lowerText.includes('خذ')) {
            return 'receive';
        }

        // Default wave
        return 'wave';
    }

    performGesture(type = 'wave') {
        if (!this.avatar) return;

        const duration = 2500;
        const startTime = Date.now();
        const leftArm = this.avatar.children[2];
        const rightArm = this.avatar.children[3];
        const leftHand = this.avatar.children[4];
        const rightHand = this.avatar.children[5];

        // Store initial positions
        const initialLeftArmZ = -0.3;
        const initialRightArmZ = 0.3;
        const initialArmY = 1.2;
        const initialHandY = 0.8;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeInOut = t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            const easedProgress = easeInOut(progress);

            // Different gestures based on type
            switch (type) {
                case 'welcome':
                    // Both arms up and open
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 - Math.sin(easedProgress * Math.PI) * 0.8;
                        rightArm.position.y = initialArmY + Math.sin(easedProgress * Math.PI) * 0.3;
                    }
                    if (leftArm) {
                        leftArm.rotation.z = -0.3 + Math.sin(easedProgress * Math.PI) * 0.8;
                        leftArm.position.y = initialArmY + Math.sin(easedProgress * Math.PI) * 0.3;
                    }
                    if (rightHand) rightHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI * 2) * 0.2;
                    if (leftHand) leftHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI * 2) * 0.2;
                    break;

                case 'sit':
                    // Downward motion
                    if (rightArm) {
                        rightArm.rotation.z = 0.3;
                        rightArm.position.y = initialArmY - Math.sin(easedProgress * Math.PI) * 0.2;
                    }
                    if (leftArm) {
                        leftArm.rotation.z = -0.3;
                        leftArm.position.y = initialArmY - Math.sin(easedProgress * Math.PI) * 0.2;
                    }
                    if (rightHand) rightHand.position.y = initialHandY - Math.sin(easedProgress * Math.PI) * 0.25;
                    if (leftHand) leftHand.position.y = initialHandY - Math.sin(easedProgress * Math.PI) * 0.25;
                    break;

                case 'wait':
                    // Palm up gesture
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI * 1.5) * 0.3;
                        rightArm.position.y = initialArmY + 0.1;
                    }
                    if (rightHand) {
                        rightHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI * 1.5) * 0.15;
                    }
                    break;

                case 'thank':
                    // Bow motion
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI) * 0.5;
                        rightArm.position.y = initialArmY + Math.sin(easedProgress * Math.PI) * 0.2;
                    }
                    if (rightHand) {
                        rightHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI) * 0.3;
                    }
                    break;

                case 'yes':
                    // Nod motion with hands
                    if (rightArm && leftArm) {
                        const upDown = Math.sin(easedProgress * Math.PI * 3) * 0.15;
                        rightArm.position.y = initialArmY + upDown;
                        leftArm.position.y = initialArmY + upDown;
                    }
                    break;

                case 'no':
                    // Side to side motion
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI * 3) * 0.4;
                    }
                    if (leftArm) {
                        leftArm.rotation.z = -0.3 - Math.sin(easedProgress * Math.PI * 3) * 0.4;
                    }
                    break;

                case 'give':
                    // Forward extending motion
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 - Math.sin(easedProgress * Math.PI) * 0.6;
                        rightArm.position.y = initialArmY + Math.sin(easedProgress * Math.PI) * 0.15;
                    }
                    if (rightHand) {
                        rightHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI) * 0.25;
                        rightHand.position.set(
                            0.5 + Math.sin(easedProgress * Math.PI) * 0.1,
                            initialHandY + Math.sin(easedProgress * Math.PI) * 0.25,
                            Math.sin(easedProgress * Math.PI) * 0.15
                        );
                    }
                    break;

                case 'point':
                    // Pointing gesture
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 - easedProgress * 0.5;
                        rightArm.position.y = initialArmY + easedProgress * 0.2;
                    }
                    if (rightHand) {
                        rightHand.position.y = initialHandY + easedProgress * 0.3;
                    }
                    break;

                case 'money':
                    // Counting money motion
                    if (rightArm && rightHand) {
                        rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI * 4) * 0.2;
                        rightHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI * 4) * 0.1;
                    }
                    break;

                case 'receive':
                    // Pulling toward self
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI) * 0.5;
                    }
                    if (rightHand) {
                        rightHand.position.set(
                            0.5 - Math.sin(easedProgress * Math.PI) * 0.1,
                            initialHandY,
                            -Math.sin(easedProgress * Math.PI) * 0.1
                        );
                    }
                    break;

                default: // 'wave'
                    // Standard wave motion
                    if (rightArm) {
                        rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI * 2) * 0.7;
                        rightArm.position.y = initialArmY + Math.sin(easedProgress * Math.PI) * 0.15;
                    }
                    if (leftArm) {
                        leftArm.rotation.z = -0.3 - Math.sin(easedProgress * Math.PI * 2) * 0.7;
                        leftArm.position.y = initialArmY + Math.sin(easedProgress * Math.PI) * 0.15;
                    }
                    if (rightHand) rightHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI * 3) * 0.2;
                    if (leftHand) leftHand.position.y = initialHandY + Math.sin(easedProgress * Math.PI * 3) * 0.2;
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Reset to neutral
                if (rightArm) {
                    rightArm.rotation.z = initialRightArmZ;
                    rightArm.position.y = initialArmY;
                }
                if (leftArm) {
                    leftArm.rotation.z = initialLeftArmZ;
                    leftArm.position.y = initialArmY;
                }
                if (rightHand) rightHand.position.set(0.5, initialHandY, 0);
                if (leftHand) leftHand.position.set(-0.5, initialHandY, 0);
            }
        };

        animate();
    }

    performWaveGesture() {
        // Enhanced animation demonstration with both arms
        if (!this.avatar) return;

        const duration = 2500; // 2.5 seconds
        const startTime = Date.now();

        const leftArm = this.avatar.children[2]; // Left arm
        const rightArm = this.avatar.children[3]; // Right arm
        const leftHand = this.avatar.children[4]; // Left hand
        const rightHand = this.avatar.children[5]; // Right hand

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Smooth easing function
            const easeInOut = t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            const easedProgress = easeInOut(progress);

            // Animate both arms (sign language gesture)
            if (rightArm) {
                rightArm.rotation.z = 0.3 + Math.sin(easedProgress * Math.PI * 2) * 0.6;
                rightArm.position.y = 1.2 + Math.sin(easedProgress * Math.PI) * 0.1;
            }

            if (leftArm) {
                leftArm.rotation.z = -0.3 - Math.sin(easedProgress * Math.PI * 2) * 0.6;
                leftArm.position.y = 1.2 + Math.sin(easedProgress * Math.PI) * 0.1;
            }

            // Animate hands
            if (rightHand) {
                rightHand.position.y = 0.8 + Math.sin(easedProgress * Math.PI * 2) * 0.15;
            }

            if (leftHand) {
                leftHand.position.y = 0.8 + Math.sin(easedProgress * Math.PI * 2) * 0.15;
            }

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Reset to neutral position
                if (rightArm) {
                    rightArm.rotation.z = 0.3;
                    rightArm.position.y = 1.2;
                }
                if (leftArm) {
                    leftArm.rotation.z = -0.3;
                    leftArm.position.y = 1.2;
                }
                if (rightHand) rightHand.position.y = 0.8;
                if (leftHand) leftHand.position.y = 0.8;
            }
        };

        animate();
    }

    updateSubtitle(text) {
        const subtitleElement = document.getElementById('subtitleText');
        if (subtitleElement) {
            subtitleElement.textContent = text;

            // Add pulse animation
            subtitleElement.style.animation = 'none';
            setTimeout(() => {
                subtitleElement.style.animation = 'pulse 0.5s ease';
            }, 10);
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

        // Update mixer if exists
        if (this.mixer) {
            this.mixer.update(0.016);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Export globally
window.AvatarController = AvatarController;
