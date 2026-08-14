<?php
/**
 * Media Organizer REST actions.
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
 * REST routes for Media Library tools.
 *
 * @since 1.1.0
 */
class MediaOrganizerController extends AbstractActionController {

	/**
	 * {@inheritdoc}
	 */
	protected function routes(): array {
		$folders = array(
			'module'     => 'media-library-organizer',
			'capability' => 'upload_files',
		);
		$replace = array(
			'module'     => 'media-replace',
			'capability' => 'upload_files',
		);
		$alt     = array(
			'module' => 'missing-alt-text',
		);
		$unused  = array(
			'module' => 'unused-media',
		);

		return array(
			array_merge(
				$folders,
				array(
					'path'     => '/actions/media-folders',
					'methods'  => WP_REST_Server::READABLE,
					'callback' => 'get_media_folders',
				)
			),
			array_merge(
				$folders,
				array(
					'path'     => '/actions/media-folders',
					'methods'  => WP_REST_Server::CREATABLE,
					'callback' => 'save_media_folders',
				)
			),
			array_merge(
				$folders,
				array(
					'path'     => '/actions/media-folders/assign',
					'methods'  => WP_REST_Server::CREATABLE,
					'callback' => 'assign_media_folders',
				)
			),
			array_merge(
				$replace,
				array(
					'path'     => '/actions/media-file',
					'methods'  => WP_REST_Server::CREATABLE,
					'callback' => 'save_media_file',
				)
			),
			array_merge(
				$replace,
				array(
					'path'     => '/actions/media-replace/library',
					'methods'  => WP_REST_Server::READABLE,
					'callback' => 'get_media_replace_library',
				)
			),
			array_merge(
				$alt,
				array(
					'path'     => '/actions/media-alt-text',
					'methods'  => WP_REST_Server::READABLE,
					'callback' => 'get_media_alt_text',
				)
			),
			array_merge(
				$alt,
				array(
					'path'     => '/actions/media-alt-text',
					'methods'  => WP_REST_Server::CREATABLE,
					'callback' => 'save_media_alt_text',
				)
			),
			array_merge(
				$unused,
				array(
					'path'     => '/actions/media-unused',
					'methods'  => WP_REST_Server::READABLE,
					'callback' => 'get_media_unused',
				)
			),
			array_merge(
				$unused,
				array(
					'path'     => '/actions/media-unused',
					'methods'  => WP_REST_Server::DELETABLE,
					'callback' => 'delete_media_unused',
				)
			),
		);
	}
	/**
	 * List media folders.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_media_folders( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		try {
			$payload = \WP_Superpowers\Modules\MediaLibrary\Organizer\Module::get_tree_payload();
		} catch ( \Throwable $e ) {
			return new WP_Error(
				'media_folders_error',
				$e->getMessage(),
				array( 'status' => 500 )
			);
		}
		return new WP_REST_Response( $payload, 200 );
	}

	/**
	 * Create/rename/delete media folders.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_media_folders( $request ) {
		// Prefer `op` — `action` is a reserved WP query var and some hosts block it in POST bodies.
		$op_param = $request->get_param( 'op' );
		$op       = sanitize_key( (string) ( $op_param ? $op_param : $request->get_param( 'action' ) ) );
		$name     = sanitize_text_field( (string) $request->get_param( 'name' ) );
		$id       = (int) $request->get_param( 'id' );

		if ( ! taxonomy_exists( 'wp_superpowers_media_folder' ) ) {
			return new WP_Error(
				'taxonomy_missing',
				__( 'Media folders taxonomy is not registered. Enable the Media Library Organizer module.', 'wp-superpowers' ),
				array( 'status' => 503 )
			);
		}

		if ( 'create' === $op ) {
			if ( ! $name ) {
				return new WP_Error( 'invalid', __( 'Folder name required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$result = wp_insert_term( $name, 'wp_superpowers_media_folder' );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
		} elseif ( 'rename' === $op ) {
			if ( ! $id || ! $name ) {
				return new WP_Error( 'invalid', __( 'Folder id and name required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$result = wp_update_term( $id, 'wp_superpowers_media_folder', array( 'name' => $name ) );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
		} elseif ( 'delete' === $op ) {
			if ( ! $id ) {
				return new WP_Error( 'invalid', __( 'Folder id required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$term   = get_term( $id, 'wp_superpowers_media_folder' );
			$tt_id  = ( $term && ! is_wp_error( $term ) ) ? (int) $term->term_taxonomy_id : 0;
			$result = wp_delete_term( $id, 'wp_superpowers_media_folder' );
			if ( is_wp_error( $result ) ) {
				return $result;
			}
			if ( $tt_id ) {
				wp_update_term_count_now( array( $tt_id ), 'wp_superpowers_media_folder' );
			}
		} elseif ( 'style' === $op ) {
			if ( ! $id ) {
				return new WP_Error( 'invalid', __( 'Folder id required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$term = get_term( $id, 'wp_superpowers_media_folder' );
			if ( ! $term || is_wp_error( $term ) ) {
				return new WP_Error( 'not_found', __( 'Folder not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
			}

			$allowed_icons = array(
				'category',
				'open-folder',
				'star-filled',
				'heart',
				'tag',
				'images-alt2',
				'archive',
				'portfolio',
			);

			if ( null !== $request->get_param( 'color' ) ) {
				$raw_color = (string) $request->get_param( 'color' );
				if ( '' === $raw_color ) {
					delete_term_meta( $id, 'wp_superpowers_color' );
				} else {
					$color = sanitize_hex_color( $raw_color );
					if ( ! $color ) {
						return new WP_Error( 'invalid', __( 'Invalid color.', 'wp-superpowers' ), array( 'status' => 400 ) );
					}
					update_term_meta( $id, 'wp_superpowers_color', $color );
				}
			}

			if ( null !== $request->get_param( 'icon' ) ) {
				$icon = sanitize_key( (string) $request->get_param( 'icon' ) );
				if ( ! in_array( $icon, $allowed_icons, true ) ) {
					return new WP_Error( 'invalid', __( 'Invalid icon.', 'wp-superpowers' ), array( 'status' => 400 ) );
				}
				update_term_meta( $id, 'wp_superpowers_icon', $icon );
			}
		} elseif ( $op ) {
			return new WP_Error( 'invalid', __( 'Unknown folder operation.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		return $this->get_media_folders( $request );
	}

	/**
	 * Assign attachments to a folder (or clear with folder_id 0).
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function assign_media_folders( $request ) {
		$ids       = $request->get_param( 'ids' );
		$folder_id = (int) $request->get_param( 'folder_id' );

		if ( ! is_array( $ids ) || empty( $ids ) ) {
			return new WP_Error( 'invalid', __( 'Attachment ids required.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		$affected_tt = array();
		$updated     = 0;

		foreach ( $ids as $raw_id ) {
			$id = (int) $raw_id;
			if ( ! $id || ! current_user_can( 'edit_post', $id ) ) {
				continue;
			}

			// Collect old term taxonomy IDs for recount.
			$old = wp_get_object_terms( $id, 'wp_superpowers_media_folder', array( 'fields' => 'tt_ids' ) );
			if ( ! is_wp_error( $old ) ) {
				foreach ( $old as $tt ) {
					$affected_tt[ (int) $tt ] = true;
				}
			}

			if ( $folder_id > 0 ) {
				wp_set_object_terms( $id, array( $folder_id ), 'wp_superpowers_media_folder', false );
				$term = get_term( $folder_id, 'wp_superpowers_media_folder' );
				if ( $term && ! is_wp_error( $term ) ) {
					$affected_tt[ (int) $term->term_taxonomy_id ] = true;
				}
			} else {
				wp_set_object_terms( $id, array(), 'wp_superpowers_media_folder', false );
			}
			clean_object_term_cache( $id, 'wp_superpowers_media_folder' );
			++$updated;
		}

		if ( ! empty( $affected_tt ) ) {
			wp_update_term_count_now( array_keys( $affected_tt ), 'wp_superpowers_media_folder' );
		}

		$data            = $this->get_media_folders( $request )->get_data();
		$data['updated'] = $updated;
		return new WP_REST_Response( $data, 200 );
	}

	/**
	 * List attachments for the Media Replace dashboard tools.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 */
	public function get_media_replace_library( $request ) {
		$page     = max( 1, absint( $request->get_param( 'page' ) ) );
		$per_page = absint( $request->get_param( 'per_page' ) );
		$per_page = max( 1, min( 24, $per_page ? $per_page : 12 ) );
		$search   = sanitize_text_field( (string) $request->get_param( 'search' ) );

		$query = new \WP_Query(
			array(
				'post_type'              => 'attachment',
				'post_status'            => 'inherit',
				'posts_per_page'         => $per_page,
				'paged'                  => $page,
				's'                      => $search,
				'orderby'                => 'date',
				'order'                  => 'DESC',
				'no_found_rows'          => false,
				'update_post_meta_cache' => false,
				'update_post_term_cache' => false,
			)
		);

		$items = array();
		foreach ( $query->posts as $attachment ) {
			if ( ! current_user_can( 'edit_post', $attachment->ID ) ) {
				continue;
			}

			$path    = get_attached_file( $attachment->ID );
			$items[] = array(
				'id'       => (int) $attachment->ID,
				'title'    => get_the_title( $attachment->ID ),
				'filename' => $path ? wp_basename( $path ) : '',
				'url'      => wp_get_attachment_url( $attachment->ID ),
				'thumb'    => wp_get_attachment_image_url( $attachment->ID, 'thumbnail' ),
				'mime'     => (string) get_post_mime_type( $attachment->ID ),
				'is_image' => wp_attachment_is_image( $attachment->ID ),
			);
		}

		return new WP_REST_Response(
			array(
				'items'       => $items,
				'page'        => $page,
				'per_page'    => $per_page,
				'total'       => (int) $query->found_posts,
				'total_pages' => (int) $query->max_num_pages,
			),
			200
		);
	}

	/**
	 * Replace, rename, or regenerate an attachment file.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_media_file( $request ) {
		$id = (int) $request->get_param( 'id' );
		$op = sanitize_key( (string) $request->get_param( 'op' ) );

		if ( ! $id ) {
			return new WP_Error( 'invalid', __( 'Attachment id required.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		if ( ! current_user_can( 'edit_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'You cannot edit this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}

		if ( 'attachment' !== get_post_type( $id ) ) {
			return new WP_Error( 'invalid', __( 'Invalid attachment.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		if ( 'replace' === $op ) {
			$files = $request->get_file_params();
			$file  = isset( $files['file'] ) ? $files['file'] : null;
			if ( ! is_array( $file ) || empty( $file['name'] ) ) {
				return new WP_Error( 'invalid', __( 'File required.', 'wp-superpowers' ), array( 'status' => 400 ) );
			}
			$result = \WP_Superpowers\Modules\MediaLibrary\MediaReplace\Module::do_replace_file( $id, $file );
		} elseif ( 'rename' === $op ) {
			$basename = sanitize_text_field( (string) $request->get_param( 'basename' ) );
			$result   = \WP_Superpowers\Modules\MediaLibrary\MediaReplace\Module::do_rename_file( $id, $basename );
		} elseif ( 'regenerate' === $op ) {
			if ( ! \WP_Superpowers\Modules\MediaLibrary\MediaReplace\Module::regenerate_attachment_sizes( $id ) ) {
				return new WP_Error(
					'regenerate_failed',
					__( 'Could not regenerate thumbnails for this attachment.', 'wp-superpowers' ),
					array( 'status' => 500 )
				);
			}
			$result = true;
		} else {
			return new WP_Error( 'invalid', __( 'Unknown file operation.', 'wp-superpowers' ), array( 'status' => 400 ) );
		}

		if ( is_wp_error( $result ) ) {
			return $result;
		}

		require_once ABSPATH . 'wp-admin/includes/media.php';

		$post = get_post( $id );
		if ( ! $post ) {
			return new WP_Error( 'not_found', __( 'Attachment not found.', 'wp-superpowers' ), array( 'status' => 404 ) );
		}

		$attachment = wp_prepare_attachment_for_js( $post );
		if ( ! is_array( $attachment ) ) {
			return new WP_Error( 'prepare_failed', __( 'Could not prepare attachment data.', 'wp-superpowers' ), array( 'status' => 500 ) );
		}

		return new WP_REST_Response(
			array(
				'attachment' => $attachment,
			),
			200
		);
	}

	/**
	 * List images missing alt text.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_media_alt_text( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		$ids   = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_mime_type' => 'image',
				'post_status'    => 'inherit',
				'posts_per_page' => 100,
				'fields'         => 'ids',
			)
		);
		$items = array();
		foreach ( $ids as $id ) {
			$alt = get_post_meta( $id, '_wp_attachment_image_alt', true );
			if ( '' !== (string) $alt ) {
				continue;
			}
			$items[] = array(
				'id'    => (int) $id,
				'title' => get_the_title( $id ),
				'url'   => wp_get_attachment_url( $id ),
				'thumb' => wp_get_attachment_image_url( $id, 'thumbnail' ),
				'alt'   => '',
			);
		}
		return new WP_REST_Response( array( 'items' => $items ), 200 );
	}

	/**
	 * Save alt text for an attachment.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function save_media_alt_text( $request ) {
		$id  = (int) $request->get_param( 'id' );
		$alt = sanitize_text_field( (string) $request->get_param( 'alt' ) );
		if ( ! $id || ! current_user_can( 'edit_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'Cannot edit this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}
		update_post_meta( $id, '_wp_attachment_image_alt', $alt );
		return new WP_REST_Response(
			array(
				'id'  => $id,
				'alt' => $alt,
			),
			200
		);
	}

	/**
	 * Find unused attachments.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response
	 * @since 1.0.0
	 */
	public function get_media_unused( $request ) { // phpcs:ignore Generic.CodeAnalysis.UnusedFunctionParameter
		global $wpdb;

		$ids = get_posts(
			array(
				'post_type'      => 'attachment',
				'post_status'    => 'inherit',
				'posts_per_page' => 200, // phpcs:ignore WordPress.WP.PostsPerPage -- unused-media scan intentionally checks more attachments than the default guidance cap.
				'fields'         => 'ids',
			)
		);

		$used = array();
		// Featured images.
		$thumbs = $wpdb->get_col( "SELECT meta_value FROM {$wpdb->postmeta} WHERE meta_key = '_thumbnail_id'" ); // phpcs:ignore WordPress.DB.DirectDatabaseQuery
		foreach ( $thumbs as $tid ) {
			$used[ (int) $tid ] = true;
		}

		$items = array();
		foreach ( $ids as $id ) {
			if ( isset( $used[ (int) $id ] ) ) {
				continue;
			}
			$url = wp_get_attachment_url( $id );
			if ( ! $url ) {
				continue;
			}
			$basename = basename( $url );
			$is_used  = false;

			$found = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
				$wpdb->prepare(
					"SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_status IN ('publish','draft','private','future') AND post_type NOT IN ('attachment','revision','nav_menu_item') AND (post_content LIKE %s OR post_content LIKE %s)",
					'%' . $wpdb->esc_like( $url ) . '%',
					'%' . $wpdb->esc_like( 'wp-image-' . $id ) . '%'
				)
			);
			if ( $found > 0 ) {
				$is_used = true;
			}

			if ( ! $is_used ) {
				$found2 = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$wpdb->prepare(
						"SELECT COUNT(*) FROM {$wpdb->posts} WHERE post_status IN ('publish','draft','private','future') AND post_type NOT IN ('attachment','revision','nav_menu_item') AND post_content LIKE %s",
						'%' . $wpdb->esc_like( $basename ) . '%'
					)
				);
				if ( $found2 > 0 ) {
					$is_used = true;
				}
			}

			if ( ! $is_used ) {
				$meta_hit = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$wpdb->prepare(
						"SELECT COUNT(*) FROM {$wpdb->postmeta} WHERE meta_value LIKE %s OR meta_value LIKE %s OR meta_value = %s",
						'%' . $wpdb->esc_like( $url ) . '%',
						'%' . $wpdb->esc_like( $basename ) . '%',
						(string) $id
					)
				);
				if ( $meta_hit > 0 ) {
					$is_used = true;
				}
			}

			if ( ! $is_used ) {
				$option_hit = (int) $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
					$wpdb->prepare(
						"SELECT COUNT(*) FROM {$wpdb->options} WHERE option_value LIKE %s",
						'%' . $wpdb->esc_like( $url ) . '%'
					)
				);
				if ( $option_hit > 0 ) {
					$is_used = true;
				}
			}

			$is_used = (bool) apply_filters( 'wp_superpowers_unused_media_is_used', $is_used, (int) $id, $url );
			if ( $is_used ) {
				continue;
			}

			$items[] = array(
				'id'    => (int) $id,
				'title' => get_the_title( $id ),
				'url'   => $url,
				'thumb' => wp_get_attachment_image_url( $id, 'thumbnail' ),
				'mime'  => get_post_mime_type( $id ),
			);
		}

		return new WP_REST_Response( array( 'items' => $items ), 200 );
	}

	/**
	 * Delete one unused attachment.
	 *
	 * @param WP_REST_Request $request Request.
	 * @return WP_REST_Response|WP_Error
	 * @since 1.0.0
	 */
	public function delete_media_unused( $request ) {
		$id = (int) $request->get_param( 'id' );
		if ( ! $id || ! current_user_can( 'delete_post', $id ) ) {
			return new WP_Error( 'forbidden', __( 'Cannot delete this attachment.', 'wp-superpowers' ), array( 'status' => 403 ) );
		}
		$deleted = wp_delete_attachment( $id, true );
		if ( ! $deleted ) {
			return new WP_Error( 'failed', __( 'Delete failed.', 'wp-superpowers' ), array( 'status' => 500 ) );
		}
		return new WP_REST_Response( array( 'deleted' => $id ), 200 );
	}
}
