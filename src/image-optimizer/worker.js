import { heicTo } from 'heic-to/next';
import { decodeIco } from 'icojs/browser';
import * as UTIF from 'utif2';
import { optimize as optimizeSvg } from 'svgo/browser';
import { ImageConverter } from 'wasm-image-optimization/workerd';
import imageOptimizerWasm from 'wasm-image-optimization/wasm-image-optimization.wasm';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
let imageConverter;

const OUTPUTS = {
	jpg: { engine: 'jpeg', extension: 'jpg', mime: 'image/jpeg', quality: 82 },
	png: { engine: 'png', extension: 'png', mime: 'image/png', quality: 100 },
	webp: { engine: 'webp', extension: 'webp', mime: 'image/webp', quality: 82 },
	avif: { engine: 'avif', extension: 'avif', mime: 'image/avif', quality: 60 },
};

function extensionOf( name = '' ) {
	const match = name.toLowerCase().match( /\.([a-z0-9]+)$/ );
	return match ? match[ 1 ] : '';
}

function ascii( bytes, start, length ) {
	return String.fromCharCode( ...bytes.slice( start, start + length ) );
}

function detectFormat( bytes, name, mime ) {
	const declared = ( mime || '' ).toLowerCase();
	const extension = extensionOf( name );

	if ( 0xff === bytes[ 0 ] && 0xd8 === bytes[ 1 ] ) {
		return 'jpeg';
	}
	if ( '\x89PNG\r\n\x1a\n' === ascii( bytes, 0, 8 ) ) {
		return 'png';
	}
	if ( 'GIF87a' === ascii( bytes, 0, 6 ) || 'GIF89a' === ascii( bytes, 0, 6 ) ) {
		return 'gif';
	}
	if ( 'RIFF' === ascii( bytes, 0, 4 ) && 'WEBP' === ascii( bytes, 8, 4 ) ) {
		return 'webp';
	}
	if ( 'BM' === ascii( bytes, 0, 2 ) ) {
		return 'bmp';
	}
	if (
		( 'II' === ascii( bytes, 0, 2 ) && 0x2a === bytes[ 2 ] && 0 === bytes[ 3 ] ) ||
		( 'MM' === ascii( bytes, 0, 2 ) && 0 === bytes[ 2 ] && 0x2a === bytes[ 3 ] )
	) {
		return 'tiff';
	}
	if ( 0 === bytes[ 0 ] && 0 === bytes[ 1 ] && 1 === bytes[ 2 ] && 0 === bytes[ 3 ] ) {
		return 'ico';
	}

	const brand = ascii( bytes, 4, 12 ).toLowerCase();
	if ( brand.includes( 'ftypavif' ) || brand.includes( 'ftypavis' ) ) {
		return 'avif';
	}
	if (
		brand.includes( 'ftypheic' ) ||
		brand.includes( 'ftypheix' ) ||
		brand.includes( 'ftyphevc' ) ||
		brand.includes( 'ftyphevx' ) ||
		brand.includes( 'ftypheif' ) ||
		brand.includes( 'ftypmif1' )
	) {
		return 'heic';
	}

	const beginning = decoder.decode( bytes.slice( 0, 1024 ) ).replace( /^\uFEFF/, '' ).trimStart();
	if ( beginning.startsWith( '<svg' ) || beginning.startsWith( '<?xml' ) && beginning.includes( '<svg' ) ) {
		return 'svg';
	}

	if ( declared.includes( 'heic' ) || declared.includes( 'heif' ) || [ 'heic', 'heif' ].includes( extension ) ) {
		return 'heic';
	}
	if ( declared.includes( 'tiff' ) || [ 'tif', 'tiff' ].includes( extension ) ) {
		return 'tiff';
	}
	if ( declared.includes( 'icon' ) || 'ico' === extension ) {
		return 'ico';
	}

	throw new Error( 'Unsupported or unrecognized image format.' );
}

async function blobToBytes( blob ) {
	return new Uint8Array( await blob.arrayBuffer() );
}

async function optimizeImage( options ) {
	if ( ! imageConverter ) {
		imageConverter = WebAssembly.compile( imageOptimizerWasm )
			.then( ( module ) => ImageConverter.create( module ) );
	}
	return ( await imageConverter ).optimizeImage( options );
}

async function canvasToPng( width, height, rgba ) {
	if ( 'undefined' === typeof OffscreenCanvas ) {
		throw new Error( 'This browser does not support background canvas processing.' );
	}
	const canvas = new OffscreenCanvas( width, height );
	const context = canvas.getContext( '2d' );
	const imageData = new ImageData( new Uint8ClampedArray( rgba ), width, height );
	context.putImageData( imageData, 0, 0 );
	return blobToBytes( await canvas.convertToBlob( { type: 'image/png' } ) );
}

async function decodeTiff( bytes ) {
	const buffer = bytes.buffer.slice( bytes.byteOffset, bytes.byteOffset + bytes.byteLength );
	const pages = UTIF.decode( buffer );
	if ( ! pages.length ) {
		throw new Error( 'The TIFF file does not contain a readable image.' );
	}
	UTIF.decodeImage( buffer, pages[ 0 ] );
	return canvasToPng( pages[ 0 ].width, pages[ 0 ].height, UTIF.toRGBA8( pages[ 0 ] ) );
}

async function decodeIcoLargest( bytes ) {
	const buffer = bytes.buffer.slice( bytes.byteOffset, bytes.byteOffset + bytes.byteLength );
	const images = await decodeIco( buffer, 'image/png' );
	if ( ! images.length ) {
		throw new Error( 'The ICO file does not contain a readable image.' );
	}
	images.sort( ( left, right ) => ( right.width * right.height ) - ( left.width * left.height ) );
	return new Uint8Array( images[ 0 ].buffer );
}

async function normalizeRaster( bytes, format ) {
	if ( 'heic' === format ) {
		const png = await heicTo( {
			blob: new Blob( [ bytes ], { type: 'image/heic' } ),
			type: 'image/png',
		} );
		return blobToBytes( png );
	}
	if ( 'tiff' === format ) {
		return decodeTiff( bytes );
	}
	if ( 'ico' === format ) {
		return decodeIcoLargest( bytes );
	}
	return bytes;
}

async function flattenForJpeg( raster ) {
	if ( 'undefined' === typeof OffscreenCanvas || 'function' !== typeof createImageBitmap ) {
		return raster;
	}

	const bitmap = await createImageBitmap( new Blob( [ raster ] ) );
	const canvas = new OffscreenCanvas( bitmap.width, bitmap.height );
	const context = canvas.getContext( '2d' );
	context.fillStyle = '#ffffff';
	context.fillRect( 0, 0, bitmap.width, bitmap.height );
	context.drawImage( bitmap, 0, 0 );
	bitmap.close();
	return blobToBytes( await canvas.convertToBlob( { type: 'image/png' } ) );
}

async function compress( bytes, format ) {
	if ( ! [ 'jpeg', 'png', 'webp', 'gif', 'svg' ].includes( format ) ) {
		throw new Error( 'This format can be converted but cannot be compressed in place.' );
	}

	let data;
	let extension;
	let mime;

	if ( 'gif' === format ) {
		throw new Error( 'GIF compression must use the animation worker.' );
	} else if ( 'svg' === format ) {
		const optimized = optimizeSvg( decoder.decode( bytes ), {
			multipass: true,
			plugins: [ 'preset-default', 'removeComments', 'removeMetadata' ],
		} );
		if ( optimized.error ) {
			throw new Error( optimized.error );
		}
		data = encoder.encode( optimized.data );
		extension = 'svg';
		mime = 'image/svg+xml';
	} else {
		const target = 'jpeg' === format ? OUTPUTS.jpg : OUTPUTS[ format ];
		const result = await optimizeImage( {
			image: bytes,
			format: target.engine,
			quality: target.quality,
			speed: 6,
			animation: false,
		} );
		data = result.data;
		extension = target.extension;
		mime = target.mime;
	}

	return {
		afterSize: data.byteLength,
		beforeSize: bytes.byteLength,
		buffer: data.buffer.slice( data.byteOffset, data.byteOffset + data.byteLength ),
		extension,
		mime,
		status: data.byteLength < bytes.byteLength ? 'complete' : 'already_optimized',
		warning: '',
	};
}

async function convert( bytes, inputFormat, outputFormat ) {
	const target = OUTPUTS[ outputFormat ];
	if ( ! target ) {
		throw new Error( 'Select JPG, PNG, WebP, or AVIF as the output format.' );
	}

	let raster = await normalizeRaster( bytes, inputFormat );
	if ( 'jpg' === outputFormat ) {
		raster = await flattenForJpeg( raster );
	}

	const result = await optimizeImage( {
		image: raster,
		format: target.engine,
		quality: target.quality,
		speed: 6,
		animation: false,
	} );
	const data = result.data;

	return {
		afterSize: data.byteLength,
		beforeSize: bytes.byteLength,
		buffer: data.buffer.slice( data.byteOffset, data.byteOffset + data.byteLength ),
		extension: target.extension,
		mime: target.mime,
		status: 'complete',
		warning: 'gif' === inputFormat && result.originalAnimation
			? 'The animated GIF was converted from its first frame.'
			: '',
	};
}

self.addEventListener( 'message', async ( event ) => {
	const { buffer, format, id, mime, name, operation } = event.data;
	try {
		const bytes = new Uint8Array( buffer );
		const inputFormat = detectFormat( bytes, name, mime );
		const result = 'convert' === operation
			? await convert( bytes, inputFormat, format )
			: await compress( bytes, inputFormat );
		self.postMessage( { id, inputFormat, result }, [ result.buffer ] );
	} catch ( error ) {
		self.postMessage( {
			error: error instanceof Error ? error.message : String( error ),
			id,
		} );
	}
} );
