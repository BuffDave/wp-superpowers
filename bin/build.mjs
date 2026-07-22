/**
 * Lightweight build: esbuild + Sass, WordPress packages as externals.
 *
 * Usage: node bin/build.mjs [--watch]
 */
import * as esbuild from 'esbuild';
import * as sass from 'sass';
import { mkdirSync, writeFileSync, watch as fsWatch } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname( fileURLToPath( import.meta.url ) );
const root = join( __dirname, '..' );
const watch = process.argv.includes( '--watch' );

const WP_GLOBALS = {
	'@wordpress/element': 'wp.element',
	'@wordpress/element/jsx-runtime': 'wp.element',
	'@wordpress/components': 'wp.components',
	'@wordpress/api-fetch': 'wp.apiFetch',
	'@wordpress/i18n': 'wp.i18n',
	'@wordpress/icons': 'wp.icons',
	'@wordpress/data': 'wp.data',
	'@wordpress/hooks': 'wp.hooks',
};

function wordpressExternalsPlugin() {
	return {
		name: 'wordpress-externals',
		setup( build ) {
			build.onResolve( { filter: /^@wordpress\// }, ( args ) => ( {
				path: args.path,
				namespace: 'wp-external',
			} ) );
			build.onLoad( { filter: /.*/, namespace: 'wp-external' }, ( args ) => {
				const globalName = WP_GLOBALS[ args.path ];
				if ( ! globalName ) {
					return {
						errors: [ { text: `No global mapping for ${ args.path }` } ],
					};
				}
				return {
					contents: `module.exports = ${ globalName };`,
					loader: 'js',
				};
			} );
		},
	};
}

function compileCss( entry, outFile ) {
	const result = sass.compile( join( root, entry ), {
		style: 'compressed',
	} );
	mkdirSync( join( root, 'build' ), { recursive: true } );
	writeFileSync( join( root, outFile ), result.css );
}

function writeAssetFile() {
	const deps = [
		'wp-element',
		'wp-components',
		'wp-api-fetch',
		'wp-i18n',
	];
	const version = Date.now().toString( 36 );
	const php = `<?php\nreturn array(\n\t'dependencies' => array( ${ deps
		.map( ( d ) => `'${ d }'` )
		.join( ', ' ) } ),\n\t'version'      => '${ version }',\n);\n`;
	writeFileSync( join( root, 'build/index.asset.php' ), php );
}

async function buildDashboardJs() {
	const result = await esbuild.build( {
		entryPoints: [ join( root, 'src/index.js' ) ],
		bundle: true,
		outfile: join( root, 'build/index.js' ),
		format: 'iife',
		platform: 'browser',
		target: [ 'es2018' ],
		jsxFactory: 'wp.element.createElement',
		jsxFragment: 'wp.element.Fragment',
		loader: {
			'.js': 'jsx',
			'.jsx': 'jsx',
		},
		plugins: [ wordpressExternalsPlugin() ],
		sourcemap: true,
		logLevel: 'info',
		metafile: true,
	} );
	writeAssetFile( result.metafile );
}

async function buildMediaOrganizerJs() {
	await esbuild.build( {
		entryPoints: [ join( root, 'src/media-organizer/index.js' ) ],
		bundle: true,
		outfile: join( root, 'build/media-organizer.js' ),
		format: 'iife',
		platform: 'browser',
		target: [ 'es2018' ],
		sourcemap: true,
		logLevel: 'info',
	} );
}

async function buildAll() {
	compileCss( 'src/style.scss', 'build/index.css' );
	compileCss( 'src/media-organizer/style.scss', 'build/media-organizer.css' );
	await buildDashboardJs();
	await buildMediaOrganizerJs();
	console.log( 'WP Superpowers build complete → build/' );
}

await buildAll();

if ( watch ) {
	console.log( 'Watching src/…' );
	fsWatch( join( root, 'src' ), { recursive: true }, async () => {
		try {
			await buildAll();
		} catch ( err ) {
			console.error( err );
		}
	} );
}
