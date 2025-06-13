// tests/utils/mathHelpers.matrix.test.ts
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
// Update the import path if the file is actually in 'src/utils/mathHelpers.ts'
import { MathHelpers } from '../../src/utils/mathHelpers';

describe('MathHelpers - Matrix Operations', () => {
    describe('decomposeMatrix', () => {
        it('should decompose identity matrix correctly', () => {
            const matrix = new THREE.Matrix4();
            const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(position.x).toBeCloseTo(0, 5);
            expect(position.y).toBeCloseTo(0, 5);
            expect(position.z).toBeCloseTo(0, 5);
            
            expect(rotation.x).toBeCloseTo(0, 5);
            expect(rotation.y).toBeCloseTo(0, 5);
            expect(rotation.z).toBeCloseTo(0, 5);
            expect(rotation.w).toBeCloseTo(1, 5);
            
            expect(scale.x).toBeCloseTo(1, 5);
            expect(scale.y).toBeCloseTo(1, 5);
            expect(scale.z).toBeCloseTo(1, 5);
        });

        it('should decompose translation matrix', () => {
            const matrix = new THREE.Matrix4();
            matrix.makeTranslation(5, 3, -2);
            
            const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(position.x).toBeCloseTo(5, 5);
            expect(position.y).toBeCloseTo(3, 5);
            expect(position.z).toBeCloseTo(-2, 5);
            
            expect(rotation.w).toBeCloseTo(1, 5);
            expect(scale.x).toBeCloseTo(1, 5);
            expect(scale.y).toBeCloseTo(1, 5);
            expect(scale.z).toBeCloseTo(1, 5);
        });

        it('should decompose rotation matrix', () => {
            const matrix = new THREE.Matrix4();
            matrix.makeRotationX(Math.PI / 2);
            
            const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(position.lengthSq()).toBeCloseTo(0, 5);
            expect(rotation.x).toBeCloseTo(Math.sqrt(2) / 2, 4);
            expect(rotation.w).toBeCloseTo(Math.sqrt(2) / 2, 4);
            expect(scale.x).toBeCloseTo(1, 5);
            expect(scale.y).toBeCloseTo(1, 5);
            expect(scale.z).toBeCloseTo(1, 5);
        });

        it('should decompose scale matrix', () => {
            const matrix = new THREE.Matrix4();
            matrix.makeScale(2, 3, 0.5);
            
            const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(position.lengthSq()).toBeCloseTo(0, 5);
            expect(rotation.w).toBeCloseTo(1, 5);
            expect(scale.x).toBeCloseTo(2, 5);
            expect(scale.y).toBeCloseTo(3, 5);
            expect(scale.z).toBeCloseTo(0.5, 5);
        });

        it('should decompose complex transformation matrix', () => {
            const originalPos = new THREE.Vector3(1, 2, 3);
            const originalRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 1, -0.3));
            const originalScale = new THREE.Vector3(1.5, 2, 0.8);
            
            const matrix = new THREE.Matrix4();
            matrix.compose(originalPos, originalRot, originalScale);
            
            const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(position.x).toBeCloseTo(originalPos.x, 4);
            expect(position.y).toBeCloseTo(originalPos.y, 4);
            expect(position.z).toBeCloseTo(originalPos.z, 4);
            
            expect(rotation.x).toBeCloseTo(originalRot.x, 4);
            expect(rotation.y).toBeCloseTo(originalRot.y, 4);
            expect(rotation.z).toBeCloseTo(originalRot.z, 4);
            expect(rotation.w).toBeCloseTo(originalRot.w, 4);
            
            expect(scale.x).toBeCloseTo(originalScale.x, 4);
            expect(scale.y).toBeCloseTo(originalScale.y, 4);
            expect(scale.z).toBeCloseTo(originalScale.z, 4);
        });
    });

    describe('composeMatrix', () => {
        it('should compose identity transformation', () => {
            const position = new THREE.Vector3(0, 0, 0);
            const rotation = new THREE.Quaternion(0, 0, 0, 1);
            const scale = new THREE.Vector3(1, 1, 1);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const identity = new THREE.Matrix4();
            
            expect(matrix.equals(identity)).toBe(true);
        });

        it('should compose translation transformation', () => {
            const position = new THREE.Vector3(5, 3, -2);
            const rotation = new THREE.Quaternion(0, 0, 0, 1);
            const scale = new THREE.Vector3(1, 1, 1);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const expectedMatrix = new THREE.Matrix4();
            expectedMatrix.makeTranslation(5, 3, -2);
            
            expect(matrix.equals(expectedMatrix)).toBe(true);
        });

        it('should compose rotation transformation', () => {
            const position = new THREE.Vector3(0, 0, 0);
            const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
            const scale = new THREE.Vector3(1, 1, 1);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const expectedMatrix = new THREE.Matrix4();
            expectedMatrix.makeRotationX(Math.PI / 2);
            
            // Compare individual elements due to floating point precision
            for (let i = 0; i < 16; i++) {
                expect(matrix.elements[i]).toBeCloseTo(expectedMatrix.elements[i], 4);
            }
        });

        it('should compose scale transformation', () => {
            const position = new THREE.Vector3(0, 0, 0);
            const rotation = new THREE.Quaternion(0, 0, 0, 1);
            const scale = new THREE.Vector3(2, 3, 0.5);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const expectedMatrix = new THREE.Matrix4();
            expectedMatrix.makeScale(2, 3, 0.5);
            
            expect(matrix.equals(expectedMatrix)).toBe(true);
        });

        it('should round-trip with decompose', () => {
            const originalPos = new THREE.Vector3(1, 2, 3);
            const originalRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5, 1, -0.3));
            const originalScale = new THREE.Vector3(1.5, 2, 0.8);
            
            const matrix = MathHelpers.composeMatrix(originalPos, originalRot, originalScale);
            const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(position.distanceTo(originalPos)).toBeLessThan(0.0001);
            expect(Math.abs(rotation.dot(originalRot))).toBeGreaterThan(0.9999);
            expect(scale.distanceTo(originalScale)).toBeLessThan(0.0001);
        });
    });

    describe('Matrix composition and decomposition edge cases', () => {
        it('should handle negative scales', () => {
            const position = new THREE.Vector3(1, 2, 3);
            const rotation = new THREE.Quaternion(0, 0, 0, 1);
            const scale = new THREE.Vector3(-1, 2, -0.5);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const { position: pos, rotation: rot, scale: scl } = MathHelpers.decomposeMatrix(matrix);
            
            expect(pos.distanceTo(position)).toBeLessThan(0.0001);
            expect(Math.abs(scl.x)).toBeCloseTo(1, 4);
            expect(scl.y).toBeCloseTo(2, 4);
            expect(Math.abs(scl.z)).toBeCloseTo(0.5, 4);
        });

        it('should handle very small scales', () => {
            const position = new THREE.Vector3(0, 0, 0);
            const rotation = new THREE.Quaternion(0, 0, 0, 1);
            const scale = new THREE.Vector3(0.001, 0.001, 0.001);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const { scale: decomposedScale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(decomposedScale.x).toBeCloseTo(0.001, 5);
            expect(decomposedScale.y).toBeCloseTo(0.001, 5);
            expect(decomposedScale.z).toBeCloseTo(0.001, 5);
        });

        it('should handle large scales', () => {
            const position = new THREE.Vector3(0, 0, 0);
            const rotation = new THREE.Quaternion(0, 0, 0, 1);
            const scale = new THREE.Vector3(1000, 1000, 1000);
            
            const matrix = MathHelpers.composeMatrix(position, rotation, scale);
            const { scale: decomposedScale } = MathHelpers.decomposeMatrix(matrix);
            
            expect(decomposedScale.x).toBeCloseTo(1000, 3);
            expect(decomposedScale.y).toBeCloseTo(1000, 3);
            expect(decomposedScale.z).toBeCloseTo(1000, 3);
        });
    });
});