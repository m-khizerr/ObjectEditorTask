// tests/components/app.transform.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as THREE from 'three';
import { MathHelpers } from 'src/utils/mathHelpers';
// Mock DOM elements for testing
const createMockContainer = () => {
  const container = document.createElement('div');
  Object.defineProperty(container, 'clientWidth', { value: 800, configurable: true });
  Object.defineProperty(container, 'clientHeight', { value: 600, configurable: true });
  return container;
};

const createMockPointerEvent = (x: number, y: number, movementX = 0, movementY = 0): PointerEvent => {
  return new PointerEvent('pointermove', {
    clientX: x,
    clientY: y,
    movementX,
    movementY,
    bubbles: true,
    cancelable: true
  });
};

describe('Transform Gizmo Math Integration', () => {
  let scene: THREE.Scene;
  let camera: THREE.PerspectiveCamera;
  let testMesh: THREE.Mesh;

  beforeEach(() => {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, 800/600, 0.1, 1000);
    camera.position.set(5, 5, 5);
    camera.lookAt(0, 0, 0);

    // Create a test mesh
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    testMesh = new THREE.Mesh(geometry, material);
    testMesh.userData = { isUserShape: true, shapeType: 'cube' };
    scene.add(testMesh);
  });

  describe('Grid Snapping Integration', () => {
    it('should snap object position to grid during transform', () => {
      // Place object at non-grid position
      testMesh.position.set(1.7, 2.3, -0.8);
      
      // Snap to grid
      const snappedPosition = MathHelpers.snapToGrid(testMesh.position);
      testMesh.position.copy(snappedPosition);
      
      expect(testMesh.position.x).toBe(2);
      expect(testMesh.position.y).toBe(2);
      expect(testMesh.position.z).toBe(-1);
      expect(MathHelpers.isGridAligned(testMesh.position)).toBe(true);
    });

    it('should handle fractional grid sizes for precise positioning', () => {
      testMesh.position.set(1.37, 2.84, -0.92);
      
      const snappedPosition = MathHelpers.snapToGrid(testMesh.position, 0.25);
      testMesh.position.copy(snappedPosition);
      
      expect(testMesh.position.x).toBeCloseTo(1.25, 2);
      expect(testMesh.position.y).toBeCloseTo(2.75, 2);
      expect(testMesh.position.z).toBeCloseTo(-1.0, 2);
    });

    it('should validate grid alignment with tolerance', () => {
      testMesh.position.set(2.0001, 3.0001, -1.0001);
      
      expect(MathHelpers.isGridAligned(testMesh.position, 1, 0.001)).toBe(true);
      expect(MathHelpers.isGridAligned(testMesh.position, 1, 0.00001)).toBe(false);
    });
  });

  describe('Rotation Math Integration', () => {
    it('should convert between Euler and Quaternion correctly', () => {
      // Set rotation using Euler angles
      const eulerRotation = new THREE.Euler(Math.PI / 4, Math.PI / 3, Math.PI / 6);
      testMesh.rotation.copy(eulerRotation);
      
      // Convert to quaternion using our helper
      const quaternion = MathHelpers.eulerToQuaternion(eulerRotation);
      
      // Apply quaternion rotation
      testMesh.quaternion.copy(quaternion);
      
      // Convert back to Euler
      const convertedEuler = MathHelpers.quaternionToEuler(testMesh.quaternion);
      
      expect(convertedEuler.x).toBeCloseTo(eulerRotation.x, 4);
      expect(convertedEuler.y).toBeCloseTo(eulerRotation.y, 4);
      expect(convertedEuler.z).toBeCloseTo(eulerRotation.z, 4);
    });

    it('should handle axis-specific rotations correctly', () => {
      const xAxis = new THREE.Vector3(1, 0, 0);
      const angle = Math.PI / 2; // 90 degrees
      
      const quaternion = MathHelpers.createRotationAroundAxis(xAxis, angle);
      testMesh.quaternion.copy(quaternion);
      
      // Test that a point on Y axis rotates to Z axis
      const testPoint = new THREE.Vector3(0, 1, 0);
      testPoint.applyQuaternion(quaternion);
      
      expect(testPoint.x).toBeCloseTo(0, 5);
      expect(testPoint.y).toBeCloseTo(0, 5);
      expect(testPoint.z).toBeCloseTo(1, 5);
    });

    it('should interpolate rotations smoothly', () => {
      const startRotation = new THREE.Quaternion(0, 0, 0, 1);
      const endRotation = MathHelpers.createRotationAroundAxis(new THREE.Vector3(0, 1, 0), Math.PI / 2);
      
      // Test interpolation at different points
      const midRotation = MathHelpers.slerpQuaternions(startRotation, endRotation, 0.5);
      const nearEnd = MathHelpers.slerpQuaternions(startRotation, endRotation, 0.9);
      
      // Verify interpolated quaternions are unit quaternions
      const midLength = Math.sqrt(
        midRotation.x * midRotation.x + midRotation.y * midRotation.y +
        midRotation.z * midRotation.z + midRotation.w * midRotation.w
      );
      expect(midLength).toBeCloseTo(1, 5);
      
      const nearEndLength = Math.sqrt(
        nearEnd.x * nearEnd.x + nearEnd.y * nearEnd.y +
        nearEnd.z * nearEnd.z + nearEnd.w * nearEnd.w
      );
      expect(nearEndLength).toBeCloseTo(1, 5);
    });

    it('should calculate rotation between vectors correctly', () => {
      const fromVector = new THREE.Vector3(1, 0, 0);
      const toVector = new THREE.Vector3(0, 1, 0);
      
      const rotationQuaternion = MathHelpers.rotationBetweenVectors(fromVector, toVector);
      
      // Apply rotation to from vector
      const rotatedVector = fromVector.clone().applyQuaternion(rotationQuaternion);
      
      expect(rotatedVector.x).toBeCloseTo(0, 5);
      expect(rotatedVector.y).toBeCloseTo(1, 5);
      expect(rotatedVector.z).toBeCloseTo(0, 5);
    });
  });

  describe('Scale Transform Math', () => {
    it('should maintain object proportions during uniform scaling', () => {
      testMesh.scale.set(2, 3, 0.5);
      const originalVolume = testMesh.scale.x * testMesh.scale.y * testMesh.scale.z;
      
      // Apply uniform scale factor
      const scaleFactor = 1.5;
      testMesh.scale.multiplyScalar(scaleFactor);
      
      const newVolume = testMesh.scale.x * testMesh.scale.y * testMesh.scale.z;
      const expectedVolume = originalVolume * (scaleFactor * scaleFactor * scaleFactor);
      
      expect(newVolume).toBeCloseTo(expectedVolume, 5);
    });

    it('should clamp scale values to prevent invalid transformations', () => {
      // Test minimum scale constraint
      const minScale = 0.1;
      let scaleValue = -0.5; // Invalid negative scale
      scaleValue = MathHelpers.clamp(Math.abs(scaleValue), minScale, 10);
      
      testMesh.scale.setScalar(scaleValue);
      
      expect(testMesh.scale.x).toBeGreaterThanOrEqual(minScale);
      expect(testMesh.scale.y).toBeGreaterThanOrEqual(minScale);
      expect(testMesh.scale.z).toBeGreaterThanOrEqual(minScale);
    });

    it('should handle non-uniform scaling correctly', () => {
      const originalScale = new THREE.Vector3(1, 1, 1);
      testMesh.scale.copy(originalScale);
      
      // Apply different scale factors to each axis
      testMesh.scale.x *= 2;
      testMesh.scale.y *= 0.5;
      testMesh.scale.z *= 1.5;
      
      expect(testMesh.scale.x).toBe(2);
      expect(testMesh.scale.y).toBe(0.5);
      expect(testMesh.scale.z).toBe(1.5);
    });
  });

  describe('Matrix Transformation Integration', () => {
    it('should preserve transformation hierarchy through matrix operations', () => {
      // Set complex transformation
      testMesh.position.set(2, 3, -1);
      testMesh.rotation.set(0.5, 1.2, -0.8);
      testMesh.scale.set(1.5, 2, 0.8);
      
      // Update matrix
      testMesh.updateMatrix();
      
      // Decompose matrix and verify components
      const { position, rotation, scale } = MathHelpers.decomposeMatrix(testMesh.matrix);
      
      expect(position.distanceTo(testMesh.position)).toBeLessThan(0.001);
      expect(MathHelpers.quaternionsEqual(rotation, testMesh.quaternion, 0.001)).toBe(true);
      expect(scale.distanceTo(testMesh.scale)).toBeLessThan(0.001);
    });

    it('should handle world vs local transformations correctly', () => {
      // Create parent-child hierarchy
      const parent = new THREE.Object3D();
      parent.position.set(5, 0, 0);
      parent.rotation.y = Math.PI / 4;
      parent.scale.setScalar(2);
      
      parent.add(testMesh);
      testMesh.position.set(1, 0, 0);
      
      // Update world matrices
      parent.updateMatrixWorld();
      
      // Get world position
      const worldPosition = new THREE.Vector3();
      testMesh.getWorldPosition(worldPosition);
      
      // Verify world position calculation
      expect(worldPosition.length()).toBeGreaterThan(testMesh.position.length());
    });

    it('should compose and decompose transformations correctly', () => {
      const originalPos = new THREE.Vector3(1, 2, 3);
      const originalRot = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0.2, 0.3));
      const originalScale = new THREE.Vector3(1.5, 2, 0.8);
      
      // Compose matrix
      const matrix = MathHelpers.composeMatrix(originalPos, originalRot, originalScale);
      
      // Decompose matrix
      const { position, rotation, scale } = MathHelpers.decomposeMatrix(matrix);
      
      // Verify round-trip accuracy
      expect(position.distanceTo(originalPos)).toBeLessThan(0.0001);
      expect(MathHelpers.quaternionsEqual(rotation, originalRot, 0.0001)).toBe(true);
      expect(scale.distanceTo(originalScale)).toBeLessThan(0.0001);
    });
  });

  describe('Gizmo Interaction Math', () => {
    it('should calculate correct drag deltas for translation', () => {
      const startPosition = new THREE.Vector3(0, 0, 0);
      const endPosition = new THREE.Vector3(2, 3, -1);
      
      const delta = endPosition.clone().sub(startPosition);
      
      expect(delta.x).toBe(2);
      expect(delta.y).toBe(3);
      expect(delta.z).toBe(-1);
      expect(delta.length()).toBeCloseTo(Math.sqrt(14), 5);
    });

    it('should handle constrained axis movement', () => {
      const startPos = new THREE.Vector3(1, 2, 3);
      const dragDelta = new THREE.Vector3(0.5, 1.2, -0.8);
      
      // X-axis only constraint
      const xAxisMovement = new THREE.Vector3(dragDelta.x, 0, 0);
      const newPosX = startPos.clone().add(xAxisMovement);
      
      expect(newPosX.x).toBe(1.5);
      expect(newPosX.y).toBe(2); // Unchanged
      expect(newPosX.z).toBe(3); // Unchanged
      
      // XY plane constraint
      const xyPlaneMovement = new THREE.Vector3(dragDelta.x, dragDelta.y, 0);
      const newPosXY = startPos.clone().add(xyPlaneMovement);
      
      expect(newPosXY.x).toBe(1.5);
      expect(newPosXY.y).toBe(3.2);
      expect(newPosXY.z).toBe(3); // Unchanged
    });

    it('should calculate mouse movement to rotation conversion', () => {
      const sensitivity = 0.01;
      const mouseMovementX = 50; // pixels
      const mouseMovementY = 30; // pixels
      
      const rotationDeltaX = mouseMovementY * sensitivity;
      const rotationDeltaY = mouseMovementX * sensitivity;
      
      expect(rotationDeltaX).toBe(0.3);
      expect(rotationDeltaY).toBe(0.5);
      
      // Verify angles stay within reasonable bounds
      expect(Math.abs(rotationDeltaX)).toBeLessThan(Math.PI);
      expect(Math.abs(rotationDeltaY)).toBeLessThan(Math.PI);
    });

    it('should handle scale sensitivity correctly', () => {
      const baseScale = 1.0;
      const mouseMovement = -20; // pixels (negative = scale down)
      const sensitivity = 0.005;
      
      const scaleDelta = mouseMovement * sensitivity;
      const newScale = Math.max(0.1, baseScale + scaleDelta);
      
      expect(newScale).toBe(0.9);
      expect(newScale).toBeGreaterThanOrEqual(0.1); // Minimum scale constraint
    });
  });

  describe('Distance and Center Calculations', () => {
    it('should calculate object centers for multi-selection', () => {
      const positions = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(4, 0, 0),
        new THREE.Vector3(0, 6, 0),
        new THREE.Vector3(4, 6, 0)
      ];
      
      const center = MathHelpers.centerPoint(positions);
      
      expect(center.x).toBe(2);
      expect(center.y).toBe(3);
      expect(center.z).toBe(0);
    });

    it('should measure distances for snapping and constraints', () => {
      const point1 = new THREE.Vector3(1, 2, 3);
      const point2 = new THREE.Vector3(4, 6, 3);
      
      const distance = MathHelpers.distance(point1, point2);
      const expectedDistance = Math.sqrt(9 + 16); // sqrt(25) = 5
      
      expect(distance).toBe(5);
    });

    it('should validate position equality with tolerance', () => {
      const pos1 = new THREE.Vector3(1.0001, 2.0001, 3.0001);
      const pos2 = new THREE.Vector3(1, 2, 3);
      
      expect(MathHelpers.vectorsEqual(pos1, pos2, 0.001)).toBe(true);
      expect(MathHelpers.vectorsEqual(pos1, pos2, 0.00001)).toBe(false);
    });
  });

  describe('Performance and Edge Cases', () => {
    it('should handle very large coordinate values', () => {
      const largePosition = new THREE.Vector3(1e6, 1e6, 1e6);
      const snapped = MathHelpers.snapToGrid(largePosition);
      
      expect(snapped.x).toBe(1000000);
      expect(snapped.y).toBe(1000000);
      expect(snapped.z).toBe(1000000);
    });

    it('should handle very small coordinate values', () => {
      const smallPosition = new THREE.Vector3(1e-6, 1e-6, 1e-6);
      const snapped = MathHelpers.snapToGrid(smallPosition);
      
      expect(snapped.x).toBe(0);
      expect(snapped.y).toBe(0);
      expect(snapped.z).toBe(0);
    });

    it('should normalize angles to prevent accumulation errors', () => {
      let angle = 0;
      
      // Simulate many small rotations that could accumulate
      for (let i = 0; i < 1000; i++) {
        angle += 0.01;
      }
      
      const normalizedAngle = MathHelpers.normalizeAngle(angle);
      
      expect(normalizedAngle).toBeGreaterThan(-Math.PI);
      expect(normalizedAngle).toBeLessThanOrEqual(Math.PI);
    });

    it('should handle degenerate transformations gracefully', () => {
      // Zero scale case
      const zeroScale = new THREE.Vector3(0, 0, 0);
      const clampedScale = new THREE.Vector3(
        MathHelpers.clamp(zeroScale.x, 0.001, 1000),
        MathHelpers.clamp(zeroScale.y, 0.001, 1000),
        MathHelpers.clamp(zeroScale.z, 0.001, 1000)
      );
      
      expect(clampedScale.x).toBe(0.001);
      expect(clampedScale.y).toBe(0.001);
      expect(clampedScale.z).toBe(0.001);
    });
  });
});