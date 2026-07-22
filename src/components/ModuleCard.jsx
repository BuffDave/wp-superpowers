/**
 * Module card with toggle and optional settings / action panels.
 */
import { useState, useEffect } from '@wordpress/element';
import {
	Card,
	CardBody,
	CardHeader,
	ToggleControl,
	TextControl,
	TextareaControl,
	SelectControl,
	Button,
	Spinner,
	Notice,
	Modal,
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	updateModule,
	resetModuleSettings,
	runDatabaseCleanup,
	fetchErrorLog,
	fetchRestRoutes,
	fetchRedirects,
	saveRedirects,
	fetch404Log,
	clear404Log,
	fetchSnippets,
	saveSnippets,
	fetchCpts,
	saveCpts,
	fetchMenuEditor,
	saveMenuEditor,
	fetchMediaAltText,
	saveMediaAltText,
	fetchMediaUnused,
	deleteMediaUnused,
	fetchFieldGroups,
	saveFieldGroups,
	sendSmtpTest,
	fetchContactForms,
	saveContactForms,
	fetchContactSubmissions,
	clearContactSubmissions,
	fetchRoles,
	saveRoles,
	fetchBackupExport,
	importBackup,
} from '../api/modules';

function SettingsFields( { schema, settings, onChange } ) {
	if ( ! schema || ! Object.keys( schema ).length ) {
		return null;
	}

	return (
		<div className="wps-settings">
			{ Object.entries( schema ).map( ( [ key, field ] ) => {
				const value = settings[ key ] ?? field.default;
				const label = field.label || key;

				if ( field.type === 'boolean' ) {
					return (
						<ToggleControl
							key={ key }
							label={ label }
							help={ field.description }
							checked={ !! value }
							onChange={ ( v ) => onChange( key, v ) }
							__nextHasNoMarginBottom
						/>
					);
				}

				if ( field.options ) {
					return (
						<SelectControl
							key={ key }
							label={ label }
							help={ field.description }
							value={ value }
							options={ field.options.map( ( o ) => ( {
								label: String( o ),
								value: o,
							} ) ) }
							onChange={ ( v ) => onChange( key, v ) }
							__nextHasNoMarginBottom
						/>
					);
				}

				if ( field.type === 'integer' ) {
					return (
						<TextControl
							key={ key }
							label={ label }
							help={ field.description }
							type="number"
							value={ value }
							onChange={ ( v ) => onChange( key, parseInt( v, 10 ) || 0 ) }
							__nextHasNoMarginBottom
						/>
					);
				}

				return (
					<TextControl
						key={ key }
						label={ label }
						help={ field.description }
						value={ value ?? '' }
						onChange={ ( v ) => onChange( key, v ) }
						__nextHasNoMarginBottom
					/>
				);
			} ) }
		</div>
	);
}

function DatabaseCleanupPanel() {
	const [ busy, setBusy ] = useState( false );
	const [ result, setResult ] = useState( null );
	const [ error, setError ] = useState( null );

	const run = async () => {
		setBusy( true );
		setError( null );
		try {
			const data = await runDatabaseCleanup();
			setResult( data );
		} catch ( e ) {
			setError( e.message || __( 'Cleanup failed.', 'wp-superpowers' ) );
		} finally {
			setBusy( false );
		}
	};

	return (
		<div className="wps-panel">
			<p>{ __( 'Remove revisions, trashed posts, spam comments, expired transients, and orphaned post meta.', 'wp-superpowers' ) }</p>
			<Button variant="primary" onClick={ run } disabled={ busy } isBusy={ busy }>
				{ __( 'Run cleanup', 'wp-superpowers' ) }
			</Button>
			{ error && <Notice status="error" isDismissible={ false }>{ error }</Notice> }
			{ result && (
				<ul className="wps-stats">
					<li>{ __( 'Revisions:', 'wp-superpowers' ) } { result.revisions }</li>
					<li>{ __( 'Trashed posts:', 'wp-superpowers' ) } { result.trashed }</li>
					<li>{ __( 'Spam comments:', 'wp-superpowers' ) } { result.spam }</li>
					<li>{ __( 'Transients:', 'wp-superpowers' ) } { result.transients }</li>
					<li>{ __( 'Orphaned meta:', 'wp-superpowers' ) } { result.orphaned_meta }</li>
				</ul>
			) }
		</div>
	);
}

function ErrorLogPanel() {
	const [ data, setData ] = useState( null );
	const [ loading, setLoading ] = useState( true );

	useEffect( () => {
		fetchErrorLog()
			.then( setData )
			.finally( () => setLoading( false ) );
	}, [] );

	if ( loading ) {
		return <Spinner />;
	}

	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ data?.path
					? `${ __( 'Log file:', 'wp-superpowers' ) } ${ data.path }`
					: __( 'No error log path configured (ini error_log).', 'wp-superpowers' ) }
			</p>
			<pre className="wps-code">{ ( data?.lines || [] ).join( '\n' ) || __( 'Log is empty.', 'wp-superpowers' ) }</pre>
		</div>
	);
}

function RestRoutesPanel() {
	const [ routes, setRoutes ] = useState( [] );
	const [ loading, setLoading ] = useState( true );
	const [ filter, setFilter ] = useState( '' );

	useEffect( () => {
		fetchRestRoutes()
			.then( ( d ) => setRoutes( d.routes || [] ) )
			.finally( () => setLoading( false ) );
	}, [] );

	if ( loading ) {
		return <Spinner />;
	}

	const filtered = routes.filter( ( r ) =>
		r.route.toLowerCase().includes( filter.toLowerCase() )
	);

	return (
		<div className="wps-panel">
			<TextControl
				label={ __( 'Filter routes', 'wp-superpowers' ) }
				value={ filter }
				onChange={ setFilter }
				__nextHasNoMarginBottom
			/>
			<div className="wps-table-wrap">
				<table className="wps-table">
					<thead>
						<tr>
							<th>{ __( 'Route', 'wp-superpowers' ) }</th>
							<th>{ __( 'Methods', 'wp-superpowers' ) }</th>
						</tr>
					</thead>
					<tbody>
						{ filtered.slice( 0, 100 ).map( ( r ) => (
							<tr key={ r.route }>
								<td><code>{ r.route }</code></td>
								<td>{ ( r.methods || [] ).join( ', ' ) }</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>
		</div>
	);
}

function RedirectsPanel() {
	const [ rows, setRows ] = useState( [] );
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	useEffect( () => {
		fetchRedirects().then( ( d ) => setRows( d.redirects || [] ) );
	}, [] );

	const addRow = () =>
		setRows( [ ...rows, { from: '', to: '', status: 301 } ] );

	const updateRow = ( i, key, value ) => {
		const next = rows.slice();
		next[ i ] = { ...next[ i ], [ key ]: value };
		setRows( next );
	};

	const removeRow = ( i ) => setRows( rows.filter( ( _, idx ) => idx !== i ) );

	const save = async () => {
		setSaving( true );
		setNotice( null );
		try {
			const d = await saveRedirects( rows );
			setRows( d.redirects || [] );
			setNotice( { status: 'success', text: __( 'Redirects saved.', 'wp-superpowers' ) } );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setSaving( false );
		}
	};

	return (
		<div className="wps-panel">
			{ rows.map( ( row, i ) => (
				<div className="wps-row" key={ i }>
					<TextControl
						label={ __( 'From path', 'wp-superpowers' ) }
						value={ row.from }
						onChange={ ( v ) => updateRow( i, 'from', v ) }
						placeholder="/old-page"
						__nextHasNoMarginBottom
					/>
					<TextControl
						label={ __( 'To URL', 'wp-superpowers' ) }
						value={ row.to }
						onChange={ ( v ) => updateRow( i, 'to', v ) }
						placeholder="https://example.com/new"
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Status', 'wp-superpowers' ) }
						value={ String( row.status || 301 ) }
						options={ [
							{ label: '301', value: '301' },
							{ label: '302', value: '302' },
							{ label: '307', value: '307' },
							{ label: '308', value: '308' },
						] }
						onChange={ ( v ) => updateRow( i, 'status', parseInt( v, 10 ) ) }
						__nextHasNoMarginBottom
					/>
					<Button isDestructive variant="tertiary" onClick={ () => removeRow( i ) }>
						{ __( 'Remove', 'wp-superpowers' ) }
					</Button>
				</div>
			) ) }
			<div className="wps-actions">
				<Button variant="secondary" onClick={ addRow }>
					{ __( 'Add redirect', 'wp-superpowers' ) }
				</Button>
				<Button variant="primary" onClick={ save } isBusy={ saving } disabled={ saving }>
					{ __( 'Save redirects', 'wp-superpowers' ) }
				</Button>
			</div>
			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

function NotFoundPanel() {
	const [ log, setLog ] = useState( [] );
	const [ loading, setLoading ] = useState( true );

	const load = () => {
		setLoading( true );
		fetch404Log()
			.then( ( d ) => setLog( d.log || [] ) )
			.finally( () => setLoading( false ) );
	};

	useEffect( () => {
		load();
	}, [] );

	const clear = async () => {
		await clear404Log();
		setLog( [] );
	};

	if ( loading ) {
		return <Spinner />;
	}

	return (
		<div className="wps-panel">
			<div className="wps-actions">
				<Button variant="secondary" onClick={ load }>
					{ __( 'Refresh', 'wp-superpowers' ) }
				</Button>
				<Button isDestructive variant="tertiary" onClick={ clear }>
					{ __( 'Clear log', 'wp-superpowers' ) }
				</Button>
			</div>
			<div className="wps-table-wrap">
				<table className="wps-table">
					<thead>
						<tr>
							<th>{ __( 'URL', 'wp-superpowers' ) }</th>
							<th>{ __( 'Hits', 'wp-superpowers' ) }</th>
							<th>{ __( 'Last seen', 'wp-superpowers' ) }</th>
						</tr>
					</thead>
					<tbody>
						{ log.length === 0 && (
							<tr>
								<td colSpan="3">{ __( 'No 404s logged yet.', 'wp-superpowers' ) }</td>
							</tr>
						) }
						{ log.map( ( row ) => (
							<tr key={ row.url }>
								<td><code>{ row.url }</code></td>
								<td>{ row.count }</td>
								<td>{ row.last_seen }</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>
		</div>
	);
}

function SnippetsPanel() {
	const [ snippets, setSnippets ] = useState( [] );
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	useEffect( () => {
		fetchSnippets().then( ( d ) => setSnippets( d.snippets || [] ) );
	}, [] );

	const add = () =>
		setSnippets( [
			...snippets,
			{
				id: `snippet-${ Date.now() }`,
				title: '',
				code: '',
				type: 'php',
				active: false,
				run: 'everywhere',
			},
		] );

	const update = ( i, key, value ) => {
		const next = snippets.slice();
		next[ i ] = { ...next[ i ], [ key ]: value };
		setSnippets( next );
	};

	const remove = ( i ) => setSnippets( snippets.filter( ( _, idx ) => idx !== i ) );

	const save = async () => {
		setSaving( true );
		try {
			const d = await saveSnippets( snippets );
			setSnippets( d.snippets || [] );
			setNotice( { status: 'success', text: __( 'Snippets saved.', 'wp-superpowers' ) } );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setSaving( false );
		}
	};

	return (
		<div className="wps-panel">
			{ snippets.map( ( s, i ) => (
				<div className="wps-snippet" key={ s.id || i }>
					<TextControl
						label={ __( 'Title', 'wp-superpowers' ) }
						value={ s.title }
						onChange={ ( v ) => update( i, 'title', v ) }
						__nextHasNoMarginBottom
					/>
					<div className="wps-row">
						<SelectControl
							label={ __( 'Type', 'wp-superpowers' ) }
							value={ s.type }
							options={ [
								{ label: __( 'PHP', 'wp-superpowers' ), value: 'php' },
								{ label: __( 'CSS', 'wp-superpowers' ), value: 'css' },
								{ label: __( 'JS', 'wp-superpowers' ), value: 'js' },
							] }
							onChange={ ( v ) => update( i, 'type', v ) }
							__nextHasNoMarginBottom
						/>
						<SelectControl
							label={ __( 'Run on', 'wp-superpowers' ) }
							value={ s.run }
							options={ [
								{ label: __( 'Everywhere', 'wp-superpowers' ), value: 'everywhere' },
								{ label: __( 'Frontend', 'wp-superpowers' ), value: 'frontend' },
								{ label: __( 'Admin', 'wp-superpowers' ), value: 'admin' },
							] }
							onChange={ ( v ) => update( i, 'run', v ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Active', 'wp-superpowers' ) }
							checked={ !! s.active }
							onChange={ ( v ) => update( i, 'active', v ) }
							__nextHasNoMarginBottom
						/>
					</div>
					<TextareaControl
						label={ __( 'Code', 'wp-superpowers' ) }
						value={ s.code }
						onChange={ ( v ) => update( i, 'code', v ) }
						rows={ 6 }
						__nextHasNoMarginBottom
					/>
					<Button isDestructive variant="tertiary" onClick={ () => remove( i ) }>
						{ __( 'Remove snippet', 'wp-superpowers' ) }
					</Button>
				</div>
			) ) }
			<div className="wps-actions">
				<Button variant="secondary" onClick={ add }>
					{ __( 'Add snippet', 'wp-superpowers' ) }
				</Button>
				<Button variant="primary" onClick={ save } isBusy={ saving } disabled={ saving }>
					{ __( 'Save snippets', 'wp-superpowers' ) }
				</Button>
			</div>
			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

function CptPanel() {
	const [ cpts, setCpts ] = useState( [] );
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	useEffect( () => {
		fetchCpts().then( ( d ) => setCpts( d.cpts || [] ) );
	}, [] );

	const add = () =>
		setCpts( [
			...cpts,
			{
				slug: '',
				label: '',
				singular: '',
				public: true,
				has_archive: false,
				show_in_rest: true,
				menu_icon: 'dashicons-admin-post',
				supports: [ 'title', 'editor' ],
				taxonomies: [],
			},
		] );

	const update = ( i, key, value ) => {
		const next = cpts.slice();
		next[ i ] = { ...next[ i ], [ key ]: value };
		setCpts( next );
	};

	const remove = ( i ) => setCpts( cpts.filter( ( _, idx ) => idx !== i ) );

	const save = async () => {
		setSaving( true );
		try {
			const d = await saveCpts( cpts );
			setCpts( d.cpts || [] );
			setNotice( { status: 'success', text: __( 'Post types saved. You may need to visit Permalinks once.', 'wp-superpowers' ) } );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setSaving( false );
		}
	};

	return (
		<div className="wps-panel">
			{ cpts.map( ( c, i ) => (
				<div className="wps-snippet" key={ i }>
					<div className="wps-row">
						<TextControl
							label={ __( 'Slug', 'wp-superpowers' ) }
							value={ c.slug }
							onChange={ ( v ) => update( i, 'slug', v ) }
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Plural label', 'wp-superpowers' ) }
							value={ c.label }
							onChange={ ( v ) => update( i, 'label', v ) }
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Singular label', 'wp-superpowers' ) }
							value={ c.singular }
							onChange={ ( v ) => update( i, 'singular', v ) }
							__nextHasNoMarginBottom
						/>
					</div>
					<div className="wps-row">
						<ToggleControl
							label={ __( 'Public', 'wp-superpowers' ) }
							checked={ !! c.public }
							onChange={ ( v ) => update( i, 'public', v ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Has archive', 'wp-superpowers' ) }
							checked={ !! c.has_archive }
							onChange={ ( v ) => update( i, 'has_archive', v ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Show in REST', 'wp-superpowers' ) }
							checked={ !! c.show_in_rest }
							onChange={ ( v ) => update( i, 'show_in_rest', v ) }
							__nextHasNoMarginBottom
						/>
					</div>
					<TextControl
						label={ __( 'Menu icon (dashicon)', 'wp-superpowers' ) }
						value={ c.menu_icon }
						onChange={ ( v ) => update( i, 'menu_icon', v ) }
						__nextHasNoMarginBottom
					/>
					<Button isDestructive variant="tertiary" onClick={ () => remove( i ) }>
						{ __( 'Remove', 'wp-superpowers' ) }
					</Button>
				</div>
			) ) }
			<div className="wps-actions">
				<Button variant="secondary" onClick={ add }>
					{ __( 'Add post type', 'wp-superpowers' ) }
				</Button>
				<Button variant="primary" onClick={ save } isBusy={ saving } disabled={ saving }>
					{ __( 'Save post types', 'wp-superpowers' ) }
				</Button>
			</div>
			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

function MenuEditorPanel() {
	const [ items, setItems ] = useState( [] );
	const [ config, setConfig ] = useState( {} );
	const [ role, setRole ] = useState( 'editor' );
	const [ saving, setSaving ] = useState( false );

	useEffect( () => {
		fetchMenuEditor().then( ( d ) => {
			setItems( d.items || [] );
			setConfig( d.config || {} );
		} );
	}, [] );

	const hidden = config[ role ] || [];

	const toggle = ( slug ) => {
		const set = new Set( hidden );
		if ( set.has( slug ) ) {
			set.delete( slug );
		} else {
			set.add( slug );
		}
		setConfig( { ...config, [ role ]: Array.from( set ) } );
	};

	const save = async () => {
		setSaving( true );
		try {
			const d = await saveMenuEditor( config );
			setConfig( d.config || {} );
		} finally {
			setSaving( false );
		}
	};

	return (
		<div className="wps-panel">
			<SelectControl
				label={ __( 'Role', 'wp-superpowers' ) }
				value={ role }
				options={ [
					{ label: __( 'Editor', 'wp-superpowers' ), value: 'editor' },
					{ label: __( 'Author', 'wp-superpowers' ), value: 'author' },
					{ label: __( 'Contributor', 'wp-superpowers' ), value: 'contributor' },
					{ label: __( 'Subscriber', 'wp-superpowers' ), value: 'subscriber' },
					{ label: __( 'Administrator', 'wp-superpowers' ), value: 'administrator' },
				] }
				onChange={ setRole }
				__nextHasNoMarginBottom
			/>
			<p className="wps-muted">
				{ __( 'Check menu items to hide for the selected role.', 'wp-superpowers' ) }
			</p>
			<ul className="wps-checklist">
				{ items.map( ( item ) => (
					<li key={ item.slug }>
						<label>
							<input
								type="checkbox"
								checked={ hidden.includes( item.slug ) }
								onChange={ () => toggle( item.slug ) }
							/>
							{ ' ' }
							{ item.title || item.slug }
							<code className="wps-slug">{ item.slug }</code>
						</label>
					</li>
				) ) }
			</ul>
			<Button variant="primary" onClick={ save } isBusy={ saving } disabled={ saving }>
				{ __( 'Save menu visibility', 'wp-superpowers' ) }
			</Button>
		</div>
	);
}

function MediaOrganizerPanel() {
	const [ tab, setTab ] = useState( 'alt' );
	const [ altItems, setAltItems ] = useState( [] );
	const [ unused, setUnused ] = useState( [] );
	const [ notice, setNotice ] = useState( null );
	const [ loading, setLoading ] = useState( false );

	const loadAlt = () => fetchMediaAltText().then( ( d ) => setAltItems( d.items || [] ) );
	const loadUnused = () => fetchMediaUnused().then( ( d ) => setUnused( d.items || [] ) );

	useEffect( () => {
		if ( tab === 'alt' ) {
			setLoading( true );
			loadAlt().finally( () => setLoading( false ) );
		}
		if ( tab === 'unused' ) {
			setLoading( true );
			loadUnused().finally( () => setLoading( false ) );
		}
	}, [ tab ] );

	const saveAlt = async ( id, alt ) => {
		await saveMediaAltText( id, alt );
		setAltItems( ( prev ) => prev.filter( ( i ) => i.id !== id ) );
		setNotice( { status: 'success', text: __( 'Alt text saved.', 'wp-superpowers' ) } );
	};

	const removeUnused = async ( id ) => {
		if ( ! window.confirm( __( 'Permanently delete this file?', 'wp-superpowers' ) ) ) {
			return;
		}
		await deleteMediaUnused( id );
		setUnused( ( prev ) => prev.filter( ( i ) => i.id !== id ) );
	};

	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ __( 'Manage unlimited folders from Media → Library (sidebar on List & Grid views). Use the tools below for cleanup.', 'wp-superpowers' ) }
			</p>
			<div className="wps-actions">
				<Button variant={ tab === 'alt' ? 'primary' : 'secondary' } onClick={ () => setTab( 'alt' ) }>
					{ __( 'Missing alt text', 'wp-superpowers' ) }
				</Button>
				<Button variant={ tab === 'unused' ? 'primary' : 'secondary' } onClick={ () => setTab( 'unused' ) }>
					{ __( 'Unused media', 'wp-superpowers' ) }
				</Button>
				<Button variant={ tab === 'replace' ? 'primary' : 'secondary' } onClick={ () => setTab( 'replace' ) }>
					{ __( 'Replace', 'wp-superpowers' ) }
				</Button>
			</div>

			{ notice && (
				<Notice status={ notice.status } isDismissible onRemove={ () => setNotice( null ) }>
					{ notice.text }
				</Notice>
			) }

			{ tab === 'alt' && (
				loading ? <Spinner /> : (
					<div className="wps-table-wrap">
						<table className="wps-table">
							<thead>
								<tr>
									<th>{ __( 'Preview', 'wp-superpowers' ) }</th>
									<th>{ __( 'Title', 'wp-superpowers' ) }</th>
									<th>{ __( 'Alt text', 'wp-superpowers' ) }</th>
									<th />
								</tr>
							</thead>
							<tbody>
								{ altItems.length === 0 && (
									<tr><td colSpan="4">{ __( 'No images missing alt text.', 'wp-superpowers' ) }</td></tr>
								) }
								{ altItems.map( ( item ) => (
									<tr key={ item.id }>
										<td>{ item.thumb && <img src={ item.thumb } alt="" width="48" height="48" /> }</td>
										<td>{ item.title }</td>
										<td>
											<input
												type="text"
												defaultValue=""
												onBlur={ ( e ) => {
													item._alt = e.target.value;
												} }
												style={ { width: '100%' } }
											/>
										</td>
										<td>
											<Button variant="secondary" onClick={ () => saveAlt( item.id, item._alt || '' ) }>
												{ __( 'Save', 'wp-superpowers' ) }
											</Button>
										</td>
									</tr>
								) ) }
							</tbody>
						</table>
					</div>
				)
			) }

			{ tab === 'unused' && (
				loading ? <Spinner /> : (
					<div className="wps-table-wrap">
						<table className="wps-table">
							<thead>
								<tr>
									<th>{ __( 'Preview', 'wp-superpowers' ) }</th>
									<th>{ __( 'Title', 'wp-superpowers' ) }</th>
									<th>{ __( 'MIME', 'wp-superpowers' ) }</th>
									<th />
								</tr>
							</thead>
							<tbody>
								{ unused.length === 0 && (
									<tr><td colSpan="4">{ __( 'No unused media found (scanned recent attachments).', 'wp-superpowers' ) }</td></tr>
								) }
								{ unused.map( ( item ) => (
									<tr key={ item.id }>
										<td>{ item.thumb && <img src={ item.thumb } alt="" width="48" height="48" /> }</td>
										<td><a href={ item.url } target="_blank" rel="noreferrer">{ item.title }</a></td>
										<td>{ item.mime }</td>
										<td>
											<Button isDestructive variant="tertiary" onClick={ () => removeUnused( item.id ) }>
												{ __( 'Delete', 'wp-superpowers' ) }
											</Button>
										</td>
									</tr>
								) ) }
							</tbody>
						</table>
					</div>
				)
			) }

			{ tab === 'replace' && (
				<p className="wps-muted">
					{ __( 'Open any attachment in Media → Library → Edit, then use the “Replace file” box in the Publish panel. The attachment ID and URL stay the same.', 'wp-superpowers' ) }
				</p>
			) }
		</div>
	);
}

function FieldGroupsPanel() {
	const [ groups, setGroups ] = useState( [] );
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	useEffect( () => {
		fetchFieldGroups().then( ( d ) => setGroups( d.groups || [] ) );
	}, [] );

	const addGroup = () =>
		setGroups( [
			...groups,
			{
				id: `group-${ Date.now() }`,
				label: __( 'Custom Fields', 'wp-superpowers' ),
				post_types: [ 'post' ],
				fields: [ { key: 'field_1', label: __( 'Field 1', 'wp-superpowers' ), type: 'text', options: '' } ],
			},
		] );

	const updateGroup = ( i, key, value ) => {
		const next = groups.slice();
		next[ i ] = { ...next[ i ], [ key ]: value };
		setGroups( next );
	};

	const addField = ( gi ) => {
		const next = groups.slice();
		next[ gi ] = {
			...next[ gi ],
			fields: [
				...( next[ gi ].fields || [] ),
				{ key: `field_${ Date.now() }`, label: __( 'New field', 'wp-superpowers' ), type: 'text', options: '' },
			],
		};
		setGroups( next );
	};

	const updateField = ( gi, fi, key, value ) => {
		const next = groups.slice();
		const fields = ( next[ gi ].fields || [] ).slice();
		fields[ fi ] = { ...fields[ fi ], [ key ]: value };
		next[ gi ] = { ...next[ gi ], fields };
		setGroups( next );
	};

	const removeGroup = ( i ) => setGroups( groups.filter( ( _, idx ) => idx !== i ) );

	const save = async () => {
		setSaving( true );
		try {
			const d = await saveFieldGroups( groups );
			setGroups( d.groups || [] );
			setNotice( { status: 'success', text: __( 'Field groups saved.', 'wp-superpowers' ) } );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setSaving( false );
		}
	};

	return (
		<div className="wps-panel">
			{ groups.map( ( g, gi ) => (
				<div className="wps-snippet" key={ g.id || gi }>
					<div className="wps-row">
						<TextControl
							label={ __( 'Group label', 'wp-superpowers' ) }
							value={ g.label }
							onChange={ ( v ) => updateGroup( gi, 'label', v ) }
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Post types (comma-separated)', 'wp-superpowers' ) }
							value={ ( g.post_types || [] ).join( ',' ) }
							onChange={ ( v ) =>
								updateGroup(
									gi,
									'post_types',
									v.split( ',' ).map( ( s ) => s.trim() ).filter( Boolean )
								)
							}
							__nextHasNoMarginBottom
						/>
					</div>
					{ ( g.fields || [] ).map( ( f, fi ) => (
						<div className="wps-row" key={ fi }>
							<TextControl
								label={ __( 'Key', 'wp-superpowers' ) }
								value={ f.key }
								onChange={ ( v ) => updateField( gi, fi, 'key', v ) }
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __( 'Label', 'wp-superpowers' ) }
								value={ f.label }
								onChange={ ( v ) => updateField( gi, fi, 'label', v ) }
								__nextHasNoMarginBottom
							/>
							<SelectControl
								label={ __( 'Type', 'wp-superpowers' ) }
								value={ f.type }
								options={ [
									{ label: __( 'Text', 'wp-superpowers' ), value: 'text' },
									{ label: __( 'Textarea', 'wp-superpowers' ), value: 'textarea' },
									{ label: __( 'Number', 'wp-superpowers' ), value: 'number' },
									{ label: __( 'URL', 'wp-superpowers' ), value: 'url' },
									{ label: __( 'Image URL', 'wp-superpowers' ), value: 'image' },
									{ label: __( 'True/False', 'wp-superpowers' ), value: 'true_false' },
									{ label: __( 'Select', 'wp-superpowers' ), value: 'select' },
								] }
								onChange={ ( v ) => updateField( gi, fi, 'type', v ) }
								__nextHasNoMarginBottom
							/>
							{ f.type === 'select' && (
								<TextareaControl
									label={ __( 'Options (one per line)', 'wp-superpowers' ) }
									value={ f.options || '' }
									onChange={ ( v ) => updateField( gi, fi, 'options', v ) }
									__nextHasNoMarginBottom
								/>
							) }
						</div>
					) ) }
					<div className="wps-actions">
						<Button variant="secondary" onClick={ () => addField( gi ) }>
							{ __( 'Add field', 'wp-superpowers' ) }
						</Button>
						<Button isDestructive variant="tertiary" onClick={ () => removeGroup( gi ) }>
							{ __( 'Remove group', 'wp-superpowers' ) }
						</Button>
					</div>
				</div>
			) ) }
			<div className="wps-actions">
				<Button variant="secondary" onClick={ addGroup }>
					{ __( 'Add group', 'wp-superpowers' ) }
				</Button>
				<Button variant="primary" onClick={ save } isBusy={ saving } disabled={ saving }>
					{ __( 'Save field groups', 'wp-superpowers' ) }
				</Button>
			</div>
			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

function SmtpTestPanel() {
	const [ to, setTo ] = useState( '' );
	const [ busy, setBusy ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	const send = async () => {
		setBusy( true );
		setNotice( null );
		try {
			const d = await sendSmtpTest( to || undefined );
			setNotice( {
				status: d.sent ? 'success' : 'error',
				text: d.sent
					? `${ __( 'Test email sent to', 'wp-superpowers' ) } ${ d.to }`
					: __( 'Failed to send test email. Check SMTP settings.', 'wp-superpowers' ),
			} );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setBusy( false );
		}
	};

	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ __( 'Save SMTP settings above, then send a test email.', 'wp-superpowers' ) }
			</p>
			<TextControl
				label={ __( 'Test recipient (optional)', 'wp-superpowers' ) }
				value={ to }
				onChange={ setTo }
				placeholder={ __( 'Defaults to admin email', 'wp-superpowers' ) }
				__nextHasNoMarginBottom
			/>
			<Button variant="primary" onClick={ send } isBusy={ busy } disabled={ busy }>
				{ __( 'Send test email', 'wp-superpowers' ) }
			</Button>
			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

function ContactFormsPanel() {
	const [ tab, setTab ] = useState( 'forms' );
	const [ forms, setForms ] = useState( [] );
	const [ submissions, setSubmissions ] = useState( [] );
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	useEffect( () => {
		fetchContactForms().then( ( d ) => setForms( d.forms || [] ) );
	}, [] );

	useEffect( () => {
		if ( tab === 'subs' ) {
			fetchContactSubmissions().then( ( d ) => setSubmissions( d.submissions || [] ) );
		}
	}, [ tab ] );

	const addForm = () =>
		setForms( [
			...forms,
			{
				id: `form-${ Date.now() }`,
				label: __( 'Contact', 'wp-superpowers' ),
				recipient: '',
				subject: '',
				success_message: __( 'Thank you! Your message has been sent.', 'wp-superpowers' ),
				button_label: __( 'Send', 'wp-superpowers' ),
				fields: [
					{ key: 'name', label: __( 'Name', 'wp-superpowers' ), type: 'text', required: true },
					{ key: 'email', label: __( 'Email', 'wp-superpowers' ), type: 'email', required: true },
					{ key: 'message', label: __( 'Message', 'wp-superpowers' ), type: 'textarea', required: true },
				],
			},
		] );

	const updateForm = ( i, key, value ) => {
		const next = forms.slice();
		next[ i ] = { ...next[ i ], [ key ]: value };
		setForms( next );
	};

	const removeForm = ( i ) => setForms( forms.filter( ( _, idx ) => idx !== i ) );

	const save = async () => {
		setSaving( true );
		try {
			const d = await saveContactForms( forms );
			setForms( d.forms || [] );
			setNotice( { status: 'success', text: __( 'Forms saved.', 'wp-superpowers' ) } );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setSaving( false );
		}
	};

	return (
		<div className="wps-panel">
			<div className="wps-actions">
				<Button variant={ tab === 'forms' ? 'primary' : 'secondary' } onClick={ () => setTab( 'forms' ) }>
					{ __( 'Forms', 'wp-superpowers' ) }
				</Button>
				<Button variant={ tab === 'subs' ? 'primary' : 'secondary' } onClick={ () => setTab( 'subs' ) }>
					{ __( 'Submissions', 'wp-superpowers' ) }
				</Button>
			</div>

			{ tab === 'forms' && (
				<>
					{ forms.map( ( f, i ) => (
						<div className="wps-snippet" key={ f.id || i }>
							<div className="wps-row">
								<TextControl
									label={ __( 'Label', 'wp-superpowers' ) }
									value={ f.label }
									onChange={ ( v ) => updateForm( i, 'label', v ) }
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Form ID (for shortcode)', 'wp-superpowers' ) }
									value={ f.id }
									onChange={ ( v ) => updateForm( i, 'id', v ) }
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __( 'Recipient email', 'wp-superpowers' ) }
									value={ f.recipient }
									onChange={ ( v ) => updateForm( i, 'recipient', v ) }
									__nextHasNoMarginBottom
								/>
							</div>
							<p className="wps-muted">
								<code>{ `[wp_superpowers_contact_form id="${ f.id }"]` }</code>
							</p>
							<Button isDestructive variant="tertiary" onClick={ () => removeForm( i ) }>
								{ __( 'Remove form', 'wp-superpowers' ) }
							</Button>
						</div>
					) ) }
					<div className="wps-actions">
						<Button variant="secondary" onClick={ addForm }>
							{ __( 'Add form', 'wp-superpowers' ) }
						</Button>
						<Button variant="primary" onClick={ save } isBusy={ saving } disabled={ saving }>
							{ __( 'Save forms', 'wp-superpowers' ) }
						</Button>
					</div>
				</>
			) }

			{ tab === 'subs' && (
				<>
					<div className="wps-actions">
						<Button
							isDestructive
							variant="tertiary"
							onClick={ async () => {
								await clearContactSubmissions();
								setSubmissions( [] );
							} }
						>
							{ __( 'Clear submissions', 'wp-superpowers' ) }
						</Button>
					</div>
					<div className="wps-table-wrap">
						<table className="wps-table">
							<thead>
								<tr>
									<th>{ __( 'Form', 'wp-superpowers' ) }</th>
									<th>{ __( 'When', 'wp-superpowers' ) }</th>
									<th>{ __( 'Data', 'wp-superpowers' ) }</th>
								</tr>
							</thead>
							<tbody>
								{ submissions.length === 0 && (
									<tr><td colSpan="3">{ __( 'No submissions yet.', 'wp-superpowers' ) }</td></tr>
								) }
								{ submissions.map( ( s, i ) => (
									<tr key={ i }>
										<td><code>{ s.form_id }</code></td>
										<td>{ s.created }</td>
										<td><pre className="wps-code">{ JSON.stringify( s.values, null, 2 ) }</pre></td>
									</tr>
								) ) }
							</tbody>
						</table>
					</div>
				</>
			) }

			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

function RolesPanel() {
	const [ roles, setRoles ] = useState( [] );
	const [ caps, setCaps ] = useState( [] );
	const [ selected, setSelected ] = useState( '' );
	const [ newSlug, setNewSlug ] = useState( '' );
	const [ newName, setNewName ] = useState( '' );
	const [ busy, setBusy ] = useState( false );

	const load = () =>
		fetchRoles().then( ( d ) => {
			setRoles( d.roles || [] );
			setCaps( d.capabilities || [] );
			if ( ! selected && d.roles?.length ) {
				setSelected( d.roles[ 0 ].slug );
			}
		} );

	useEffect( () => {
		load();
	}, [] );

	const role = roles.find( ( r ) => r.slug === selected );
	const roleCaps = new Set( role?.capabilities || [] );

	const toggleCap = ( cap ) => {
		const next = new Set( roleCaps );
		if ( next.has( cap ) ) {
			next.delete( cap );
		} else {
			next.add( cap );
		}
		setRoles(
			roles.map( ( r ) =>
				r.slug === selected ? { ...r, capabilities: Array.from( next ) } : r
			)
		);
	};

	const saveCaps = async () => {
		setBusy( true );
		try {
			const d = await saveRoles( {
				action: 'set_caps',
				slug: selected,
				capabilities: Array.from( roleCaps ),
			} );
			setRoles( d.roles || [] );
			setCaps( d.capabilities || [] );
		} finally {
			setBusy( false );
		}
	};

	const addRole = async () => {
		if ( ! newSlug || ! newName ) {
			return;
		}
		setBusy( true );
		try {
			const d = await saveRoles( { action: 'add_role', slug: newSlug, name: newName } );
			setRoles( d.roles || [] );
			setSelected( newSlug );
			setNewSlug( '' );
			setNewName( '' );
		} finally {
			setBusy( false );
		}
	};

	const removeRole = async () => {
		if ( ! window.confirm( __( 'Remove this custom role?', 'wp-superpowers' ) ) ) {
			return;
		}
		setBusy( true );
		try {
			const d = await saveRoles( { action: 'remove_role', slug: selected } );
			setRoles( d.roles || [] );
			setSelected( d.roles?.[ 0 ]?.slug || '' );
		} finally {
			setBusy( false );
		}
	};

	return (
		<div className="wps-panel">
			<div className="wps-row">
				<SelectControl
					label={ __( 'Role', 'wp-superpowers' ) }
					value={ selected }
					options={ roles.map( ( r ) => ( { label: r.name, value: r.slug } ) ) }
					onChange={ setSelected }
					__nextHasNoMarginBottom
				/>
				<Button variant="primary" onClick={ saveCaps } isBusy={ busy } disabled={ busy }>
					{ __( 'Save capabilities', 'wp-superpowers' ) }
				</Button>
				<Button isDestructive variant="tertiary" onClick={ removeRole } disabled={ busy }>
					{ __( 'Remove role', 'wp-superpowers' ) }
				</Button>
			</div>
			<ul className="wps-checklist" style={ { maxHeight: 240, overflow: 'auto' } }>
				{ caps.map( ( cap ) => (
					<li key={ cap }>
						<label>
							<input
								type="checkbox"
								checked={ roleCaps.has( cap ) }
								onChange={ () => toggleCap( cap ) }
							/>
							{ ' ' }
							<code>{ cap }</code>
						</label>
					</li>
				) ) }
			</ul>
			<hr />
			<div className="wps-row">
				<TextControl
					label={ __( 'New role slug', 'wp-superpowers' ) }
					value={ newSlug }
					onChange={ setNewSlug }
					__nextHasNoMarginBottom
				/>
				<TextControl
					label={ __( 'New role name', 'wp-superpowers' ) }
					value={ newName }
					onChange={ setNewName }
					__nextHasNoMarginBottom
				/>
				<Button variant="secondary" onClick={ addRole } disabled={ busy }>
					{ __( 'Add role', 'wp-superpowers' ) }
				</Button>
			</div>
		</div>
	);
}

function BackupPanel() {
	const [ busy, setBusy ] = useState( false );
	const [ notice, setNotice ] = useState( null );
	const [ importJson, setImportJson ] = useState( '' );

	const doExport = async () => {
		setBusy( true );
		try {
			const data = await fetchBackupExport();
			const blob = new Blob( [ JSON.stringify( data, null, 2 ) ], { type: 'application/json' } );
			const url = URL.createObjectURL( blob );
			const a = document.createElement( 'a' );
			a.href = url;
			a.download = `wp-superpowers-export-${ Date.now() }.json`;
			a.click();
			URL.revokeObjectURL( url );
			setNotice( { status: 'success', text: __( 'Export downloaded.', 'wp-superpowers' ) } );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message } );
		} finally {
			setBusy( false );
		}
	};

	const doImport = async () => {
		setBusy( true );
		setNotice( null );
		try {
			const payload = JSON.parse( importJson );
			const d = await importBackup( payload );
			setNotice( {
				status: 'success',
				text: `${ __( 'Imported posts:', 'wp-superpowers' ) } ${ d.imported_posts }, ${ __( 'settings:', 'wp-superpowers' ) } ${ d.imported_settings }`,
			} );
		} catch ( e ) {
			setNotice( { status: 'error', text: e.message || __( 'Invalid JSON.', 'wp-superpowers' ) } );
		} finally {
			setBusy( false );
		}
	};

	return (
		<div className="wps-panel">
			<p className="wps-muted">
				{ __( 'Exports posts/pages and Superpowers settings as JSON. This is not a full site backup.', 'wp-superpowers' ) }
			</p>
			<Button variant="primary" onClick={ doExport } isBusy={ busy } disabled={ busy }>
				{ __( 'Download export', 'wp-superpowers' ) }
			</Button>
			<hr />
			<TextareaControl
				label={ __( 'Paste import JSON', 'wp-superpowers' ) }
				value={ importJson }
				onChange={ setImportJson }
				rows={ 8 }
				__nextHasNoMarginBottom
			/>
			<Button variant="secondary" onClick={ doImport } isBusy={ busy } disabled={ busy || ! importJson }>
				{ __( 'Import', 'wp-superpowers' ) }
			</Button>
			{ notice && (
				<Notice status={ notice.status } isDismissible={ false }>
					{ notice.text }
				</Notice>
			) }
		</div>
	);
}

const ACTION_PANELS = {
	'database-cleanup': DatabaseCleanupPanel,
	'error-log-viewer': ErrorLogPanel,
	'rest-api-inspector': RestRoutesPanel,
	'redirect-manager': RedirectsPanel,
	'404-monitor': NotFoundPanel,
	'code-snippets': SnippetsPanel,
	'quick-cpt': CptPanel,
	'menu-editor': MenuEditorPanel,
	'media-library-organizer': MediaOrganizerPanel,
	'custom-fields-builder': FieldGroupsPanel,
	'smtp-mailer': SmtpTestPanel,
	'contact-form-builder': ContactFormsPanel,
	'role-editor': RolesPanel,
	'backup-export': BackupPanel,
};

export default function ModuleCard( { module, onUpdated } ) {
	const [ enabled, setEnabled ] = useState( module.enabled );
	const [ settings, setSettings ] = useState( module.settings || {} );
	const [ open, setOpen ] = useState( false );
	const [ busy, setBusy ] = useState( false );
	const [ error, setError ] = useState( null );

	const hasSchema = module.schema && Object.keys( module.schema ).length > 0;
	const ActionPanel = ACTION_PANELS[ module.id ];
	const hasExtras = hasSchema || !! ActionPanel;

	const toggle = async ( next ) => {
		setBusy( true );
		setError( null );
		setEnabled( next );
		try {
			const updated = await updateModule( module.id, { enabled: next } );
			onUpdated( updated );
		} catch ( e ) {
			setEnabled( ! next );
			setError( e.message || __( 'Could not update module.', 'wp-superpowers' ) );
		} finally {
			setBusy( false );
		}
	};

	const changeSetting = ( key, value ) => {
		setSettings( ( prev ) => ( { ...prev, [ key ]: value } ) );
	};

	const saveSettings = async () => {
		setBusy( true );
		setError( null );
		try {
			const updated = await updateModule( module.id, { settings } );
			setSettings( updated.settings || settings );
			onUpdated( updated );
		} catch ( e ) {
			setError( e.message || __( 'Could not save settings.', 'wp-superpowers' ) );
		} finally {
			setBusy( false );
		}
	};

	const resetSettings = async () => {
		if (
			! window.confirm(
				__(
					'Reset this module’s settings to defaults? The On/Off toggle will not change.',
					'wp-superpowers'
				)
			)
		) {
			return;
		}
		setBusy( true );
		setError( null );
		try {
			const updated = await resetModuleSettings( module.id );
			setSettings( updated.settings || {} );
			onUpdated( updated );
		} catch ( e ) {
			setError( e.message || __( 'Could not reset settings.', 'wp-superpowers' ) );
		} finally {
			setBusy( false );
		}
	};

	return (
		<>
			<Card className={ `wps-card ${ enabled ? 'is-enabled' : '' }` }>
				<CardHeader>
					<div className="wps-card__header">
						<div>
							<h3 className="wps-card__title">{ module.name }</h3>
							<p className="wps-card__desc">{ module.description }</p>
						</div>
						<div className="wps-card__toggle">
							<ToggleControl
								label={ enabled ? __( 'On', 'wp-superpowers' ) : __( 'Off', 'wp-superpowers' ) }
								checked={ enabled }
								onChange={ toggle }
								disabled={ busy }
								__nextHasNoMarginBottom
							/>
							{ error && ! open && (
								<Notice status="error" isDismissible={ false }>
									{ error }
								</Notice>
							) }
						</div>
					</div>
				</CardHeader>
				{ hasExtras && (
					<CardBody>
						<Button
							variant="secondary"
							isSmall
							onClick={ () => {
								setError( null );
								setOpen( true );
							} }
							className="wps-card__toggle-settings"
						>
							{ __( 'Configure', 'wp-superpowers' ) }
						</Button>
					</CardBody>
				) }
			</Card>
			{ open && (
				<Modal
					title={ module.name }
					onRequestClose={ () => {
						setError( null );
						setOpen( false );
					} }
					className="wps-modal"
				>
					<div className="wps-modal__body">
						{ module.description && (
							<p className="wps-modal__desc">{ module.description }</p>
						) }

						{ hasSchema && (
							<section className="wps-modal-section">
								{ hasSchema && ActionPanel && (
									<h3 className="wps-modal-section__title">
										{ __( 'Settings', 'wp-superpowers' ) }
									</h3>
								) }
								<SettingsFields
									schema={ module.schema }
									settings={ settings }
									onChange={ changeSetting }
								/>
								<div className="wps-modal__footer">
									<Button
										variant="primary"
										onClick={ saveSettings }
										isBusy={ busy }
										disabled={ busy }
									>
										{ __( 'Save settings', 'wp-superpowers' ) }
									</Button>
									<Button
										variant="secondary"
										onClick={ resetSettings }
										disabled={ busy }
									>
										{ __( 'Reset to default', 'wp-superpowers' ) }
									</Button>
								</div>
							</section>
						) }

						{ ActionPanel && (
							<section className="wps-modal-section">
								{ hasSchema && ActionPanel && (
									<h3 className="wps-modal-section__title">
										{ __( 'Tools', 'wp-superpowers' ) }
									</h3>
								) }
								{ enabled ? (
									<ActionPanel />
								) : (
									<p className="wps-muted">
										{ __( 'Enable this module to use its tools.', 'wp-superpowers' ) }
									</p>
								) }
							</section>
						) }

						{ error && (
							<Notice status="error" isDismissible={ false }>
								{ error }
							</Notice>
						) }
					</div>
				</Modal>
			) }
		</>
	);
}
