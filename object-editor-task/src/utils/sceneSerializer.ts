// src/utils/sceneSerializer.ts
import * as THREE from 'three';
import { createShape } from './shapeFactory';

export interface SerializedObject {
    type: 'cube' | 'sphere' | 'cone';
    position: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
    color: number;
}

export interface SerializedScene {
    version: string;
    timestamp: string;
    objects: SerializedObject[];
}

export class SceneSerializer {
    static serialize(scene: THREE.Scene): string {
        const sceneData: SerializedScene = {
            version: "1.0",
            timestamp: new Date().toISOString(),
            objects: []
        };

        console.log("SCENE CHILDREN COUNT:", scene.children.length);

        // Use scene.children instead of traverse to avoid nested children
        scene.children.forEach((child) => {
            console.log("Direct child:", child.type, child.name || 'unnamed');
            
            // Only process direct children that are meshes with user shapes
            if (child instanceof THREE.Mesh && 
                (child.geometry instanceof THREE.BoxGeometry ||
                 child.geometry instanceof THREE.SphereGeometry ||
                 child.geometry instanceof THREE.ConeGeometry) &&
                // Exclude gizmo elements and system objects
                !child.name.startsWith('gizmo-') &&
                child.type === 'Mesh' &&
                // Make sure it's not part of a gizmo group
                (!child.parent || child.parent.type !== 'Group')) {
                
                // Detect shape type from geometry
                let shapeType: 'cube' | 'sphere' | 'cone' | null = null;
                
                if (child.geometry instanceof THREE.BoxGeometry) {
                    shapeType = 'cube';
                } else if (child.geometry instanceof THREE.SphereGeometry) {
                    shapeType = 'sphere';
                } else if (child.geometry instanceof THREE.ConeGeometry) {
                    shapeType = 'cone';
                }
                
                if (shapeType) {
                    console.log("Saving shape:", shapeType, child.position);
                    
                    const objectData: SerializedObject = {
                        type: shapeType,
                        position: {
                            x: child.position.x,
                            y: child.position.y,
                            z: child.position.z
                        },
                        rotation: {
                            x: child.rotation.x,
                            y: child.rotation.y,
                            z: child.rotation.z
                        },
                        scale: {
                            x: child.scale.x,
                            y: child.scale.y,
                            z: child.scale.z
                        },
                        color: (child.material as THREE.MeshStandardMaterial).color.getHex()
                    };
                    sceneData.objects.push(objectData);
                }
            }
        });

        console.log("Objects to save:", sceneData.objects.length);
        return JSON.stringify(sceneData, null, 2);
    }

    static deserialize(jsonData: string, scene: THREE.Scene): void {
        try {
            const sceneData: SerializedScene = JSON.parse(jsonData);
            
            if (!sceneData.objects || !Array.isArray(sceneData.objects)) {
                throw new Error('Invalid scene data format');
            }

            console.log("Loading objects:", sceneData.objects.length);

            // Clear existing user-created objects (only direct children that are user shapes)
            const objectsToRemove: THREE.Mesh[] = [];
            scene.children.forEach((child) => {
                if (child instanceof THREE.Mesh && 
                    (child.geometry instanceof THREE.BoxGeometry ||
                     child.geometry instanceof THREE.SphereGeometry ||
                     child.geometry instanceof THREE.ConeGeometry) &&
                    !child.name.startsWith('gizmo-') &&
                    child.type === 'Mesh') {
                    objectsToRemove.push(child);
                }
            });
            
            console.log("Removing existing objects:", objectsToRemove.length);
            
            objectsToRemove.forEach(obj => {
                scene.remove(obj);
                obj.geometry.dispose();
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(mat => mat.dispose());
                } else {
                    obj.material.dispose();
                }
            });

            // Load new objects
            sceneData.objects.forEach(objData => {
                const mesh = createShape(objData.type);
                
                mesh.position.set(objData.position.x, objData.position.y, objData.position.z);
                mesh.rotation.set(objData.rotation.x, objData.rotation.y, objData.rotation.z);
                mesh.scale.set(objData.scale.x, objData.scale.y, objData.scale.z);
                (mesh.material as THREE.MeshStandardMaterial).color.setHex(objData.color);
                
                scene.add(mesh);
                console.log("Loaded shape:", objData.type, objData.position);
            });

        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            throw new Error(`Failed to load scene: ${message}`);
        }
    }
}