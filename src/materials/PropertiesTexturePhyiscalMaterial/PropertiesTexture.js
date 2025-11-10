import { DataTexture, FloatType, RGBAFormat } from 'three';

/**
 * @param type
 */
function parseToInfo( type ) {

    let subtype = type;
    const dim = parseFloat( type.replace( /[^1-3]/g, '' ) ) || 1;
    if ( /$vec/.test( type ) ) subtype = 'float';
    if ( /$uvec/.test( type ) ) subtype = 'uint';
    if ( /$ivec/.test( type ) ) subtype = 'int';

    let comp;
    // eslint-disable-next-line default-case
    switch ( dim ) {

        case 1: comp = 'r'; break;
        case 2: comp = 'rg'; break;
        case 3: comp = 'rgb'; break;
        case 4: comp = 'rgba'; break;

    }

    return { type, subtype, dim, comp };

}

export default class PropertiesTexture extends DataTexture {

    constructor( params, count ) {

        const fields = Object
            .entries( params )
            .map( ( [ name, type ] ) => ( {
                name,
                ...parseToInfo( type ),
            } ) )
            .sort( ( a, b ) => {
                
                return a.dim - b.dim;

            } );

        const width = fields.length;
		let size = Math.sqrt( count * width );
		size = Math.ceil( size / width ) * width;
		size = Math.max( size, width );

        // eslint-disable-next-line no-this-before-super


        const fieldToIndex = {};
        for ( let i = 0, l = fields.length; i < l; i ++ ) {

            fieldToIndex[ fields[ i ].name ] = i;

        }

        super( new Float32Array( size * size * 4 ), size, size, RGBAFormat, FloatType );
        
        this.fields = fields;
        this.fieldToIndex = fieldToIndex;

        this.texSize = size;

        this.onUpdate = () => {
            this.image.data = [];
        }

    }

    setValue( id, name, ...values ) {

        const { fields, fieldToIndex, image } = this;
        const width = fields.length;
        if ( ! ( name in fieldToIndex ) ) {

            return;

        }

        const fieldId = fieldToIndex[ name ];
        const field = fields[ fieldId ];
        const {dim} = field;
        const {data} = image;
        const offset = id * width * 4 + fieldId * 4;

        for ( let i = 0; i < dim; i ++ ) {

            data[ offset + i ] = values[ i ] || 0;

        }

        this.needsUpdate = true;

    }

    getGlsl( idField = 'vMergeid', textureName = 'propertiesTex', indent = '' ) {

        const { fields, image } = this;
        const size = image.width;
        const width = fields.length;

        let result =
            // `${ indent }int size = ${ size };\n` +
            `${ indent }int j = int( ${ idField } ) * ${ width };\n` +
            `${ indent }int x = j % size;\n` +
            `${ indent }int y = j / size;\n`;

        for ( let i = 0, l = fields.length; i < l; i ++ ) {

            const { name, type, comp } = fields[ i ];

            /**
             * 传入的坐标:
             范围: 整数坐标，通常是纹理的像素坐标。
             描述: texelFetch 函数使用整数坐标（如 ivec2 或 ivec3），直接表示纹理中的具体像素位置。
             对于一个 2D 纹理，坐标 (0, 0) 仍然是左下角，而 (width - 1, height - 1) 是右上角。这里的坐标值必须在纹理的尺寸范围内。
             * */
            result += `${ indent }${ type } ${ name } = ${ type }( texelFetch( ${ textureName }, ivec2( x + ${ i }, y ), 0 ).${ comp } );\n`;

        }

        return result;

    }

}