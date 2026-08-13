import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const root = normalize( join( import.meta.dirname, '..' ) );
const chrome = process.env.CHROME_PATH ||
	'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const profile = await mkdtemp( join( tmpdir(), 'wps-image-smoke-' ) );
const mimeTypes = {
	'.heic': 'image/heic',
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
};

const dashboard = await readFile( join( root, 'build/index.js' ), 'utf8' );
const panelChecks = [
	[ '"image-compressor": ImageCompressorPanel', 'compressor module registration' ],
	[ '"image-converter": ImageConverterPanel', 'converter module registration' ],
	[ 'operation: "compress"', 'fixed compressor operation' ],
	[ 'operation: "convert"', 'fixed converter operation' ],
];
for ( const [ expected, label ] of panelChecks ) {
	if ( ! dashboard.includes( expected ) ) {
		throw new Error( `Missing ${ label } in the dashboard bundle.` );
	}
}

const server = createServer( async ( request, response ) => {
	try {
		const pathname = decodeURIComponent( new URL( request.url, 'http://localhost' ).pathname );
		const path = normalize( join( root, pathname ) );
		if ( ! path.startsWith( root ) ) {
			throw new Error( 'Invalid path' );
		}
		response.setHeader( 'Content-Type', mimeTypes[ extname( path ) ] || 'application/octet-stream' );
		response.end( await readFile( path ) );
	} catch {
		response.statusCode = 404;
		response.end( 'Not found' );
	}
} );

await new Promise( ( resolve ) => server.listen( 8766, '127.0.0.1', resolve ) );
const browser = spawn( chrome, [
	'--headless=new',
	'--disable-gpu',
	'--no-sandbox',
	'--remote-debugging-port=9223',
	`--user-data-dir=${ profile }`,
	'about:blank',
], { stdio: 'ignore' } );

const sleep = ( milliseconds ) => new Promise( ( resolve ) => setTimeout( resolve, milliseconds ) );

async function browserTarget() {
	for ( let attempt = 0; attempt < 40; attempt++ ) {
		try {
			const response = await fetch( 'http://127.0.0.1:9223/json/list' );
			const targets = await response.json();
			const page = targets.find( ( target ) => 'page' === target.type );
			if ( page ) {
				return page;
			}
		} catch {
			// Chrome is still starting.
		}
		await sleep( 250 );
	}
	throw new Error( 'Chrome debugging endpoint did not start.' );
}

let socket;
try {
	const target = await browserTarget();
	socket = new WebSocket( target.webSocketDebuggerUrl );
	await new Promise( ( resolve, reject ) => {
		socket.addEventListener( 'open', resolve, { once: true } );
		socket.addEventListener( 'error', reject, { once: true } );
	} );

	let messageId = 0;
	const requests = new Map();
	const errors = [];
	socket.addEventListener( 'message', ( event ) => {
		const message = JSON.parse( event.data );
		if ( message.id && requests.has( message.id ) ) {
			const request = requests.get( message.id );
			requests.delete( message.id );
			message.error ? request.reject( new Error( message.error.message ) ) : request.resolve( message.result );
		}
		if ( 'Runtime.exceptionThrown' === message.method ) {
			errors.push( message.params.exceptionDetails.text );
		}
	} );
	const send = ( method, params = {} ) => new Promise( ( resolve, reject ) => {
		const id = ++messageId;
		requests.set( id, { reject, resolve } );
		socket.send( JSON.stringify( { id, method, params } ) );
	} );

	await send( 'Runtime.enable' );
	await send( 'Page.enable' );
	await send( 'Page.navigate', {
		url: 'http://127.0.0.1:8766/tests/image-optimizer-smoke.html',
	} );

	let result = 'RUNNING';
	for ( let attempt = 0; attempt < 120 && result.startsWith( 'RUNNING' ); attempt++ ) {
		await sleep( 500 );
		const evaluation = await send( 'Runtime.evaluate', {
			expression: "document.querySelector('#result')?.textContent || 'RUNNING'",
			returnByValue: true,
		} );
		result = evaluation.result.value;
	}

	if ( ! result.startsWith( 'PASS' ) ) {
		throw new Error( `${ result }\n${ errors.join( '\n' ) }` );
	}
	console.log( `${ result }\npanel:image-compressor\npanel:image-converter` );
} finally {
	socket?.close();
	browser.kill();
	server.close();
	if ( null === browser.exitCode ) {
		await Promise.race( [ once( browser, 'exit' ), sleep( 3000 ) ] );
	}
	await rm( profile, { force: true, recursive: true } ).catch( () => undefined );
}
