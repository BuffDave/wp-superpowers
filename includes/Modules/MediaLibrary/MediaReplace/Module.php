<?php
/**
 * Media Replace module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\MediaReplace;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Modules\MediaLibrary\Organizer\FileTools;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Replace, rename, and regenerate Media Library files from the dashboard.
 *
 * @since 1.1.0
 */
class Module extends AbstractModule {

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'media-replace';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Media Replace', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Replace, rename, or regenerate Media Library files from the Superpowers dashboard while keeping the attachment ID.', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function category(): string {
		return 'media-library';
	}

	/**
	 * {@inheritdoc}
	 */
	public function default_enabled(): bool {
		return false;
	}

	/**
	 * {@inheritdoc}
	 */
	public function boot(): void {
		// Dashboard tools are registered by MediaOrganizerController.
	}

	/**
	 * Replace an attachment file on disk (keeps ID and URL path).
	 *
	 * @param int                  $id   Attachment ID.
	 * @param array<string, mixed> $file $_FILES-shaped upload array.
	 * @return true|\WP_Error
	 */
	public static function do_replace_file( int $id, array $file ) {
		return FileTools::replace( $id, $file );
	}

	/**
	 * Rename an attachment file on disk.
	 *
	 * @param int    $id       Attachment ID.
	 * @param string $raw_base New basename without extension.
	 * @return true|\WP_Error
	 */
	public static function do_rename_file( int $id, string $raw_base ) {
		return FileTools::rename( $id, $raw_base );
	}

	/**
	 * Delete intermediate sizes and regenerate metadata for an image attachment.
	 *
	 * @param int $id Attachment ID.
	 * @return bool
	 */
	public static function regenerate_attachment_sizes( int $id ): bool {
		return FileTools::regenerate( $id );
	}
}
