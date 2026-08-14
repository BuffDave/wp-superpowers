<?php
/**
 * Shared Media Library admin assets.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary;

use WP_Superpowers\Core\Settings;
use WP_Superpowers\Modules\MediaLibrary\Organizer\Module as OrganizerModule;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueues the Media Library organizer script when folders are enabled.
 *
 * @since 1.1.0
 */
class MediaLibraryAssets {

	/**
	 * Whether assets were already enqueued on this request.
	 *
	 * @var bool
	 */
	private static $enqueued = false;

	/**
	 * Enqueue Media Library folder sidebar assets once.
	 *
	 * @param string $hook Current admin page hook.
	 * @return void
	 */
	public static function enqueue( string $hook ): void {
		if ( self::$enqueued || ! current_user_can( 'upload_files' ) ) {
			return;
		}

		if ( ! Settings::is_module_enabled( 'media-library-organizer', false ) ) {
			return;
		}

		$screen             = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$is_upload          = ( 'upload.php' === $hook );
		$is_attachment_edit = false;

		if ( 'post.php' === $hook ) {
			$post_id = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			if ( $post_id && 'attachment' === get_post_type( $post_id ) ) {
				$is_attachment_edit = true;
			}
		} elseif ( $screen && 'attachment' === $screen->post_type && 'post' === $screen->base ) {
			$is_attachment_edit = true;
		}

		if ( ! $is_upload && ! $is_attachment_edit ) {
			return;
		}

		self::$enqueued = true;

		$script = WP_SUPERPOWERS_PATH . 'build/media-organizer.js';
		$style  = WP_SUPERPOWERS_PATH . 'build/media-organizer.css';
		$ver    = WP_SUPERPOWERS_VERSION;

		if ( file_exists( $script ) ) {
			$deps = array( 'jquery', 'wp-api-fetch' );
			$mode = 'grid';

			if ( $is_upload ) {
				$deps[] = 'media-views';
				$mode   = isset( $_GET['mode'] ) ? sanitize_key( wp_unslash( $_GET['mode'] ) ) : get_user_option( 'media_library_mode', get_current_user_id() ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$mode   = in_array( $mode, array( 'grid', 'list' ), true ) ? $mode : 'grid';
				if ( 'grid' === $mode ) {
					$deps[] = 'media-grid';
				}
			}

			wp_enqueue_script(
				'wp-superpowers-media-organizer',
				WP_SUPERPOWERS_URL . 'build/media-organizer.js',
				$deps,
				$ver . '.' . (string) filemtime( $script ),
				true
			);

			$active = '';
			if ( $is_upload && isset( $_GET['wp_superpowers_mo_folder'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$active = sanitize_text_field( wp_unslash( $_GET['wp_superpowers_mo_folder'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			} elseif ( $is_upload && isset( $_GET[ OrganizerModule::TAXONOMY ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
				$active = sanitize_text_field( wp_unslash( $_GET[ OrganizerModule::TAXONOMY ] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
			}

			$payload = array(
				'folders'       => array(),
				'all_count'     => 0,
				'uncategorized' => 0,
			);
			try {
				$payload = OrganizerModule::get_tree_payload();
			} catch ( \Throwable $e ) {
				$payload = array(
					'folders'       => array(),
					'all_count'     => 0,
					'uncategorized' => 0,
				);
			}

			wp_localize_script(
				'wp-superpowers-media-organizer',
				'wpSuperpowersMedia',
				array(
					'restUrl'       => esc_url_raw( rest_url( 'wp-superpowers/v1' ) ),
					'restNamespace' => 'wp-superpowers/v1',
					'nonce'         => wp_create_nonce( 'wp_rest' ),
					'taxonomy'      => OrganizerModule::TAXONOMY,
					'mode'          => $mode,
					'active'        => $active,
					'context'       => $is_attachment_edit ? 'attachment-edit' : 'library',
					'folders'       => $payload['folders'],
					'allCount'      => $payload['all_count'],
					'uncategorized' => $payload['uncategorized'],
					'features'      => array(
						'folders' => true,
					),
					'i18n'          => self::i18n(),
				)
			);

			if ( $is_attachment_edit ) {
				wp_add_inline_script(
					'wp-api-fetch',
					'window.wpApiSettings = window.wpApiSettings || ' . wp_json_encode(
						array(
							'root'  => esc_url_raw( rest_url() ),
							'nonce' => wp_create_nonce( 'wp_rest' ),
						)
					) . ';',
					'before'
				);
			}
		}

		if ( file_exists( $style ) ) {
			wp_enqueue_style(
				'wp-superpowers-media-organizer',
				WP_SUPERPOWERS_URL . 'build/media-organizer.css',
				array(),
				$ver . '.' . (string) filemtime( $style )
			);
		}
	}

	/**
	 * Translated strings for the media library script.
	 *
	 * @return array<string, string>
	 */
	private static function i18n(): array {
		return array(
			'folders'       => __( 'Folders', 'wp-superpowers' ),
			'allMedia'      => __( 'All media', 'wp-superpowers' ),
			'uncategorized' => __( 'Uncategorized', 'wp-superpowers' ),
			'newFolder'     => __( 'New folder', 'wp-superpowers' ),
			'moveTo'        => __( 'Move to', 'wp-superpowers' ),
			'folder'        => __( 'Folder', 'wp-superpowers' ),
			'rename'        => __( 'Rename', 'wp-superpowers' ),
			'delete'        => __( 'Delete', 'wp-superpowers' ),
			'folderName'    => __( 'Folder name', 'wp-superpowers' ),
			'confirmDelete' => __( 'Delete this folder? Files stay in the library.', 'wp-superpowers' ),
			'selectFiles'   => __( 'Select one or more files first.', 'wp-superpowers' ),
			'noFolders'     => __( 'No folders yet. Create one above.', 'wp-superpowers' ),
			'searchFolders' => __( 'Search folders…', 'wp-superpowers' ),
			'noMatch'       => __( 'No folders match.', 'wp-superpowers' ),
			'color'         => __( 'Color', 'wp-superpowers' ),
			'icon'          => __( 'Icon', 'wp-superpowers' ),
			'defaultColor'  => __( 'Default', 'wp-superpowers' ),
			'panelTitle'    => __( 'WP Superpowers', 'wp-superpowers' ),
		);
	}
}
