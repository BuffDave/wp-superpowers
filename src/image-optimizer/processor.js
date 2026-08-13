import gifsicle from 'gifsicle-wasm-browser';

const config = window.wpSuperpowers || {};
const pending = new Map();
let worker;
let nextId = 1;

function getWorker() {
	if ( worker ) {
		return worker;
	}
	if ( ! config.imageOptimizerWorkerUrl ) {
		throw new Error( 'The image processing worker is unavailable.' );
	}

	worker = new Worker( config.imageOptimizerWorkerUrl );
	worker.addEventListener( 'message', ( event ) => {
		const request = pending.get( event.data.id );
		if ( ! request ) {
			return;
		}
		pending.delete( event.data.id );
		if ( event.data.error ) {
			request.reject( new Error( event.data.error ) );
			return;
		}
		request.resolve( event.data );
	} );
	worker.addEventListener( 'error', ( event ) => {
		pending.forEach( ( request ) => request.reject( new Error( event.message || 'Image processing failed.' ) ) );
		pending.clear();
		worker?.terminate();
		worker = null;
	} );
	return worker;
}

export async function processImageFile( file, options ) {
	const id = nextId++;
	const buffer = await file.arrayBuffer();

	if (
		'compress' === options.operation &&
		'GIF8' === String.fromCharCode( ...new Uint8Array( buffer, 0, Math.min( 4, buffer.byteLength ) ) )
	) {
		const output = await gifsicle.run( {
			input: [ { file: buffer, name: 'input.gif' } ],
			command: [ '-O2 --lossy=40 input.gif -o /out/output.gif' ],
		} );
		const generated = output?.[ 0 ];
		let bytes;
		if ( generated instanceof Blob ) {
			bytes = new Uint8Array( await generated.arrayBuffer() );
		} else if ( generated?.file instanceof ArrayBuffer ) {
			bytes = new Uint8Array( generated.file );
		} else if ( ArrayBuffer.isView( generated?.file ) ) {
			bytes = new Uint8Array(
				generated.file.buffer,
				generated.file.byteOffset,
				generated.file.byteLength
			);
		}
		if ( ! bytes ) {
			throw new Error( 'GIF optimization did not produce a file.' );
		}
		return {
			inputFormat: 'gif',
			result: {
				afterSize: bytes.byteLength,
				beforeSize: buffer.byteLength,
				buffer: bytes.buffer.slice( bytes.byteOffset, bytes.byteOffset + bytes.byteLength ),
				extension: 'gif',
				mime: 'image/gif',
				status: bytes.byteLength < buffer.byteLength ? 'complete' : 'already_optimized',
				warning: '',
			},
		};
	}

	const processor = getWorker();

	return new Promise( ( resolve, reject ) => {
		pending.set( id, { reject, resolve } );
		processor.postMessage( {
			buffer,
			format: options.format,
			id,
			mime: file.type,
			name: file.name,
			operation: options.operation,
		}, [ buffer ] );
	} );
}

export async function fetchMediaFile( item ) {
	const response = await window.fetch( item.url, {
		credentials: 'same-origin',
	} );
	if ( ! response.ok ) {
		throw new Error( 'The original image could not be downloaded.' );
	}
	const blob = await response.blob();
	return new File( [ blob ], item.filename || item.name || `image-${ item.id }`, {
		type: item.mime || blob.type,
	} );
}

export function resultBlob( result ) {
	return new Blob( [ result.buffer ], { type: result.mime } );
}

export function resultFilename( originalName, result, operation ) {
	const base = originalName.replace( /\.[^.]+$/, '' );
	const suffix = 'convert' === operation ? 'converted' : 'compressed';
	return `${ base }-${ suffix }.${ result.extension }`;
}
