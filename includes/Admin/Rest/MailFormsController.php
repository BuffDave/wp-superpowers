<?php
/**
 * Mail and forms REST actions.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_Error;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Superpowers\Core\OptionsStore;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST routes for SMTP and contact forms.
 *
 * @since 1.1.0
 */
class MailFormsController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/smtp-test',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'send_smtp_test',
				'module'   => 'smtp-mailer',
			),
			array(
				'path'     => '/actions/contact-forms',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_contact_forms',
				'module'   => 'contact-form-builder',
			),
			array(
				'path'     => '/actions/contact-forms',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_contact_forms',
				'module'   => 'contact-form-builder',
			),
			array(
				'path'     => '/actions/contact-submissions',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_contact_submissions',
				'module'   => 'contact-form-builder',
			),
			array(
				'path'     => '/actions/contact-submissions',
				'methods'  => WP_REST_Server::DELETABLE,
				'callback' => 'clear_contact_submissions',
				'module'   => 'contact-form-builder',
			),
		);
	}
	/**
	 * Send a test SMTP email.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function send_smtp_test( $request ) {
		$to_param = $request->get_param( 'to' );
		$to       = sanitize_email( (string) ( $to_param ? $to_param : get_option( 'admin_email' ) ) );

		$ok = wp_mail(
			$to,
			__( 'WP Superpowers SMTP test', 'wp-superpowers' ),
			__( 'If you received this email, SMTP is working.', 'wp-superpowers' )
		);
		return new WP_REST_Response(
			array(
				'sent' => (bool) $ok,
				'to'   => $to,
			),
			200
		);
	}

	/**
	 * Get contact forms.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_contact_forms( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response( array( 'forms' => OptionsStore::get_array( OptionsStore::CONTACT_FORMS ) ), 200 );
	}

	/**
	 * Save contact forms.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_contact_forms( $request ) {
		$raw   = $request->get_param( 'forms' );
		$forms = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $form ) {
				$id     = sanitize_key( $form['id'] ?? wp_generate_uuid4() );
				$fields = array();
				if ( is_array( $form['fields'] ?? null ) ) {
					foreach ( $form['fields'] as $field ) {
						$key = sanitize_key( $field['key'] ?? '' );
						if ( ! $key ) {
							continue;
						}
						$fields[] = array(
							'key'      => $key,
							'label'    => sanitize_text_field( $field['label'] ?? $key ),
							'type'     => in_array( $field['type'] ?? 'text', array( 'text', 'email', 'textarea' ), true ) ? $field['type'] : 'text',
							'required' => ! empty( $field['required'] ),
						);
					}
				}
				$forms[] = array(
					'id'              => $id,
					'label'           => sanitize_text_field( $form['label'] ?? 'Contact' ),
					'recipient'       => sanitize_email( $form['recipient'] ?? get_option( 'admin_email' ) ),
					'subject'         => sanitize_text_field( $form['subject'] ?? '' ),
					'success_message' => sanitize_text_field( $form['success_message'] ?? __( 'Thank you! Your message has been sent.', 'wp-superpowers' ) ),
					'button_label'    => sanitize_text_field( $form['button_label'] ?? __( 'Send', 'wp-superpowers' ) ),
					'fields'          => $fields,
				);
			}
		}
		OptionsStore::set_array( OptionsStore::CONTACT_FORMS, $forms );
		return new WP_REST_Response( array( 'forms' => $forms ), 200 );
	}

	/**
	 * Get contact submissions.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_contact_submissions( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$subs = array_reverse( OptionsStore::get_array( OptionsStore::CONTACT_SUBMISSIONS ) );
		return new WP_REST_Response( array( 'submissions' => $subs ), 200 );
	}

	/**
	 * Clear contact submissions.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function clear_contact_submissions( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		OptionsStore::set_array( OptionsStore::CONTACT_SUBMISSIONS, array() );
		return new WP_REST_Response( array( 'submissions' => array() ), 200 );
	}
}
