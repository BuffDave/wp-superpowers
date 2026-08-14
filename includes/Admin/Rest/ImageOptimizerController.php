<?php
/**
 * Image Optimizer REST actions.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Admin\Rest;

use WP_Error;
use WP_Query;
use WP_REST_Request;
use WP_REST_Response;
use WP_REST_Server;
use WP_Superpowers\Modules\MediaLibrary\ImageOptimizer\ImageProcessor;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST routes for image compression and conversion.
 *
 * @since 1.1.0
 */
class ImageOptimizerController extends AbstractRestController {

	/**
	 * Register shared image tool routes.
	 *
	 * @return void
	 */
	public function register_routes(): void {
		register_rest_route(
			$this->namespace,
			'/actions/image-optimizer/library',
			array(
				'methods'             => WP_REST_Server::READABLE,
				'callback'            => array( $this, 'get_library' ),
				'permission_callback' => array( $this, 'library_permissions_check' ),
			)
		);
		register_rest_route(
			$this->namespace,
			'/actions/image-optimizer/commit',
			array(
				'methods'             => WP_REST_Server::CREATABLE,
				'callback'            => array( $this, 'commit_image' ),
				'permission_callback' => array( $this, 'commit_permissions_check' ),
			)
		);
	}

	/**
	 * Allow library access when either image module is enabled.
	 *
	 * @param WP_REST_Request|null $request Request.
	 * @return bool
	 */
	public function library_permissions_check( $request = null ): bool {
		$operation = $request instanceof WP_REST_Request
			? sanitize_key( (string) $request->get_param( 'operation' ) )
			: '';
		if ( 'compress' === $operation ) {
			return $this->module_permissions_check( 'image-compressor', 'upload_files' );
		}
		if ( 'convert' === $operation ) {
			return $this->module_permissions_check( 'image-converter', 'upload_files' );
		}
		return $this->module_permissions_check( 'image-compressor', 'upload_files' )
			|| $this->module_permissions_check( 'image-converter', 'upload_files' );
	}

	/**
	 * Require the module that matches the requested operation.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return bool
	 */
	public function commit_permissions_check( $request ): bool {
		$operation = sanitize_key( (string) $request->get_param( 'operation' ) );
		if ( 'compress' === $operation ) {
			return $this->module_permissions_check( 'image-compressor', 'upload_files' );
		}
		if ( 'convert' === $operation ) {
			return $this->module_permissions_check( 'image-converter', 'upload_files' );
		}
		return $this->library_permissions_check();
	}

	/**
	 * List image attachments available to the current user.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function get_library( $request ): WP_REST_Response {
		$page      = max( 1, absint( $request->get_param( 'page' ) ) );
		$per_page  = absint( $request->get_param( 'per_page' ) );
		$per_page  = max( 1, min( 24, $per_page ? $per_page : 12 ) );
		$search    = sanitize_text_field( (string) $request->get_param( 'search' ) );
		$mime      = sanitize_mime_type( (string) $request->get_param( 'mime' ) );
		$operation = sanitize_key( (string) $request->get_param( 'operation' ) );
		$allowed   = ImageProcessor::input_mimes();
		if ( 'compress' === $operation ) {
			$allowed = array( 'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml' );
		}
		$post_mime_type = $allowed;

		if ( '' !== $mime && in_array( $mime, $allowed, true ) ) {
			$post_mime_type = $mime;
		}

		$query = new WP_Query(
			array(
				'post_type'              => 'attachment',
				'post_status'            => 'inherit',
				'post_mime_type'         => $post_mime_type,
				'posts_per_page'         => $per_page,
				'paged'                  => $page,
				's'                      => $search,
				'orderby'                => 'date',
				'order'                  => 'DESC',
				'no_found_rows'          => false,
				'update_post_meta_cache' => true,
				'update_post_term_cache' => false,
			)
		);

		$items = array();
		foreach ( $query->posts as $attachment ) {
			if ( ! current_user_can( 'edit_post', $attachment->ID ) ) {
				continue;
			}

			$path     = get_attached_file( $attachment->ID );
			$metadata = wp_get_attachment_metadata( $attachment->ID );
			$items[]  = array(
				'id'       => (int) $attachment->ID,
				'title'    => get_the_title( $attachment->ID ),
				'filename' => $path ? wp_basename( $path ) : '',
				'url'      => wp_get_attachment_url( $attachment->ID ),
				'thumb'    => wp_get_attachment_image_url( $attachment->ID, 'thumbnail' ),
				'mime'     => (string) get_post_mime_type( $attachment->ID ),
				'width'    => is_array( $metadata ) && isset( $metadata['width'] ) ? absint( $metadata['width'] ) : 0,
				'height'   => is_array( $metadata ) && isset( $metadata['height'] ) ? absint( $metadata['height'] ) : 0,
				'filesize' => $path && file_exists( $path ) ? (int) filesize( $path ) : 0,
			);
		}

		return new WP_REST_Response(
			array(
				'items'       => $items,
				'page'        => $page,
				'total'       => (int) $query->found_posts,
				'total_pages' => (int) $query->max_num_pages,
			),
			200
		);
	}

	/**
	 * Commit one browser-processed image to the Media Library.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 */
	public function commit_image( $request ) {
		$nonce       = sanitize_text_field( (string) $request->get_header( 'X-WP-Nonce' ) );
		$id          = absint( $request->get_param( 'id' ) );
		$operation   = sanitize_key( (string) $request->get_param( 'operation' ) );
		$mode        = sanitize_key( (string) $request->get_param( 'mode' ) );
		$server_side = rest_sanitize_boolean( $request->get_param( 'server_side' ) );
		$quality     = absint( $request->get_param( 'quality' ) );
		$files       = $request->get_file_params();
		$file        = $files['file'] ?? null;

		if ( ! wp_verify_nonce( $nonce, 'wp_rest' ) ) {
			return new WP_Error( 'invalid_nonce', __( 'The security check failed. Refresh the page and try again.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}
		if ( ! $id || 'attachment' !== get_post_type( $id ) || ! current_user_can( 'edit_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'You cannot edit this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}
		if ( ! in_array( $operation, array( 'compress', 'convert' ), true ) ) {
			return new WP_Error( 'invalid_operation', __( 'Select a valid image operation.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}
		if ( ! in_array( $mode, array( 'copy', 'replace' ), true ) ) {
			return new WP_Error( 'invalid_mode', __( 'Select a valid save mode.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}
		if ( 'replace' === $mode && ! current_user_can( 'delete_post', $id ) ) {
			return new WP_Error( 'replace_forbidden', __( 'You cannot replace this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}

		if ( $server_side && 'compress' === $operation ) {
			$result = ImageProcessor::compress_server_side( $id, $mode, $quality ? $quality : 82 );
			if ( is_wp_error( $result ) ) {
				$result->add_data( array( 'status' => 400 ) );
				return $result;
			}
			return new WP_REST_Response( $result, 200 );
		}

		if ( ! is_array( $file ) || empty( $file['tmp_name'] ) || ! isset( $file['error'] ) || UPLOAD_ERR_OK !== (int) $file['error'] || ! is_uploaded_file( $file['tmp_name'] ) ) {
			return new WP_Error( 'invalid_upload', __( 'The processed image upload is missing or invalid.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		$result = ImageProcessor::commit(
			$id,
			array(
				'name'     => sanitize_file_name( (string) ( $file['name'] ?? '' ) ),
				'tmp_name' => (string) $file['tmp_name'],
				'size'     => absint( $file['size'] ?? 0 ),
			),
			$operation,
			$mode
		);

		if ( is_wp_error( $result ) ) {
			$result->add_data( array( 'status' => 400 ) );
			return $result;
		}

		return new WP_REST_Response( $result, 200 );
	}
}
