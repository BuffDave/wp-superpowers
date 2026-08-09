<?php
/**
 * Attachment file operations.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\Organizer;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Replaces, renames, and regenerates attachment files.
 *
 * @since 1.1.0
 */
class FileTools {

	/**
	 * Replace an attachment file while retaining its ID.
	 *
	 * @param int                  $id   Attachment ID.
	 * @param array<string, mixed> $file Uploaded file.
	 * @return true|\WP_Error
	 */
	public static function replace( int $id, array $file ) {
		if ( empty( $file['name'] ) ) {
			return new \WP_Error( 'invalid', __( 'File required.', 'wp-superpowers' ) );
		}

		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';

		$upload = wp_handle_upload( $file, array( 'test_form' => false ) );
		if ( isset( $upload['error'] ) ) {
			return new \WP_Error( 'upload_error', (string) $upload['error'] );
		}

		$original_mime = get_post_mime_type( $id );
		$new_mime      = isset( $upload['type'] ) ? (string) $upload['type'] : '';
		if ( $original_mime && $new_mime && $original_mime !== $new_mime ) {
			if ( ! empty( $upload['file'] ) && file_exists( $upload['file'] ) ) {
				wp_delete_file( $upload['file'] );
			}
			return new \WP_Error( 'mime_mismatch', __( 'Replacement file must match the original MIME type.', 'wp-superpowers' ) );
		}

		self::delete_existing_files( $id );
		update_attached_file( $id, $upload['file'] );
		wp_update_post(
			array(
				'ID'             => $id,
				'post_mime_type' => $upload['type'],
				'guid'           => $upload['url'],
			)
		);
		wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $upload['file'] ) );
		return true;
	}

	/**
	 * Rename an attachment and its generated sizes.
	 *
	 * @param int    $id       Attachment ID.
	 * @param string $raw_base New basename.
	 * @return true|\WP_Error
	 */
	public static function rename( int $id, string $raw_base ) {
		$old_file = get_attached_file( $id );
		if ( ! $old_file || ! file_exists( $old_file ) ) {
			return new \WP_Error( 'not_found', __( 'Original file not found.', 'wp-superpowers' ) );
		}

		$raw_base = sanitize_file_name( $raw_base );
		if ( '' === $raw_base ) {
			return new \WP_Error( 'invalid', __( 'Filename required.', 'wp-superpowers' ) );
		}

		$extension    = pathinfo( $old_file, PATHINFO_EXTENSION );
		$new_basename = $extension ? $raw_base . '.' . $extension : $raw_base;
		$directory    = trailingslashit( dirname( $old_file ) );
		$new_file     = $directory . wp_unique_filename( $directory, $new_basename );
		if ( $new_file === $old_file ) {
			return new \WP_Error( 'unchanged', __( 'Filename is unchanged.', 'wp-superpowers' ) );
		}

		// phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename,WordPress.PHP.NoSilencedErrors -- failure is handled.
		if ( ! @rename( $old_file, $new_file ) ) {
			return new \WP_Error( 'rename_failed', __( 'Could not rename the file on disk.', 'wp-superpowers' ) );
		}

		$metadata = wp_get_attachment_metadata( $id );
		if ( ! empty( $metadata['sizes'] ) && is_array( $metadata['sizes'] ) ) {
			$old_base = pathinfo( $old_file, PATHINFO_FILENAME );
			$new_base = pathinfo( $new_file, PATHINFO_FILENAME );
			foreach ( $metadata['sizes'] as $size => $info ) {
				if ( empty( $info['file'] ) ) {
					continue;
				}
				$old_size_path = $directory . $info['file'];
				$new_size_name = 0 === strpos( $info['file'], $old_base )
					? $new_base . substr( $info['file'], strlen( $old_base ) )
					: $info['file'];
				$new_size_path = $directory . $new_size_name;
				if ( file_exists( $old_size_path ) && $old_size_path !== $new_size_path ) {
					// phpcs:ignore WordPress.WP.AlternativeFunctions.rename_rename,WordPress.PHP.NoSilencedErrors -- best effort.
					@rename( $old_size_path, $new_size_path );
				}
				$metadata['sizes'][ $size ]['file'] = $new_size_name;
			}
		}

		if ( is_array( $metadata ) ) {
			$metadata['file'] = _wp_relative_upload_path( $new_file );
			wp_update_attachment_metadata( $id, $metadata );
		}
		update_attached_file( $id, $new_file );

		$uploads = wp_get_upload_dir();
		$new_url = trailingslashit( $uploads['baseurl'] ) . ltrim( (string) _wp_relative_upload_path( $new_file ), '/' );
		wp_update_post(
			array(
				'ID'   => $id,
				'guid' => $new_url,
			)
		);
		return true;
	}

	/**
	 * Regenerate an image attachment's intermediate sizes.
	 *
	 * @param int $id Attachment ID.
	 * @return bool
	 */
	public static function regenerate( int $id ): bool {
		if ( ! wp_attachment_is_image( $id ) ) {
			return false;
		}
		$file = get_attached_file( $id );
		if ( ! $file || ! file_exists( $file ) ) {
			return false;
		}

		require_once ABSPATH . 'wp-admin/includes/image.php';
		self::delete_intermediate_sizes( $id, $file );
		$metadata = wp_generate_attachment_metadata( $id, $file );
		if ( ! is_array( $metadata ) || empty( $metadata ) ) {
			return false;
		}
		wp_update_attachment_metadata( $id, $metadata );
		return true;
	}

	/**
	 * Delete the primary attachment and generated sizes.
	 *
	 * @param int $id Attachment ID.
	 * @return void
	 */
	private static function delete_existing_files( int $id ): void {
		$file = get_attached_file( $id );
		if ( ! $file || ! file_exists( $file ) ) {
			return;
		}
		self::delete_intermediate_sizes( $id, $file );
		wp_delete_file( $file );
	}

	/**
	 * Delete generated intermediate image sizes.
	 *
	 * @param int    $id   Attachment ID.
	 * @param string $file Primary file path.
	 * @return void
	 */
	private static function delete_intermediate_sizes( int $id, string $file ): void {
		$metadata = wp_get_attachment_metadata( $id );
		if ( empty( $metadata['sizes'] ) || ! is_array( $metadata['sizes'] ) ) {
			return;
		}
		$directory = trailingslashit( dirname( $file ) );
		foreach ( $metadata['sizes'] as $size ) {
			if ( ! empty( $size['file'] ) && file_exists( $directory . $size['file'] ) ) {
				wp_delete_file( $directory . $size['file'] );
			}
		}
	}
}
