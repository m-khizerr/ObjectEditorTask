import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { MathHelpers } from '../../src/utils/mathHelpers';

describe('MathHelpers - Utility Functions', () => {
    describe('clamp', () => {
        it('should clamp values within range', () => {
            expect(MathHelpers.clamp(5, 0, 10)).toBe(5);
            expect(MathHelpers.clamp(-5, 0, 10)).toBe(0);
            expect(MathHelpers.clamp(15, 0, 10)).toBe(10);
        });

        it('should handle negative ranges', () => {
            expect(MathHelpers.clamp(-5, -10, -1)).toBe(-5);
            expect(MathHelpers.clamp(-15, -10, -1)).toBe(-10);
            expect(MathHelpers.clamp(5, -10, -1)).toBe(-1);
        });

        it('should handle equal min and max', () => {
            expect(MathHelpers.clamp(5, 3, 3)).toBe(3);
            expect(MathHelpers.clamp(1, 3, 3)).toBe(3);
        });

        it('should handle decimal values', () => {
            expect(MathHelpers.clamp(2.5, 1.1, 3.7)).toBe(2.5);
            expect(MathHelpers.clamp(0.5, 1.1, 3.7)).toBe(1.1);
            expect(MathHelpers.clamp(4.2, 1.1, 3.7)).toBe(3.7);
        });
    });

    describe('lerp', () => {
        it('should interpolate between values', () => {
            expect(MathHelpers.lerp(0, 10, 0.5)).toBe(5);
            expect(MathHelpers.lerp(0, 10, 0)).toBe(0);
            expect(MathHelpers.lerp(0, 10, 1)).toBe(10);
        });

        it('should handle negative values', () => {
            expect(MathHelpers.lerp(-10, 10, 0.5)).toBe(0);
            expect(MathHelpers.lerp(-5, -2, 0.5)).toBe(-3.5);
        });

        it('should extrapolate beyond range', () => {
            expect(MathHelpers.lerp(0, 10, 1.5)).toBe(15);
            expect(MathHelpers.lerp(0, 10, -0.5)).toBe(-5);
        });

        it('should handle decimal precision', () => {
            expect(MathHelpers.lerp(1.1, 2.3, 0.25)).toBeCloseTo(1.4, 5);
            expect(MathHelpers.lerp(0.1, 0.9, 0.75)).toBeCloseTo(0.7, 5);
        });
    });

    describe('vectorsEqual', () => {
        it('should return true for identical vectors', () => {
            const v1 = new THREE.Vector3(1, 2, 3);
            const v2 = new THREE.Vector3(1, 2, 3);
            expect(MathHelpers.vectorsEqual(v1, v2)).toBe(true);
        });

        it('should return false for different vectors', () => {
            const v1 = new THREE.Vector3(1, 2, 3);
            const v2 = new THREE.Vector3(1, 2, 4);
            expect(MathHelpers.vectorsEqual(v1, v2)).toBe(false);
        });

        it('should respect tolerance parameter', () => {
            const v1 = new THREE.Vector3(1, 2, 3);
            const v2 = new THREE.Vector3(1.0005, 2, 3);
            
            expect(MathHelpers.vectorsEqual(v1, v2, 0.001)).toBe(true);
            expect(MathHelpers.vectorsEqual(v1, v2, 0.0001)).toBe(false);
        });

        it('should handle zero vectors', () => {
            const v1 = new THREE.Vector3(0, 0, 0);
            const v2 = new THREE.Vector3(0, 0, 0);
            expect(MathHelpers.vectorsEqual(v1, v2)).toBe(true);
        });

        it('should handle negative vectors', () => {
            const v1 = new THREE.Vector3(-1, -2, -3);
            const v2 = new THREE.Vector3(-1.0001, -2, -3);
            expect(MathHelpers.vectorsEqual(v1, v2, 0.001)).toBe(true);
        });
    });

    describe('quaternionsEqual', () => {
        it('should return true for identical quaternions', () => {
            const q1 = new THREE.Quaternion(0, 0, 0, 1);
            const q2 = new THREE.Quaternion(0, 0, 0, 1);
            expect(MathHelpers.quaternionsEqual(q1, q2)).toBe(true);
        });

        it('should return false for different quaternions', () => {
            const q1 = new THREE.Quaternion(0, 0, 0, 1);
            const q2 = new THREE.Quaternion(0.5, 0, 0, 0.866);
            expect(MathHelpers.quaternionsEqual(q1, q2)).toBe(false);
        });

        it('should handle opposite quaternions as equal (double cover)', () => {
            const q1 = new THREE.Quaternion(0, 0, 0, 1);
            const q2 = new THREE.Quaternion(0, 0, 0, -1);
            expect(MathHelpers.quaternionsEqual(q1, q2)).toBe(true);
        });

        it('should respect tolerance parameter', () => {
            // Create significantly different quaternions
            const q1 = new THREE.Quaternion(0, 0, 0, 1);           // Identity quaternion
            const q2 = new THREE.Quaternion(0.5, 0, 0, 0.866);     // 60-degree rotation around X
            
            // These should be different enough that tolerance matters
            expect(MathHelpers.quaternionsEqual(q1, q2, 0.9)).toBe(true);   // Very loose tolerance
            expect(MathHelpers.quaternionsEqual(q1, q2, 0.1)).toBe(false);  // Tight tolerance
        });
    });

    describe('distance', () => {
        it('should calculate distance correctly', () => {
            const p1 = new THREE.Vector3(0, 0, 0);
            const p2 = new THREE.Vector3(3, 4, 0);
            expect(MathHelpers.distance(p1, p2)).toBe(5);
        });

        it('should handle 3D distances', () => {
            const p1 = new THREE.Vector3(0, 0, 0);
            const p2 = new THREE.Vector3(1, 1, 1);
            expect(MathHelpers.distance(p1, p2)).toBeCloseTo(Math.sqrt(3), 5);
        });

        it('should return zero for same points', () => {
            const p1 = new THREE.Vector3(5, 3, -2);
            const p2 = new THREE.Vector3(5, 3, -2);
            expect(MathHelpers.distance(p1, p2)).toBe(0);
        });

        it('should handle negative coordinates', () => {
            const p1 = new THREE.Vector3(-2, -3, -4);
            const p2 = new THREE.Vector3(1, 1, 2);
            const expected = Math.sqrt(9 + 16 + 36); // sqrt(61)
            expect(MathHelpers.distance(p1, p2)).toBeCloseTo(expected, 5);
        });
    });

    describe('centerPoint', () => {
        it('should calculate center of two points', () => {
            const positions = [
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(2, 4, 6)
            ];
            const center = MathHelpers.centerPoint(positions);
            
            expect(center.x).toBe(1);
            expect(center.y).toBe(2);
            expect(center.z).toBe(3);
        });

        it('should handle multiple points', () => {
            const positions = [
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(3, 3, 3),
                new THREE.Vector3(6, 6, 6)
            ];
            const center = MathHelpers.centerPoint(positions);
            
            expect(center.x).toBe(3);
            expect(center.y).toBe(3);
            expect(center.z).toBe(3);
        });

        it('should return zero vector for empty array', () => {
            const center = MathHelpers.centerPoint([]);
            expect(center.x).toBe(0);
            expect(center.y).toBe(0);
            expect(center.z).toBe(0);
        });

        it('should return same point for single point array', () => {
            const positions = [new THREE.Vector3(5, -2, 8)];
            const center = MathHelpers.centerPoint(positions);
            
            expect(center.x).toBe(5);
            expect(center.y).toBe(-2);
            expect(center.z).toBe(8);
        });

        it('should handle negative coordinates', () => {
            const positions = [
                new THREE.Vector3(-2, -4, -6),
                new THREE.Vector3(2, 4, 6)
            ];
            const center = MathHelpers.centerPoint(positions);
            
            expect(center.x).toBe(0);
            expect(center.y).toBe(0);
            expect(center.z).toBe(0);
        });
    });
});