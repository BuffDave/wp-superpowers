import { useState } from '@wordpress/element';
import { Button, Spinner, TextControl } from '@wordpress/components';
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
			<div className="wps-actions" role="tablist" aria-label={ __( 'Contact form sections', 'wp-superpowers' ) }>
				<Button role="tab" aria-selected={ 'forms' === tab } variant={ 'forms' === tab ? 'primary' : 'secondary' } onClick={ () => setTab( 'forms' ) }>{ __( 'Forms', 'wp-superpowers' ) }</Button>
				<Button role="tab" aria-selected={ 'subs' === tab } variant={ 'subs' === tab ? 'primary' : 'secondary' } onClick={ () => setTab( 'subs' ) }>{ __( 'Submissions', 'wp-superpowers' ) }</Button>
			</div>
			{ 'forms' === tab && <>
				{ forms.map( ( form, index ) => <div className="wps-snippet" key={ form.id || index }>
					<div className="wps-row">
						<TextControl label={ __( 'Label', 'wp-superpowers' ) } value={ form.label || '' } onChange={ ( value ) => updateForm( index, 'label', value ) } __nextHasNoMarginBottom />
						<TextControl label={ __( 'Form ID (for shortcode)', 'wp-superpowers' ) } value={ form.id || '' } onChange={ ( value ) => updateForm( index, 'id', value ) } __nextHasNoMarginBottom />
						<TextControl label={ __( 'Recipient email', 'wp-superpowers' ) } value={ form.recipient || '' } onChange={ ( value ) => updateForm( index, 'recipient', value ) } __nextHasNoMarginBottom />
					</div>
					<p className="wps-muted"><code>{ `[wp_superpowers_contact_form id="${ form.id }"]` }</code></p>
					<Button isDestructive variant="tertiary" onClick={ () => setForms( forms.filter( ( _, formIndex ) => formIndex !== index ) ) }>{ __( 'Remove form', 'wp-superpowers' ) }</Button>
				</div> ) }
				<div className="wps-actions">
					<Button variant="secondary" onClick={ () => setForms( [ ...forms, { id: `form-${ Date.now() }`, label: __( 'Contact', 'wp-superpowers' ), recipient: '', subject: '', success_message: __( 'Thank you! Your message has been sent.', 'wp-superpowers' ), button_label: __( 'Send', 'wp-superpowers' ), fields: [ { key: 'name', label: __( 'Name', 'wp-superpowers' ), type: 'text', required: true }, { key: 'email', label: __( 'Email', 'wp-superpowers' ), type: 'email', required: true }, { key: 'message', label: __( 'Message', 'wp-superpowers' ), type: 'textarea', required: true } ] } ] ) }>{ __( 'Add form', 'wp-superpowers' ) }</Button>
					<Button variant="primary" onClick={ save } isBusy={ busy } disabled={ busy }>{ __( 'Save forms', 'wp-superpowers' ) }</Button>
				</div>
			</> }
			{ 'subs' === tab && <>
				<div className="wps-actions"><Button isDestructive variant="tertiary" onClick={ clear } isBusy={ busy } disabled={ busy }>{ __( 'Clear submissions', 'wp-superpowers' ) }</Button></div>
				{ submissionsResource.loading ? <Spinner /> : submissionsResource.error ? <NoticeBanner notice={ submissionsResource.error } /> : <div className="wps-table-wrap"><table className="wps-table">
					<thead><tr><th>{ __( 'Form', 'wp-superpowers' ) }</th><th>{ __( 'When', 'wp-superpowers' ) }</th><th>{ __( 'Data', 'wp-superpowers' ) }</th></tr></thead>
					<tbody>
						{ ! submissions.length && <tr><td colSpan="3">{ __( 'No submissions yet.', 'wp-superpowers' ) }</td></tr> }
						{ submissions.map( ( submission, index ) => <tr key={ index }><td><code>{ submission.form_id }</code></td><td>{ submission.created }</td><td><pre className="wps-code">{ JSON.stringify( submission.values, null, 2 ) }</pre></td></tr> ) }
					</tbody>
				</table></div> }
			</> }
			<NoticeBanner notice={ notice } onRemove={ dismissNotice } />
		</div>
	);
}
