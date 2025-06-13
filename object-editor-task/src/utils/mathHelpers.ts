// src/utils/mathHelpers.ts
import * as THREE from 'three';

export class MathHelpers {
    /**
     * Snaps a position to the nearest grid point
     */
    static snapToGrid(position: THREE.Vector3, gridSize: number = 1): THREE.Vector3 {
        return new THREE.Vector3(
            Math.round(position.x / gridSize) * gridSize || 0, // || 0 converts -0 to +0
            Math.round(position.y / gridSize) * gridSize || 0,
            Math.round(position.z / gridSize) * gridSize || 0
        );
    }

    /**
     * Snaps a single value to the nearest grid increment
     */
    static snapValueToGrid(value: number, gridSize: number = 1): number {
        return Math.round(value / gridSize) * gridSize;
    }

    /**
     * Checks if a position is aligned to the grid
     */
    static isGridAligned(position: THREE.Vector3, gridSize: number = 1, tolerance: number = 0.001): boolean {
        const snapped = this.snapToGrid(position, gridSize);
        return position.distanceTo(snapped) < tolerance;
    }

    /**
     * Converts Euler angles to quaternion
     */
    static eulerToQuaternion(euler: THREE.Euler): THREE.Quaternion {
        const quaternion = new THREE.Quaternion();
        quaternion.setFromEuler(euler);
        return quaternion;
    }

    /**
     * Converts quaternion to Euler angles
     */
    static quaternionToEuler(quaternion: THREE.Quaternion, order: THREE.EulerOrder = 'XYZ'): THREE.Euler {
        const euler = new THREE.Euler();
        euler.setFromQuaternion(quaternion, order);
        return euler;
    }

    /**
     * Converts degrees to radians
     */
    static degToRad(degrees: number): number {
        return degrees * (Math.PI / 180);
    }

    /**
     * Converts radians to degrees
     */
    static radToDeg(radians: number): number {
        return radians * (180 / Math.PI);
    }

    /**
     * Normalizes an angle to be between -π and π
     */
    static normalizeAngle(angle: number): number {
        // Use a more robust normalization approach
        let normalized = angle;
        
        // Reduce to range [0, 2π)
        normalized = normalized % (2 * Math.PI);
        
        // Convert to range (-π, π]
        if (normalized > Math.PI) {
            normalized -= 2 * Math.PI;
        } else if (normalized <= -Math.PI) {
            normalized += 2 * Math.PI;
        }
        
        return normalized;
    }

    /**
     * Creates a rotation quaternion around an axis
     */
    static createRotationAroundAxis(axis: THREE.Vector3, angle: number): THREE.Quaternion {
        const quaternion = new THREE.Quaternion();
        quaternion.setFromAxisAngle(axis.normalize(), angle);
        return quaternion;
    }

    /**
     * Interpolates between two quaternions
     */
    static slerpQuaternions(q1: THREE.Quaternion, q2: THREE.Quaternion, t: number): THREE.Quaternion {
        const result = new THREE.Quaternion();
        result.copy(q1).slerp(q2, t);
        return result;
    }

    /**
     * Calculates the shortest rotation between two directions
     */
    static rotationBetweenVectors(from: THREE.Vector3, to: THREE.Vector3): THREE.Quaternion {
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(from.normalize(), to.normalize());
        return quaternion;
    }

    /**
     * Clamps a value between min and max
     */
    static clamp(value: number, min: number, max: number): number {
        return Math.max(min, Math.min(max, value));
    }

    /**
     * Linear interpolation between two values
     */
    static lerp(a: number, b: number, t: number): number {
        return a + (b - a) * t;
    }

    /**
     * Checks if two vectors are approximately equal
     */
    static vectorsEqual(v1: THREE.Vector3, v2: THREE.Vector3, tolerance: number = 0.001): boolean {
        return v1.distanceTo(v2) < tolerance;
    }

    /**
     * Checks if two quaternions are approximately equal
     */
    static quaternionsEqual(q1: THREE.Quaternion, q2: THREE.Quaternion, tolerance: number = 0.001): boolean {
        return Math.abs(q1.dot(q2)) > 1 - tolerance;
    }

    /**
     * Converts a transform matrix to position, rotation, and scale
     */
    static decomposeMatrix(matrix: THREE.Matrix4): {
        position: THREE.Vector3;
        rotation: THREE.Quaternion;
        scale: THREE.Vector3;
    } {
        const position = new THREE.Vector3();
        const rotation = new THREE.Quaternion();
        const scale = new THREE.Vector3();
        
        matrix.decompose(position, rotation, scale);
        
        return { position, rotation, scale };
    }

    /**
     * Creates a transform matrix from position, rotation, and scale
     */
    static composeMatrix(
        position: THREE.Vector3,
        rotation: THREE.Quaternion,
        scale: THREE.Vector3
    ): THREE.Matrix4 {
        const matrix = new THREE.Matrix4();
        matrix.compose(position, rotation, scale);
        return matrix;
    }

    /**
     * Calculates distance between two points
     */
    static distance(p1: THREE.Vector3, p2: THREE.Vector3): number {
        return p1.distanceTo(p2);
    }

    /**
     * Calculates the center point of multiple positions
     */
    static centerPoint(positions: THREE.Vector3[]): THREE.Vector3 {
        if (positions.length === 0) return new THREE.Vector3();
        
        const sum = positions.reduce((acc, pos) => acc.add(pos.clone()), new THREE.Vector3());
        return sum.divideScalar(positions.length);
    }
}