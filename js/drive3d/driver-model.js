// Katalog und 3D-Modell-Klasse für die animierten Rennfahrer (Sitz- und Motorradpose).
import * as THREE from '../vendor/three/three.module.min.js';
import { disposeObjectTree } from '../engine3d/materials.js?v=20261224z';

const AXIS_Y = new THREE.Vector3(0, 1, 0);

export const DRIVERS = [
  {
    id: 'rennfahrer_01',
    name: 'Rennfahrer 1 (Rot)',
    files: {
      car: './assets/models/drivers/rennfahrer_01_car.glb',
      bike: './assets/models/drivers/rennfahrer_01_bike.glb'
    }
  },
  {
    id: 'rennfahrer_02',
    name: 'Rennfahrer 2 (Blau)',
    files: {
      car: './assets/models/drivers/rennfahrer_02_car.glb',
      bike: './assets/models/drivers/rennfahrer_02_bike.glb'
    }
  },
  {
    id: 'rennfahrer_03',
    name: 'Rennfahrer 3 (Gold)',
    files: {
      car: './assets/models/drivers/rennfahrer_03_car.glb',
      bike: './assets/models/drivers/rennfahrer_03_bike.glb'
    }
  }
];

export const DEFAULT_DRIVER_ID = 'rennfahrer_01';

const BY_ID = new Map(DRIVERS.map((d) => [d.id, d]));

export function getDriverById(id) {
  return BY_ID.get(id) || BY_ID.get(DEFAULT_DRIVER_ID);
}

export class DriverModel {
  constructor(gltf) {
    this.object = new THREE.Group();
    const root = gltf.scene.children[0];
    this.meta = (root && root.userData) || {};
    this.head = null;
    this.headRest = null;

    gltf.scene.updateMatrixWorld(true);
    if (root) {
      for (const child of [...root.children]) {
        child.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        this.object.attach(child);
        if (child.name === 'driver_head') {
          this.head = child;
          this.headRest = child.quaternion.clone();
        }
      }
    }
  }

  // Helm dreht beim Einlenken leicht in die Kurve
  update(steerAngle = 0) {
    if (!this.head || !this.headRest) return;
    const q = new THREE.Quaternion().setFromAxisAngle(AXIS_Y, steerAngle * 0.45);
    this.head.quaternion.copy(this.headRest).multiply(q);
  }

  setVisible(visible) {
    this.object.visible = Boolean(visible);
  }

  dispose() {
    disposeObjectTree(this.object);
  }
}
