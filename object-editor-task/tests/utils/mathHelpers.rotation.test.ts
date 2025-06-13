// tests/utils/mathHelpers.rotation.test.ts
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
// Update the import path if the file is actually in 'src/utils/mathHelpers.ts'
import { MathHelpers } from '../../src/utils/mathHelpers';
// Or, if the file is in a different location, adjust the path accordingly.
// import { MathHelpers } from '../../../utils/mathHelpers';
// Make sure the file 'mathHelpers.ts' exists at the referenced location.

describe('MathHelpers - Quaternion and Rotation Conversions', () => {
    describe('eulerToQuaternion', () => {
        it('should convert zero rotation correctly', () => {
            const euler = new THREE.Euler(0, 0, 0);
            const quaternion = MathHelpers.eulerToQuaternion(euler);
            
            expect(quaternion.x).toBeCloseTo(0, 5);
            expect(quaternion.y).toBeCloseTo(0, 5);
            expect(quaternion.z).toBeCloseTo(0, 5);
            expect(quaternion.w).toBeCloseTo(1, 5);
        });

        it('should convert 90 degree X rotation', () => {
            const euler = new THREE.Euler(Math.PI / 2, 0, 0);
            const quaternion = MathHelpers.eulerToQuaternion(euler);
            
            expect(quaternion.x).toBeCloseTo(Math.sqrt(2) / 2, 5);
            expect(quaternion.y).toBeCloseTo(0, 5);
            expect(quaternion.z).toBeCloseTo(0, 5);
            expect(quaternion.w).toBeCloseTo(Math.sqrt(2) / 2, 5);
        });

        it('should convert 90 degree Y rotation', () => {
            const euler = new THREE.Euler(0, Math.PI / 2, 0);
            const quaternion = MathHelpers.eulerToQuaternion(euler);
            
            expect(quaternion.x).toBeCloseTo(0, 5);
            expect(quaternion.y).toBeCloseTo(Math.sqrt(2) / 2, 5);
            expect(quaternion.z).toBeCloseTo(0, 5);
            expect(quaternion.w).toBeCloseTo(Math.sqrt(2) / 2, 5);
        });

        it('should convert 90 degree Z rotation', () => {
            const euler = new THREE.Euler(0, 0, Math.PI / 2);
            const quaternion = MathHelpers.eulerToQuaternion(euler);
            
            expect(quaternion.x).toBeCloseTo(0, 5);
            expect(quaternion.y).toBeCloseTo(0, 5);
            expect(quaternion.z).toBeCloseTo(Math.sqrt(2) / 2, 5);
            expect(quaternion.w).toBeCloseTo(Math.sqrt(2) / 2, 5);
        });

        it('should handle complex rotations', () => {
            const euler = new THREE.Euler(Math.PI / 4, Math.PI / 3, Math.PI / 6);
            const quaternion = MathHelpers.eulerToQuaternion(euler);
            
            // Verify it's a unit quaternion
            const magnitude = Math.sqrt(
                quaternion.x * quaternion.x +
                quaternion.y * quaternion.y +
                quaternion.z * quaternion.z +
                quaternion.w * quaternion.w
            );
            expect(magnitude).toBeCloseTo(1, 5);
        });
    });

    describe('quaternionToEuler', () => {
        it('should convert identity quaternion to zero euler', () => {
            const quaternion = new THREE.Quaternion(0, 0, 0, 1);
            const euler = MathHelpers.quaternionToEuler(quaternion);
            
            expect(euler.x).toBeCloseTo(0, 5);
            expect(euler.y).toBeCloseTo(0, 5);
            expect(euler.z).toBeCloseTo(0, 5);
        });

        it('should round-trip conversion preserve values', () => {
            const originalEuler = new THREE.Euler(0.5, 1.2, -0.8);
            const quaternion = MathHelpers.eulerToQuaternion(originalEuler);
            const convertedEuler = MathHelpers.quaternionToEuler(quaternion);
            
            expect(convertedEuler.x).toBeCloseTo(originalEuler.x, 4);
            expect(convertedEuler.y).toBeCloseTo(originalEuler.y, 4);
            expect(convertedEuler.z).toBeCloseTo(originalEuler.z, 4);
        });

        it('should handle different euler orders', () => {
            const quaternion = new THREE.Quaternion(0.5, 0.5, 0.5, 0.5);
            
            const eulerXYZ = MathHelpers.quaternionToEuler(quaternion, 'XYZ');
            const eulerYXZ = MathHelpers.quaternionToEuler(quaternion, 'YXZ');
            
            // Different orders should give different results for the same quaternion
            expect(eulerXYZ.x).not.toBeCloseTo(eulerYXZ.x, 2);
        });
    });

    describe('degToRad and radToDeg', () => {
        it('should convert degrees to radians correctly', () => {
            expect(MathHelpers.degToRad(0)).toBe(0);
            expect(MathHelpers.degToRad(90)).toBeCloseTo(Math.PI / 2, 5);
            expect(MathHelpers.degToRad(180)).toBeCloseTo(Math.PI, 5);
            expect(MathHelpers.degToRad(360)).toBeCloseTo(2 * Math.PI, 5);
            expect(MathHelpers.degToRad(-90)).toBeCloseTo(-Math.PI / 2, 5);
        });

        it('should convert radians to degrees correctly', () => {
            expect(MathHelpers.radToDeg(0)).toBe(0);
            expect(MathHelpers.radToDeg(Math.PI / 2)).toBeCloseTo(90, 5);
            expect(MathHelpers.radToDeg(Math.PI)).toBeCloseTo(180, 5);
            expect(MathHelpers.radToDeg(2 * Math.PI)).toBeCloseTo(360, 5);
            expect(MathHelpers.radToDeg(-Math.PI / 2)).toBeCloseTo(-90, 5);
        });

        it('should round-trip conversion preserve values', () => {
            const degrees = 45.5;
            const radians = MathHelpers.degToRad(degrees);
            const backToDegrees = MathHelpers.radToDeg(radians);
            
            expect(backToDegrees).toBeCloseTo(degrees, 10);
        });
    });

    describe('normalizeAngle', () => {
        it('should keep angles in range', () => {
            expect(MathHelpers.normalizeAngle(0)).toBe(0);
            expect(MathHelpers.normalizeAngle(Math.PI)).toBeCloseTo(Math.PI, 5);
            // -π should normalize to π (since we use range (-π, π])
            expect(MathHelpers.normalizeAngle(-Math.PI)).toBeCloseTo(Math.PI, 5);
        });

        it('should normalize angles less than -π', () => {
            // -3π should normalize to π because -3π + 2π = -π, then -π + 2π = π
            expect(MathHelpers.normalizeAngle(-3 * Math.PI)).toBeCloseTo(Math.PI, 5);
            // -5π should normalize to π for same reason
            expect(MathHelpers.normalizeAngle(-5 * Math.PI)).toBeCloseTo(Math.PI, 5);
            // -1.5π should normalize to 0.5π because -1.5π + 2π = 0.5π
            expect(MathHelpers.normalizeAngle(-1.5 * Math.PI)).toBeCloseTo(0.5 * Math.PI, 5);
        });

        it('should normalize angles greater than π', () => {
            // 3π = π (not -π) because 3π mod 2π = π
            expect(MathHelpers.normalizeAngle(3 * Math.PI)).toBeCloseTo(Math.PI, 5);
            // 5π = π (not -π) because 5π mod 2π = π  
            expect(MathHelpers.normalizeAngle(5 * Math.PI)).toBeCloseTo(Math.PI, 5);
            // 1.5π = -0.5π because 1.5π - 2π = -0.5π
            expect(MathHelpers.normalizeAngle(1.5 * Math.PI)).toBeCloseTo(-0.5 * Math.PI, 5);
        });

    });

    describe('createRotationAroundAxis', () => {
        it('should create identity quaternion for zero rotation', () => {
            const axis = new THREE.Vector3(1, 0, 0);
            const quaternion = MathHelpers.createRotationAroundAxis(axis, 0);
            
            expect(quaternion.x).toBeCloseTo(0, 5);
            expect(quaternion.y).toBeCloseTo(0, 5);
            expect(quaternion.z).toBeCloseTo(0, 5);
            expect(quaternion.w).toBeCloseTo(1, 5);
        });

        it('should create 90 degree rotation around X axis', () => {
            const axis = new THREE.Vector3(1, 0, 0);
            const quaternion = MathHelpers.createRotationAroundAxis(axis, Math.PI / 2);
            
            expect(quaternion.x).toBeCloseTo(Math.sqrt(2) / 2, 5);
            expect(quaternion.y).toBeCloseTo(0, 5);
            expect(quaternion.z).toBeCloseTo(0, 5);
            expect(quaternion.w).toBeCloseTo(Math.sqrt(2) / 2, 5);
        });

        it('should handle non-normalized axes', () => {
            const axis = new THREE.Vector3(2, 0, 0); // Non-normalized
            const quaternion = MathHelpers.createRotationAroundAxis(axis, Math.PI / 2);
            
            // Should still produce correct rotation
            expect(quaternion.x).toBeCloseTo(Math.sqrt(2) / 2, 5);
            expect(quaternion.y).toBeCloseTo(0, 5);
            expect(quaternion.z).toBeCloseTo(0, 5);
            expect(quaternion.w).toBeCloseTo(Math.sqrt(2) / 2, 5);
        });
    });

    describe('slerpQuaternions', () => {
        it('should return first quaternion at t=0', () => {
            const q1 = new THREE.Quaternion(0, 0, 0, 1);
            const q2 = new THREE.Quaternion(1, 0, 0, 0);
            const result = MathHelpers.slerpQuaternions(q1, q2, 0);
            
            expect(result.x).toBeCloseTo(q1.x, 5);
            expect(result.y).toBeCloseTo(q1.y, 5);
            expect(result.z).toBeCloseTo(q1.z, 5);
            expect(result.w).toBeCloseTo(q1.w, 5);
        });

        it('should return second quaternion at t=1', () => {
            const q1 = new THREE.Quaternion(0, 0, 0, 1);
            const q2 = new THREE.Quaternion(1, 0, 0, 0);
            const result = MathHelpers.slerpQuaternions(q1, q2, 1);
            
            expect(result.x).toBeCloseTo(q2.x, 5);
            expect(result.y).toBeCloseTo(q2.y, 5);
            expect(result.z).toBeCloseTo(q2.z, 5);
            expect(result.w).toBeCloseTo(q2.w, 5);
        });

        it('should interpolate correctly at t=0.5', () => {
            const q1 = new THREE.Quaternion(0, 0, 0, 1);
            const q2 = new THREE.Quaternion(Math.sqrt(2) / 2, 0, 0, Math.sqrt(2) / 2);
            const result = MathHelpers.slerpQuaternions(q1, q2, 0.5);
            
            // Result should be a unit quaternion
            const magnitude = Math.sqrt(
                result.x * result.x + result.y * result.y + 
                result.z * result.z + result.w * result.w
            );
            expect(magnitude).toBeCloseTo(1, 5);
        });
    });

    describe('rotationBetweenVectors', () => {
        it('should return identity for same vectors', () => {
            const v1 = new THREE.Vector3(1, 0, 0);
            const v2 = new THREE.Vector3(1, 0, 0);
            const quaternion = MathHelpers.rotationBetweenVectors(v1, v2);
            
            expect(Math.abs(quaternion.w)).toBeCloseTo(1, 5);
        });

        it('should create 180 degree rotation for opposite vectors', () => {
            const v1 = new THREE.Vector3(1, 0, 0);
            const v2 = new THREE.Vector3(-1, 0, 0);
            const quaternion = MathHelpers.rotationBetweenVectors(v1, v2);
            
            expect(Math.abs(quaternion.w)).toBeCloseTo(0, 5);
        });

        it('should create 90 degree rotation between perpendicular vectors', () => {
            const v1 = new THREE.Vector3(1, 0, 0);
            const v2 = new THREE.Vector3(0, 1, 0);
            const quaternion = MathHelpers.rotationBetweenVectors(v1, v2);
            
            expect(Math.abs(quaternion.w)).toBeCloseTo(Math.sqrt(2) / 2, 4);
        });

        it('should handle non-normalized vectors', () => {
            const v1 = new THREE.Vector3(2, 0, 0);
            const v2 = new THREE.Vector3(0, 3, 0);
            const quaternion = MathHelpers.rotationBetweenVectors(v1, v2);
            
            // Should produce same result as normalized vectors
            const v1Norm = new THREE.Vector3(1, 0, 0);
            const v2Norm = new THREE.Vector3(0, 1, 0);
            const quaternionNorm = MathHelpers.rotationBetweenVectors(v1Norm, v2Norm);
            
            expect(quaternion.w).toBeCloseTo(quaternionNorm.w, 4);
            expect(quaternion.x).toBeCloseTo(quaternionNorm.x, 4);
            expect(quaternion.y).toBeCloseTo(quaternionNorm.y, 4);
            expect(quaternion.z).toBeCloseTo(quaternionNorm.z, 4);
        });
    });
});