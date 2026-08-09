<?php
/**
 * Content editor REST actions.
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
 * REST routes for custom content configuration.
 *
 * @since 1.1.0
 */
class ContentEditorController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		return array(
			array(
				'path'     => '/actions/cpts',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_cpts',
				'module'   => 'quick-cpt',
			),
			array(
				'path'     => '/actions/cpts',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_cpts',
				'module'   => 'quick-cpt',
			),
			array(
				'path'     => '/actions/field-groups',
				'methods'  => WP_REST_Server::READABLE,
				'callback' => 'get_field_groups',
				'module'   => 'custom-fields-builder',
			),
			array(
				'path'     => '/actions/field-groups',
				'methods'  => WP_REST_Server::CREATABLE,
				'callback' => 'save_field_groups',
				'module'   => 'custom-fields-builder',
			),
		);
	}
	/**
	 * Get custom post types config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_cpts( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response( array( 'cpts' => OptionsStore::get_array( OptionsStore::CUSTOM_POST_TYPES ) ), 200 );
	}

	/**
	 * Save custom post types config.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_cpts( $request ) {
		$raw  = $request->get_param( 'cpts' );
		$cpts = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $row ) {
				$slug = sanitize_key( $row['slug'] ?? '' );
				if ( ! $slug ) {
					continue;
				}
				$cpts[] = array(
					'slug'         => $slug,
					'label'        => sanitize_text_field( $row['label'] ?? $slug ),
					'singular'     => sanitize_text_field( $row['singular'] ?? $slug ),
					'public'       => ! isset( $row['public'] ) || (bool) $row['public'],
					'has_archive'  => ! empty( $row['has_archive'] ),
					'show_in_rest' => ! isset( $row['show_in_rest'] ) || (bool) $row['show_in_rest'],
					'menu_icon'    => sanitize_text_field( $row['menu_icon'] ?? 'dashicons-admin-post' ),
					'supports'     => is_array( $row['supports'] ?? null ) ? array_map( 'sanitize_key', $row['supports'] ) : array( 'title', 'editor' ),
					'taxonomies'   => is_array( $row['taxonomies'] ?? null ) ? array_map( 'sanitize_key', $row['taxonomies'] ) : array(),
				);
			}
		}
		OptionsStore::set_array( OptionsStore::CUSTOM_POST_TYPES, $cpts );
		flush_rewrite_rules();
		return new WP_REST_Response( array( 'cpts' => $cpts ), 200 );
	}

	/**
	 * Get custom field groups.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_field_groups( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		return new WP_REST_Response( array( 'groups' => OptionsStore::get_array( OptionsStore::FIELD_GROUPS ) ), 200 );
	}

	/**
	 * Save custom field groups.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function save_field_groups( $request ) {
		$raw    = $request->get_param( 'groups' );
		$groups = array();
		if ( is_array( $raw ) ) {
			foreach ( $raw as $group ) {
				$id     = sanitize_key( $group['id'] ?? wp_generate_uuid4() );
				$fields = array();
				if ( is_array( $group['fields'] ?? null ) ) {
					foreach ( $group['fields'] as $field ) {
						$key = sanitize_key( $field['key'] ?? '' );
						if ( ! $key ) {
							continue;
						}
						$fields[] = array(
							'key'     => $key,
							'label'   => sanitize_text_field( $field['label'] ?? $key ),
							'type'    => in_array( $field['type'] ?? 'text', array( 'text', 'textarea', 'number', 'url', 'image', 'true_false', 'select' ), true ) ? $field['type'] : 'text',
							'options' => sanitize_textarea_field( $field['options'] ?? '' ),
						);
					}
				}
				$groups[] = array(
					'id'         => $id,
					'label'      => sanitize_text_field( $group['label'] ?? __( 'Custom Fields', 'wp-superpowers' ) ),
					'post_types' => is_array( $group['post_types'] ?? null ) ? array_map( 'sanitize_key', $group['post_types'] ) : array( 'post' ),
					'fields'     => $fields,
				);
			}
		}
		OptionsStore::set_array( OptionsStore::FIELD_GROUPS, $groups );
		return new WP_REST_Response( array( 'groups' => $groups ), 200 );
	}
}
