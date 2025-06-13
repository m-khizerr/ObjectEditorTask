// tests/utils/mathHelpers.grid.test.ts
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { MathHelpers } from '../../src/utils/mathHelpers';

describe('MathHelpers - Grid Snapping', () => {
    describe('snapToGrid', () => {
        it('should snap position to default grid size of 1', () => {
            const position = new THREE.Vector3(1.4, 2.6, -0.3);
            const snapped = MathHelpers.snapToGrid(position);
            
            expect(snapped.x).toBe(1);
            expect(snapped.y).toBe(3);
            expect(snapped.z).toBe(0);
        });

        it('should snap position to custom grid size', () => {
            const position = new THREE.Vector3(2.3, 4.7, -1.8);
            const snapped = MathHelpers.snapToGrid(position, 0.5);
            
            expect(snapped.x).toBe(2.5);
            expect(snapped.y).toBe(4.5);
            expect(snapped.z).toBe(-2);
        });

        it('should handle exactly on grid positions', () => {
            const position = new THREE.Vector3(2, 4, -6);
            const snapped = MathHelpers.snapToGrid(position, 2);
            
            expect(snapped.x).toBe(2);
            expect(snapped.y).toBe(4);
            expect(snapped.z).toBe(-6);
        });

        it('should handle zero position', () => {
            const position = new THREE.Vector3(0, 0, 0);
            const snapped = MathHelpers.snapToGrid(position);
            
            expect(snapped.x).toBe(0);
            expect(snapped.y).toBe(0);
            expect(snapped.z).toBe(0);
        });

        it('should handle negative positions', () => {
            const position = new THREE.Vector3(-1.7, -2.3, -0.6);
            const snapped = MathHelpers.snapToGrid(position);
            
            expect(snapped.x).toBe(-2);
            expect(snapped.y).toBe(-2);
            expect(snapped.z).toBe(-1);
        });

        it('should handle very small grid sizes', () => {
            const position = new THREE.Vector3(1.234, 5.678, -9.012);
            const snapped = MathHelpers.snapToGrid(position, 0.1);
            
            expect(snapped.x).toBeCloseTo(1.2, 1);
            expect(snapped.y).toBeCloseTo(5.7, 1);
            expect(snapped.z).toBeCloseTo(-9.0, 1);
        });
    });

    describe('snapValueToGrid', () => {
        it('should snap single value to grid', () => {
            expect(MathHelpers.snapValueToGrid(3.7)).toBe(4);
            expect(MathHelpers.snapValueToGrid(3.3)).toBe(3);
            expect(MathHelpers.snapValueToGrid(3.5)).toBe(4);
        });

        it('should snap to custom grid size', () => {
            expect(MathHelpers.snapValueToGrid(7.3, 2.5)).toBeCloseTo(7.5, 1);
            expect(MathHelpers.snapValueToGrid(6.8, 2.5)).toBeCloseTo(7.5, 1);
            expect(MathHelpers.snapValueToGrid(5.9, 2.5)).toBeCloseTo(5.0, 1);
        });

        it('should handle negative values', () => {
            expect(MathHelpers.snapValueToGrid(-2.7)).toBe(-3);
            expect(MathHelpers.snapValueToGrid(-2.3)).toBe(-2);
        });

        it('should handle zero', () => {
            expect(MathHelpers.snapValueToGrid(0)).toBe(0);
            expect(MathHelpers.snapValueToGrid(0.1, 0.5)).toBe(0);
            expect(MathHelpers.snapValueToGrid(0.3, 0.5)).toBeCloseTo(0.5, 1);
        });
    });

    describe('isGridAligned', () => {
        it('should return true for aligned positions', () => {
            const position = new THREE.Vector3(2, 4, -6);
            expect(MathHelpers.isGridAligned(position)).toBe(true);
        });

        it('should return false for unaligned positions', () => {
            const position = new THREE.Vector3(2.1, 4, -6);
            expect(MathHelpers.isGridAligned(position)).toBe(false);
        });

        it('should respect tolerance parameter', () => {
            const position = new THREE.Vector3(2.0005, 4, -6);
            expect(MathHelpers.isGridAligned(position, 1, 0.001)).toBe(true);
            expect(MathHelpers.isGridAligned(position, 1, 0.0001)).toBe(false);
        });

        it('should work with custom grid sizes', () => {
            const position = new THREE.Vector3(2.5, 4.5, -6.5);
            expect(MathHelpers.isGridAligned(position, 0.5)).toBe(true);
            expect(MathHelpers.isGridAligned(position, 1)).toBe(false);
        });

        it('should handle edge cases near grid boundaries', () => {
            const position = new THREE.Vector3(0.999, 1.001, -0.999);
            expect(MathHelpers.isGridAligned(position, 1, 0.002)).toBe(true);
            expect(MathHelpers.isGridAligned(position, 1, 0.0005)).toBe(false);
        });
    });
});