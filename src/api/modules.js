/**
 * Module API helpers.
 */
import apiFetch from '@wordpress/api-fetch';

const ROOT = 'wp-superpowers/v1';

export function fetchModules() {
	return apiFetch( { path: `${ ROOT }/modules` } );
}

export function updateModule( id, data ) {
	return apiFetch( {
		path: `${ ROOT }/modules/${ id }`,
		method: 'POST',
		data,
	} );
}

export function resetModuleSettings( id ) {
	return apiFetch( {
		path: `${ ROOT }/modules/${ id }/reset`,
		method: 'POST',
	} );
}

export function resetAllSettings() {
	return apiFetch( {
		path: `${ ROOT }/actions/reset-settings`,
		method: 'POST',
	} );
}

export function runDatabaseCleanup() {
	return apiFetch( {
		path: `${ ROOT }/actions/database-cleanup`,
		method: 'POST',
	} );
}

export function fetchErrorLog() {
	return apiFetch( { path: `${ ROOT }/actions/error-log` } );
}

export function fetchRestRoutes() {
	return apiFetch( { path: `${ ROOT }/actions/rest-routes` } );
}

export function fetchRedirects() {
	return apiFetch( { path: `${ ROOT }/actions/redirects` } );
}

export function saveRedirects( redirects ) {
	return apiFetch( {
		path: `${ ROOT }/actions/redirects`,
		method: 'POST',
		data: { redirects },
	} );
}

export function fetch404Log() {
	return apiFetch( { path: `${ ROOT }/actions/404-log` } );
}

export function clear404Log() {
	return apiFetch( {
		path: `${ ROOT }/actions/404-log`,
		method: 'DELETE',
	} );
}

export function fetchSnippets() {
	return apiFetch( { path: `${ ROOT }/actions/snippets` } );
}

export function saveSnippets( snippets ) {
	return apiFetch( {
		path: `${ ROOT }/actions/snippets`,
		method: 'POST',
		data: { snippets },
	} );
}

export function fetchCpts() {
	return apiFetch( { path: `${ ROOT }/actions/cpts` } );
}

export function saveCpts( cpts ) {
	return apiFetch( {
		path: `${ ROOT }/actions/cpts`,
		method: 'POST',
		data: { cpts },
	} );
}

export function fetchMenuEditor() {
	return apiFetch( { path: `${ ROOT }/actions/menu-editor` } );
}

export function saveMenuEditor( config ) {
	return apiFetch( {
		path: `${ ROOT }/actions/menu-editor`,
		method: 'POST',
		data: { config },
	} );
}

export function fetchMediaFolders() {
	return apiFetch( { path: `${ ROOT }/actions/media-folders` } );
}

export function saveMediaFolders( data ) {
	return apiFetch( {
		path: `${ ROOT }/actions/media-folders`,
		method: 'POST',
		data,
	} );
}

export function fetchMediaAltText() {
	return apiFetch( { path: `${ ROOT }/actions/media-alt-text` } );
}

export function saveMediaAltText( id, alt ) {
	return apiFetch( {
		path: `${ ROOT }/actions/media-alt-text`,
		method: 'POST',
		data: { id, alt },
	} );
}

export function fetchMediaUnused() {
	return apiFetch( { path: `${ ROOT }/actions/media-unused` } );
}

export function deleteMediaUnused( id ) {
	return apiFetch( {
		path: `${ ROOT }/actions/media-unused?id=${ id }`,
		method: 'DELETE',
	} );
}

export function fetchFieldGroups() {
	return apiFetch( { path: `${ ROOT }/actions/field-groups` } );
}

export function saveFieldGroups( groups ) {
	return apiFetch( {
		path: `${ ROOT }/actions/field-groups`,
		method: 'POST',
		data: { groups },
	} );
}

export function sendSmtpTest( to ) {
	return apiFetch( {
		path: `${ ROOT }/actions/smtp-test`,
		method: 'POST',
		data: { to },
	} );
}

export function fetchContactForms() {
	return apiFetch( { path: `${ ROOT }/actions/contact-forms` } );
}

export function saveContactForms( forms ) {
	return apiFetch( {
		path: `${ ROOT }/actions/contact-forms`,
		method: 'POST',
		data: { forms },
	} );
}

export function fetchContactSubmissions() {
	return apiFetch( { path: `${ ROOT }/actions/contact-submissions` } );
}

export function clearContactSubmissions() {
	return apiFetch( {
		path: `${ ROOT }/actions/contact-submissions`,
		method: 'DELETE',
	} );
}

export function fetchRoles() {
	return apiFetch( { path: `${ ROOT }/actions/roles` } );
}

export function saveRoles( data ) {
	return apiFetch( {
		path: `${ ROOT }/actions/roles`,
		method: 'POST',
		data,
	} );
}

export function fetchBackupExport() {
	return apiFetch( { path: `${ ROOT }/actions/backup-export` } );
}

export function importBackup( payload ) {
	return apiFetch( {
		path: `${ ROOT }/actions/backup-export`,
		method: 'POST',
		data: { payload },
	} );
}
