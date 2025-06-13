import * as THREE from 'three';

export function createShape(type: 'cube' | 'sphere' | 'cone'): THREE.Mesh {
  let geometry: THREE.BufferGeometry;

  switch (type) {
    case 'cube':
      geometry = new THREE.BoxGeometry(1, 1, 1);
      break;
    case 'sphere':
      geometry = new THREE.SphereGeometry(0.5, 32, 32);
      break;
    case 'cone':
      geometry = new THREE.ConeGeometry(0.5, 1, 32);
      break;
  }

  const material = new THREE.MeshStandardMaterial({ color: 0x2194ce });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0.5, 0); // Place it slightly above ground
  mesh.userData.type = type;

  return mesh;
}
