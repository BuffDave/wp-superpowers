import JSZip from 'jszip';

function triggerDownload( blob, filename ) {
	const url = URL.createObjectURL( blob );
	const link = document.createElement( 'a' );
	link.href = url;
	link.download = filename;
	link.click();
	window.setTimeout( () => URL.revokeObjectURL( url ), 1000 );
}

export function downloadResult( result ) {
	triggerDownload( result.blob, result.filename );
}

export async function downloadResultsZip( results ) {
	const zip = new JSZip();
	results.forEach( ( result ) => {
		zip.file( result.filename, result.blob );
	} );
	triggerDownload(
		await zip.generateAsync( { type: 'blob' } ),
		'wp-superpowers-optimized-images.zip'
	);
}
