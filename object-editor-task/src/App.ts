import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { createShape } from './utils/shapeFactory';
import { SceneSerializer } from './utils/sceneSerializer';
import { FileManager } from './utils/fileManager';
import { NotificationManager } from './utils/notificationManager';

export class App {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private controls: OrbitControls;

    private raycaster = new THREE.Raycaster();
    private mouse = new THREE.Vector2();
    private selectedObject: THREE.Mesh | null = null;

    private gizmo: THREE.Group = new THREE.Group();

    private dragging = false;
    private dragAxis: 'x' | 'y' | 'z' | 'xy' | 'xz' | 'yz' | null = null;
    private dragStart = new THREE.Vector3();
    private currentDragMode: 'translate' | 'scale' | 'rotate' | null = null;

    private notificationManager: NotificationManager;

    private hoveredGizmo: THREE.Object3D | null = null;
    private originalMaterials = new Map<THREE.Object3D, THREE.Material>();

    private colorPicker: HTMLInputElement;
    private widthInput: HTMLInputElement;
    private heightInput: HTMLInputElement;
    private depthInput: HTMLInputElement;
    private xAixInput: HTMLInputElement;
    private yAxisInput: HTMLInputElement;
    private zAxisInput: HTMLInputElement;
    private controlsContainer: HTMLDivElement;

    constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    this.camera.position.set(5, 5, 5);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    const light = new THREE.HemisphereLight(0xffffff, 0x444444);
    this.scene.add(light);

    const grid = new THREE.GridHelper(20, 20, 0x888888, 0x444444);
    this.scene.add(grid);

    // Event listeners
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointerdown', this.onDragStart);
    this.renderer.domElement.addEventListener('pointermove', this.onDragMove);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove); // Add this line
    this.renderer.domElement.addEventListener('pointerup', this.onDragEnd);

    this.colorPicker = document.getElementById('colorPicker') as HTMLInputElement;
    this.widthInput = document.getElementById('widthInput') as HTMLInputElement;
    this.heightInput = document.getElementById('heightInput') as HTMLInputElement;
    this.depthInput = document.getElementById('depthInput') as HTMLInputElement;
    this.xAixInput = document.getElementById('xInput') as HTMLInputElement;
    this.yAxisInput = document.getElementById('yInput') as HTMLInputElement;
    this.zAxisInput = document.getElementById('zInput') as HTMLInputElement;
    this.controlsContainer = document.getElementById('controls') as HTMLDivElement;
    this.controlsContainer.style.display = 'none';
    
    this.colorPicker.addEventListener('input', () => this.updateSelectedColor());
    this.widthInput.addEventListener('input', () => this.updateSelectedScale());
    this.heightInput.addEventListener('input', () => this.updateSelectedScale());
    this.depthInput.addEventListener('input', () => this.updateSelectedScale());
    this.xAixInput.addEventListener('input', () => this.updateSelectedScale());
    this.yAxisInput.addEventListener('input', () => this.updateSelectedScale());
    this.zAxisInput.addEventListener('input', () => this.updateSelectedScale());


    this.notificationManager = NotificationManager.getInstance();
    this.setupSaveLoadButtons();


    this.animate();
    window.addEventListener('resize', () => this.onResize(container));
    }

    private setupSaveLoadButtons(): void {
        const saveToFileBtn = document.getElementById('saveToFile');
        const saveToClipboardBtn = document.getElementById('saveToClipboard');
        const loadFromFileBtn = document.getElementById('loadFromFile');
        const loadFromClipboardBtn = document.getElementById('loadFromClipboard');

        if (saveToFileBtn) {
            saveToFileBtn.addEventListener('click', () => this.saveToFile());
        }

        if (saveToClipboardBtn) {
            saveToClipboardBtn.addEventListener('click', () => this.saveToClipboard());
        }

        if (loadFromFileBtn) {
            loadFromFileBtn.addEventListener('click', () => this.loadFromFile());
        }

        if (loadFromClipboardBtn) {
            loadFromClipboardBtn.addEventListener('click', () => this.loadFromClipboard());
        }
    }

    // Save/Load Methods
    private saveToFile(): void {
        try {
            console.log(this.scene);
            
            const sceneJson = SceneSerializer.serialize(this.scene);
            console.log(sceneJson);
            
            FileManager.saveToFile(sceneJson);
            this.notificationManager.success('Scene saved to file!');
        } catch (error) {
            console.error('Error saving to file:', error);
            this.notificationManager.error('Failed to save scene to file');
        }
    }

    private async saveToClipboard(): Promise<void> {
        try {
            const sceneJson = SceneSerializer.serialize(this.scene);
            await FileManager.saveToClipboard(sceneJson);
            this.notificationManager.success('Scene copied to clipboard!');
        } catch (error) {
            console.error('Error saving to clipboard:', error);
            this.notificationManager.error('Failed to copy scene to clipboard');
        }
    }

    private async loadFromFile(): Promise<void> {
        try {
            const jsonData = await FileManager.loadFromFile();
            this.deselectObject(); // Deselect current object before loading
            console.log(jsonData);
            
            SceneSerializer.deserialize(jsonData, this.scene);
            
            // Count loaded objects
            let objectCount = 0;
            this.scene.traverse((child) => {
                if (child instanceof THREE.Mesh && child.userData.shapeType) {
                    objectCount++;
                }
            });
            
            this.notificationManager.success(`Loaded ${objectCount} objects from file!`);
        } catch (error) {
            console.error('Error loading from file:', error);
            this.notificationManager.error('Failed to load scene from file');
        }
    }

    private async loadFromClipboard(): Promise<void> {
        try {
            const jsonData = await FileManager.loadFromClipboard();
            this.deselectObject(); // Deselect current object before loading
            SceneSerializer.deserialize(jsonData, this.scene);
            
            // Count loaded objects
            let objectCount = 0;
            this.scene.traverse((child) => {
                if (child instanceof THREE.Mesh && child.userData.shapeType) {
                    objectCount++;
                }
            });
            
            this.notificationManager.success(`Loaded ${objectCount} objects from clipboard!`);
        } catch (error) {
            console.error('Error loading from clipboard:', error);
            this.notificationManager.error('Failed to load scene from clipboard');
        }
    }

    private updateSelectedColor() {
        if (!this.selectedObject) return;
        const color = new THREE.Color(this.colorPicker.value);
        if (this.selectedObject.material instanceof THREE.MeshStandardMaterial) {
            this.selectedObject.material.color = color;
            this.selectedObject.material.needsUpdate = true;
        }
    }

    private updateSelectedScale() {
        if (!this.selectedObject) return;
        const w = parseFloat(this.widthInput.value);
        const h = parseFloat(this.heightInput.value);
        const d = parseFloat(this.depthInput.value);

        const x = parseFloat(this.xAixInput.value);
        const y = parseFloat(this.yAxisInput.value);
        const z = parseFloat(this.zAxisInput.value);

        if (!isNaN(w) && !isNaN(h) && !isNaN(d)) {
            this.selectedObject.scale.set(w, h, d);
        }

        if (!isNaN(x) && !isNaN(y) && !isNaN(z)) {
            this.selectedObject.position.set(x, y, z);
            this.gizmo.position.copy(this.selectedObject.position);
        }
    }

    private selectObject(object: THREE.Mesh) {
        if (this.selectedObject === object) return;

        this.deselectObject();
        this.selectedObject = object;
        
        this.controlsContainer.style.display = 'block';

        this.addTransformGizmo(object);
        
        if (object.material instanceof THREE.MeshStandardMaterial) {
            this.colorPicker.value = `#${object.material.color.getHexString()}`;
        }

        this.widthInput.value = object.scale.x.toFixed(2);
        this.heightInput.value = object.scale.y.toFixed(2);
        this.depthInput.value = object.scale.z.toFixed(2);
        this.xAixInput.value = object.position.x.toFixed(2);
        this.yAxisInput.value = object.position.y.toFixed(2);
        this.zAxisInput.value = object.position.z.toFixed(2);
    }

    private deselectObject() {
        if (this.selectedObject && this.selectedObject.material instanceof THREE.MeshStandardMaterial) {
            this.selectedObject.material.emissive.set(0x000000);
        }
        this.selectedObject = null;
        
        this.controlsContainer.style.display = 'none';


        this.scene.remove(this.gizmo);
        this.gizmo.clear();
    }

   private addTransformGizmo(target: THREE.Object3D) {
    this.gizmo.clear();
    this.originalMaterials.clear();

    const arrowLength = 1.5;
    const arrowHeadLength = 0.4;
    const arrowHeadWidth = 0.2;

    const makePlane = (normal: THREE.Vector3, color: number, name: string) => {
        const planeGeom = new THREE.PlaneGeometry(0.5, 0.5); // Made smaller for better visibility
        const planeMat = new THREE.MeshBasicMaterial({
            color,
            opacity: 0.3,
            transparent: true,
            side: THREE.DoubleSide,
            depthTest: false,
        });
        const plane = new THREE.Mesh(planeGeom, planeMat);
        plane.name = name;

        if (normal.equals(new THREE.Vector3(1, 0, 0))) plane.rotateY(Math.PI / 2);     
        if (normal.equals(new THREE.Vector3(0, 1, 0))) plane.rotateX(-Math.PI / 2);    

        // Position planes slightly away from center for better grabbing
        if (name === 'gizmo-xy') plane.position.set(0.5, 0.5, 0);
        if (name === 'gizmo-yz') plane.position.set(0, 0.5, 0.5);
        if (name === 'gizmo-xz') plane.position.set(0.5, 0, 0.5);
        
        this.originalMaterials.set(plane, planeMat.clone());
        return plane;
    };

    const makeScaleHandle = (dir: THREE.Vector3, color: number, name: string) => {
        const geometry = new THREE.BoxGeometry(0.15, 0.15, 0.15);
        const material = new THREE.MeshBasicMaterial({ 
            color, 
            depthTest: false,
            transparent: true,
            opacity: 0.8
        });
        const cube = new THREE.Mesh(geometry, material);
        cube.position.copy(dir.clone().multiplyScalar(1.8)); // Moved further out
        cube.name = name;
        
        this.originalMaterials.set(cube, material.clone());
        return cube;
    };

    const makeRotationRing = (axis: 'x' | 'y' | 'z', color: number, name: string) => {
        const geometry = new THREE.TorusGeometry(1.8, 0.05, 8, 64); // Made thicker and larger
        const material = new THREE.MeshBasicMaterial({ 
            color, 
            transparent: true, 
            opacity: 0.7, 
            depthTest: false 
        });
        const ring = new THREE.Mesh(geometry, material);
        ring.name = name;

        if (axis === 'x') ring.rotation.y = Math.PI / 2;
        if (axis === 'z') ring.rotation.x = Math.PI / 2;

        this.originalMaterials.set(ring, material.clone());
        return ring;
    };

    // Create gizmo elements
    const rotateX = makeRotationRing('x', 0xff0000, 'gizmo-rotate-x');
    const rotateY = makeRotationRing('y', 0x00ff00, 'gizmo-rotate-y');
    const rotateZ = makeRotationRing('z', 0x0000ff, 'gizmo-rotate-z');

    const xArrow = new THREE.ArrowHelper(
        new THREE.Vector3(1, 0, 0), 
        new THREE.Vector3(), 
        arrowLength, 
        0xff0000, 
        arrowHeadLength, 
        arrowHeadWidth
    );
    const yArrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, 1, 0), 
        new THREE.Vector3(), 
        arrowLength, 
        0x00ff00, 
        arrowHeadLength, 
        arrowHeadWidth
    );
    const zArrow = new THREE.ArrowHelper(
        new THREE.Vector3(0, 0, 1), 
        new THREE.Vector3(), 
        arrowLength, 
        0x0000ff, 
        arrowHeadLength, 
        arrowHeadWidth
    );
    
    xArrow.name = 'gizmo-x';
    yArrow.name = 'gizmo-y';
    zArrow.name = 'gizmo-z';

    // Store original materials for arrows (they have children)
    this.storeArrowMaterials(xArrow);
    this.storeArrowMaterials(yArrow);
    this.storeArrowMaterials(zArrow);

    const xyPlane = makePlane(new THREE.Vector3(0, 0, 1), 0xffff00, 'gizmo-xy');
    const yzPlane = makePlane(new THREE.Vector3(1, 0, 0), 0x00ffff, 'gizmo-yz');
    const xzPlane = makePlane(new THREE.Vector3(0, 1, 0), 0xff00ff, 'gizmo-xz');

    const scaleX = makeScaleHandle(new THREE.Vector3(1, 0, 0), 0xff4444, 'gizmo-scale-x');
    const scaleY = makeScaleHandle(new THREE.Vector3(0, 1, 0), 0x44ff44, 'gizmo-scale-y');
    const scaleZ = makeScaleHandle(new THREE.Vector3(0, 0, 1), 0x4444ff, 'gizmo-scale-z');

    // Add all elements to gizmo
    this.gizmo.add(xArrow, yArrow, zArrow);
    this.gizmo.add(xyPlane, yzPlane, xzPlane);
    this.gizmo.add(scaleX, scaleY, scaleZ);
    this.gizmo.add(rotateX, rotateY, rotateZ);

    this.gizmo.position.copy(target.position);
    this.scene.add(this.gizmo);
    }

    // Helper method to store arrow materials
        private storeArrowMaterials(arrow: THREE.ArrowHelper) {
        arrow.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                this.originalMaterials.set(child, (child.material as THREE.Material).clone());
            }
        });
    }

    // Add hover detection
    private onPointerMove = (event: PointerEvent) => {
        if (this.dragging || !this.selectedObject) return;

        const bounds = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        this.mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.gizmo.children, true);

        // Reset previous hover
        if (this.hoveredGizmo) {
            this.hoveredGizmo = null;
            document.body.style.cursor = 'default';
        }

        // Check for new hover
        if (intersects.length > 0) {
            const intersected = intersects[0].object;
            const gizmoElement = this.findGizmoParent(intersected);
            
            if (gizmoElement && gizmoElement.name.startsWith('gizmo-')) {
                this.hoveredGizmo = gizmoElement;
                
                // Set appropriate cursor
                if (gizmoElement.name.includes('scale')) {
                    document.body.style.cursor = 'nwse-resize';
                } else if (gizmoElement.name.includes('rotate')) {
                    document.body.style.cursor = 'grab';
                } else {
                    document.body.style.cursor = 'move';
                }
            }
        }
    };

    // Find the parent gizmo element
    private findGizmoParent(object: THREE.Object3D): THREE.Object3D | null {
        let current = object;
        while (current && current.parent) {
            if (current.name && current.name.startsWith('gizmo-')) {
                return current;
            }
            current = current.parent;
        }
        return null;
    }

    private handleRotation(event: PointerEvent) {
        if (!this.selectedObject || !this.dragAxis) return;

        const sensitivity = 0.01;
        const deltaX = event.movementX * sensitivity;
        const deltaY = event.movementY * sensitivity;

        // Apply rotation based on axis
        if (this.dragAxis === 'x') {
            this.selectedObject.rotation.x += deltaY;
        } else if (this.dragAxis === 'y') {
            this.selectedObject.rotation.y += deltaX;
        } else if (this.dragAxis === 'z') {
            this.selectedObject.rotation.z += deltaX;
        }
    }

    private isScaleMode(): boolean {
    return this.currentDragMode === 'scale';
}

    private onDragStart = (event: PointerEvent) => {
        if (!this.selectedObject) return;

        const bounds = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        this.mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.gizmo.children, false);

        if (intersects.length > 0) {
            const name = intersects[0].object.name;
            if (name.startsWith('gizmo-')) {
                if (name.includes('scale')) {
                    this.currentDragMode = 'scale';
                    this.dragAxis = name.split('-')[2] as 'x' | 'y' | 'z';
                    this.dragging = true;
                    this.dragStart.copy(this.selectedObject.scale.clone());
                    this.controls.disconnect();
                } else if (name.includes('rotate')) {
                    this.currentDragMode = 'rotate';
                    this.dragAxis = name.split('-')[2] as 'x' | 'y' | 'z';
                    this.dragging = true;
                    this.dragStart.set(event.clientX, event.clientY, 0);
                    this.controls.disconnect();
                } else {
                    // translation logic
                    this.currentDragMode = 'translate';
                    const targetPos = this.selectedObject.position.clone();

                    if (name === 'gizmo-x') this.dragAxis = 'x';
                    else if (name === 'gizmo-y') this.dragAxis = 'y';
                    else if (name === 'gizmo-z') this.dragAxis = 'z';
                    else if (name === 'gizmo-xy') this.dragAxis = 'xy';
                    else if (name === 'gizmo-yz') this.dragAxis = 'yz';
                    else if (name === 'gizmo-xz') this.dragAxis = 'xz';

                    if (this.dragAxis) {
                        this.dragging = true;
                        this.dragStart.copy(targetPos);
                        this.controls.disconnect();
                    }
                }
            }
        }
    };

    private onDragMove = (event: PointerEvent) => {
        if (!this.dragging || !this.dragAxis || !this.selectedObject) return;

        const bounds = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        this.mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);

        const isPlaneDrag = ['xy', 'yz', 'xz'].includes(this.dragAxis);
        const isAxisDrag = ['x', 'y', 'z'].includes(this.dragAxis);
        const isScaleDrag = this.isScaleMode();
        const isRotateDrag = this.currentDragMode === 'rotate';

        if (isRotateDrag) {
            this.handleRotation(event);
            return;
        }

        if (isScaleDrag) {
            // Improved scaling with better sensitivity
            const scale = this.dragStart.clone();
            const delta = -event.movementY * 0.005; // Negative for intuitive direction

            if (this.dragAxis === 'x') {
                scale.x = Math.max(0.1, scale.x + delta);
            } else if (this.dragAxis === 'y') {
                scale.y = Math.max(0.1, scale.y + delta);
            } else if (this.dragAxis === 'z') {
                scale.z = Math.max(0.1, scale.z + delta);
            }

            this.selectedObject.scale.copy(scale);
            this.dragStart.copy(scale); // Update drag start for continuous scaling
            return;
        }

        if (isPlaneDrag) {
            const plane = new THREE.Plane();
            const pos = this.selectedObject.position;

            if (this.dragAxis === 'xy') plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), pos);
            if (this.dragAxis === 'yz') plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(1, 0, 0), pos);
            if (this.dragAxis === 'xz') plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), pos);

            const intersection = new THREE.Vector3();
            if (!this.raycaster.ray.intersectPlane(plane, intersection)) return;

            const offset = intersection.clone().sub(this.dragStart);
            const newPosition = this.dragStart.clone();

            if (this.dragAxis === 'xy') {
                newPosition.x += offset.x;
                newPosition.y += offset.y;
            } else if (this.dragAxis === 'yz') {
                newPosition.y += offset.y;
                newPosition.z += offset.z;
            } else if (this.dragAxis === 'xz') {
                newPosition.x += offset.x;
                newPosition.z += offset.z;
            }

            this.selectedObject.position.copy(newPosition);
            this.gizmo.position.copy(newPosition);
            return;
        }

        if (isAxisDrag) {
            const delta = event.movementX / 100;
            const axisVector = new THREE.Vector3(
                this.dragAxis === 'x' ? 1 : 0,
                this.dragAxis === 'y' ? 1 : 0,
                this.dragAxis === 'z' ? 1 : 0
            );

            this.selectedObject.position.addScaledVector(axisVector, delta);
            this.gizmo.position.copy(this.selectedObject.position);
        }

        this.xAixInput.value = this.selectedObject.position.x.toFixed(2);
        this.yAxisInput.value = this.selectedObject.position.y.toFixed(2);
        this.zAxisInput.value = this.selectedObject.position.z.toFixed(2);
    };

    private onDragEnd = () => {
        this.dragging = false;
        this.dragAxis = null;
        this.currentDragMode = null; // Reset the drag mode
        
        setTimeout(() => {
            this.controls.connect(this.renderer.domElement);
            this.controls.update(); 
        }, 0);
    }; 

    private onPointerDown = (event: PointerEvent) => {
        const bounds = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        this.mouse.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, false);

        const intersected = intersects.find(obj => obj.object instanceof THREE.Mesh);

        if (intersected) {
            this.selectObject(intersected.object as THREE.Mesh);
        } else {
            this.deselectObject();
        }
    };

    public addShape(type: 'cube' | 'sphere' | 'cone') {
        const shape = createShape(type);
        this.scene.add(shape);
    }

    private animate = () => {
        requestAnimationFrame(this.animate);
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    };

    private onResize(container: HTMLElement) {
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
    }
}