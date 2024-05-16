
import { Mesh, OrthographicCamera } from "three";
import FullscreenTriangleGeometry from "./fullscreenTriangleGeometry";


const _camera = new OrthographicCamera( - 1, 1, 1, - 1, 0, 1 );
const _geometry = new FullscreenTriangleGeometry();

export default  class FullScreenQuad {

	constructor( material ) {

		this._mesh = new Mesh( _geometry, material );

	}

	dispose() {

		this._mesh.geometry.dispose();

	}

	render( renderer ) {

		renderer.render( this._mesh, _camera );

	}

	get material() {

		return this._mesh.material;

	}

	set material( value ) {

		this._mesh.material = value;

	}

}



