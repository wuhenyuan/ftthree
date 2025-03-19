import { BufferGeometry, Float32BufferAttribute } from 'three';

let fsGeometry;

export function getFSGeometry() {
  if (fsGeometry && !fsGeometry._isDisposed) return fsGeometry;
  fsGeometry = new BufferGeometry();
  fsGeometry.__name = 'fsGeometry';
  fsGeometry.setAttribute(
    'position',
    new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)
  );
  fsGeometry.setAttribute('uv', new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));

  return fsGeometry;
}
