import { useState } from '@wordpress/element';
import { Button, Spinner, TabPanel, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	clearContactSubmissions,
	fetchContactForms,
	fetchContactSubmissions,
	saveContactForms,
} from '../../api/modules';
import useAsyncResource from '../../hooks/useAsyncResource';
import useBusyAction from '../../hooks/useBusyAction';
import useEditableList from '../../hooks/useEditableList';
import useNotice from '../../hooks/useNotice';
import NoticeBanner from '../NoticeBanner';
import StickyFooter from '../StickyFooter';

export default function ContactFormsPanel() {
	const [ tab, setTab ] = useState( 'forms' );
	const { items: forms, setItems: setForms, updateItem: updateForm, loading, error } =
		useEditableList( fetchContactForms, 'forms', [] );
	const submissionsResource = useAsyncResource(
		() => 'subs' === tab ? fetchContactSubmissions() : Promise.resolve( { submissions: [] } ),
		[ tab ]
	);
	const { notice, dismissNotice, showError, showSuccess } = useNotice();
	const { busy, run } = useBusyAction();
	const submissions = submissionsResource.data?.submissions || [];
	const tabs = [
		{ name: 'forms', title: __( 'Forms', 'wp-superpowers' ) },
		{ name: 'subs', title: __( 'Submissions', 'wp-superpowers' ) },
	];
	const save = () => run( async () => {
		const next = await saveContactForms( forms );
		setForms( next.forms || [] );
		showSuccess( __( 'Forms saved.', 'wp-superpowers' ) );
	}, true, ( caught ) =>
		showError( caught, __( 'Could not save forms.', 'wp-superpowers' ) )
	);
	const clear = () => run( async () => {
		await clearContactSubmissions();
		submissionsResource.setData( { submissions: [] } );
	}, true, ( caught ) =>
		showError( caught, __( 'Could not clear submissions.', 'wp-superpowers' ) )
	);
	if ( loading ) {
		return <Spinner />;
	}
	if ( error ) {
		return <NoticeBanner notice={ error } />;
	}
	return (
		<div className="wps-panel">
			<TabPanel
				className="wps-tabs"
				activeClass="is-active"
				initialTabName={ tab }
				onSelect={ setTab }
				tabs={ tabs }
			>
				{ ( selectedTab ) => 'forms' === selectedTab.name ? (
					<div className="wps-tab-content">
						{ ! forms.length && (
							<p className="wps-empty-state">{ __( 'No forms yet. Add a form to get started.', 'wp-superpowers' ) }</p>
						) }
						{ forms.map( ( form, index ) => <div className="wps-snippet" key={ form.id || index }>
							<div className="wps-snippet__header">
								<div>
									<h4 className="wps-snippet__title">{ form.label || __( 'Untitled form', 'wp-superpowers' ) }</h4>
									<code className="wps-shortcode">{ `[wp_superpowers_contact_form id="${ form.id || '' }"]` }</code>
								</div>
								<Button
									isDestructive
									variant="tertiary"
									isSmall
									onClick={ () => setForms( forms.filter( ( _, formIndex ) => formIndex !== index ) ) }
								>
									{ __( 'Remove', 'wp-superpowers' ) }
								</Button>
							</div>
							<div className="wps-row">
								<TextControl label={ __( 'Label', 'wp-superpowers' ) } value={ form.label || '' } onChange={ ( value ) => updateForm( index, 'label', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
								<TextControl label={ __( 'Form ID', 'wp-superpowers' ) } help={ __( 'Used in the shortcode.', 'wp-superpowers' ) } value={ form.id || '' } onChange={ ( value ) => updateForm( index, 'id', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
								<TextControl label={ __( 'Recipient email', 'wp-superpowers' ) } value={ form.recipient || '' } onChange={ ( value ) => updateForm( index, 'recipient', value ) } __nextHasNoMarginBottom __next40pxDefaultSize />
							</div>
						</div> ) }
						<StickyFooter className="wps-actions wps-panel__footer">
							<Button variant="secondary" onClick={ () => setForms( [ ...forms, { id: `form-${ Date.now() }`, label: __( 'Contact', 'wp-superpowers' ), recipient: '', subject: '', success_message: __( 'Thank you! Your message has been sent.', 'wp-superpowers' ), button_label: __( 'Send', 'wp-superpowers' ), fields: [ { key: 'name', label: __( 'Name', 'wp-superpowers' ), type: 'text', required: true }, { key: 'email', label: __( 'Email', 'wp-superpowers' ), type: 'email', required: true }, { key: 'message', label: __( 'Message', 'wp-superpowers' ), type: 'textarea', required: true } ] } ] ) }>{ __( 'Add form', 'wp-superpowers' ) }</Button>
							<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save forms', 'wp-superpowers' ) }</Button>
						</StickyFooter>
					</div>
				) : (
					<div className="wps-tab-content">
						<div className="wps-tab-toolbar">
							<p className="wps-muted">{ __( 'Review messages submitted through your contact forms.', 'wp-superpowers' ) }</p>
							<Button isDestructive variant="tertiary" onClick={ clear } isBusy={ busy } disabled={ busy || ! submissions.length }>{ __( 'Clear submissions', 'wp-superpowers' ) }</Button>
						</div>
						{ submissionsResource.loading ? (
							<div className="wps-loading-inline"><Spinner /></div>
						) : submissionsResource.error ? (
							<NoticeBanner notice={ submissionsResource.error } />
						) : ! submissions.length ? (
							<p className="wps-empty-state">{ __( 'No submissions yet.', 'wp-superpowers' ) }</p>
						) : (
							<div className="wps-table-wrap">
								<table className="wps-table">
									<thead><tr><th>{ __( 'Form', 'wp-superpowers' ) }</th><th>{ __( 'Received', 'wp-superpowers' ) }</th><th>{ __( 'Submitted data', 'wp-superpowers' ) }</th></tr></thead>
									<tbody>
										{ submissions.map( ( submission, index ) => <tr key={ index }>
											<td><code>{ submission.form_id }</code></td>
											<td>{ submission.created }</td>
											<td>
												<dl className="wps-submission-data">
													{ Object.entries( submission.values || {} ).map( ( [ key, value ] ) => (
														<div key={ key }>
															<dt>{ key }</dt>
															<dd>{ Array.isArray( value ) ? value.join( ', ' ) : String( value ?? '' ) }</dd>
														</div>
													) ) }
												</dl>
											</td>
										</tr> ) }
									</tbody>
								</table>
							</div>
						) }
					</div>
				) }
			</TabPanel>
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
