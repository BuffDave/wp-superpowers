<?php
/**
 * Commits browser-processed images to the Media Library.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\ImageOptimizer;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Validates and commits optimized image files.
 *
 * @since 1.1.0
 */
class ImageProcessor {

	/**
	 * Supported Media Library source MIME types.
	 *
	 * @var string[]
	 */
	private const INPUT_MIMES = array(
		'image/jpeg',
		'image/png',
		'image/webp',
		'image/gif',
		'image/bmp',
		'image/tiff',
		'image/avif',
		'image/x-icon',
		'image/vnd.microsoft.icon',
		'image/heic',
		'image/heif',
		'image/svg+xml',
	);

	/**
	 * Extension for each accepted browser result.
	 *
	 * @var array<string, string>
	 */
	private const RESULT_TYPES = array(
		'image/jpeg'    => 'jpg',
		'image/png'     => 'png',
		'image/webp'    => 'webp',
		'image/gif'     => 'gif',
		'image/avif'    => 'avif',
		'image/svg+xml' => 'svg',
	);

	/**
	 * Return source MIME types for Media Library queries.
	 *
	 * @return string[]
	 */
	public static function input_mimes(): array {
		return self::INPUT_MIMES;
	}

	/**
	 * Commit a processed file.
	 *
	 * @param int                  $attachment_id Attachment ID.
	 * @param array<string, mixed> $file          Uploaded result.
	 * @param string               $operation     compress or convert.
	 * @param string               $mode          copy or replace.
	 * @return array<string, mixed>|\WP_Error
	 */
	public static function commit( int $attachment_id, array $file, string $operation, string $mode ) {
		$source_path = get_attached_file( $attachment_id );
		$source_mime = self::normalize_mime( (string) get_post_mime_type( $attachment_id ) );

		if ( ! $source_path || ! is_file( $source_path ) || ! in_array( $source_mime, self::INPUT_MIMES, true ) ) {
			return new \WP_Error( 'invalid_source', __( 'The original attachment is missing or unsupported.', 'wp-superpowers' ) );
		}
		if ( ! self::is_upload_path( $source_path ) ) {
			return new \WP_Error( 'invalid_source_path', __( 'The attachment is outside the WordPress uploads directory.', 'wp-superpowers' ) );
		}
		if ( empty( $file['tmp_name'] ) || ! is_readable( $file['tmp_name'] ) ) {
			return new \WP_Error( 'invalid_result', __( 'The processed image could not be read.', 'wp-superpowers' ) );
		}
		$actual_size = filesize( $file['tmp_name'] );
		if ( false === $actual_size || 0 === $actual_size || $actual_size > wp_max_upload_size() ) {
			return new \WP_Error( 'invalid_result_size', __( 'The processed image is empty or exceeds the upload limit.', 'wp-superpowers' ) );
		}

		$result_mime = self::detect_mime( (string) $file['tmp_name'] );
		if ( is_wp_error( $result_mime ) ) {
			return $result_mime;
		}
		if ( ! isset( self::RESULT_TYPES[ $result_mime ] ) ) {
			return new \WP_Error( 'unsupported_result', __( 'The processed image format is not supported.', 'wp-superpowers' ) );
		}
		if ( 'compress' === $operation && $source_mime !== $result_mime ) {
			return new \WP_Error( 'format_mismatch', __( 'A compressed result must keep the original image format.', 'wp-superpowers' ) );
		}
		if ( 'convert' === $operation && ! in_array( $result_mime, array( 'image/jpeg', 'image/png', 'image/webp', 'image/avif' ), true ) ) {
			return new \WP_Error( 'invalid_conversion', __( 'Converted images must be JPG, PNG, WebP, or AVIF.', 'wp-superpowers' ) );
		}

		$provided_extension = strtolower( pathinfo( (string) ( $file['name'] ?? '' ), PATHINFO_EXTENSION ) );
		if ( self::RESULT_TYPES[ $result_mime ] !== $provided_extension && ! ( 'image/jpeg' === $result_mime && 'jpeg' === $provided_extension ) ) {
			return new \WP_Error( 'extension_mismatch', __( 'The processed image extension does not match its contents.', 'wp-superpowers' ) );
		}

		if ( 'image/svg+xml' === $result_mime ) {
			$filesystem = self::filesystem();
			if ( is_wp_error( $filesystem ) ) {
				return $filesystem;
			}
			$sanitized = SvgSanitizer::sanitize( (string) $filesystem->get_contents( $file['tmp_name'] ) );
			if ( is_wp_error( $sanitized ) ) {
				return $sanitized;
			}
			if ( ! $filesystem->put_contents( $file['tmp_name'], $sanitized, FS_CHMOD_FILE ) ) {
				return new \WP_Error( 'svg_write_failed', __( 'The sanitized SVG could not be staged.', 'wp-superpowers' ) );
			}
		}

		$staged = self::stage_file(
			(string) $file['tmp_name'],
			$source_path,
			$operation,
			self::RESULT_TYPES[ $result_mime ]
		);
		if ( is_wp_error( $staged ) ) {
			return $staged;
		}

		if ( 'replace' === $mode ) {
			return self::replace_attachment( $attachment_id, $staged, $result_mime );
		}

		return self::copy_attachment( $attachment_id, $staged, $result_mime );
	}

	/**
	 * Server-side compress fallback using WordPress image editor.
	 *
	 * @param int    $attachment_id Attachment ID.
	 * @param string $mode          copy or replace.
	 * @param int    $quality       JPEG/WebP quality (1-100).
	 * @return array<string, mixed>|\WP_Error
	 */
	public static function compress_server_side( int $attachment_id, string $mode, int $quality = 82 ) {
		$source_path = get_attached_file( $attachment_id );
		$source_mime = self::normalize_mime( (string) get_post_mime_type( $attachment_id ) );

		if ( ! $source_path || ! is_file( $source_path ) ) {
			return new \WP_Error( 'invalid_source', __( 'The original attachment is missing or unsupported.', 'wp-superpowers' ) );
		}
		if ( ! self::is_upload_path( $source_path ) ) {
			return new \WP_Error( 'invalid_source_path', __( 'The attachment is outside the WordPress uploads directory.', 'wp-superpowers' ) );
		}

		$editable = array( 'image/jpeg', 'image/png', 'image/webp' );
		if ( ! in_array( $source_mime, $editable, true ) ) {
			return new \WP_Error( 'unsupported_server_compress', __( 'Server-side compression supports JPG, PNG, and WebP only.', 'wp-superpowers' ) );
		}

		require_once ABSPATH . 'wp-admin/includes/image.php';

		$editor = wp_get_image_editor( $source_path );
		if ( is_wp_error( $editor ) ) {
			return $editor;
		}

		$quality = max( 1, min( 100, $quality ) );
		$editor->set_quality( $quality );

		$directory = dirname( $source_path );
		$base      = pathinfo( $source_path, PATHINFO_FILENAME );
		$extension = self::RESULT_TYPES[ $source_mime ] ?? 'jpg';
		$filename  = wp_unique_filename( $directory, $base . '-compress.' . $extension );
		$saved     = $editor->save( trailingslashit( $directory ) . $filename );

		if ( is_wp_error( $saved ) ) {
			return $saved;
		}

		$staged = $saved['path'] ?? '';
		if ( ! $staged || ! is_file( $staged ) ) {
			return new \WP_Error( 'server_compress_failed', __( 'Server-side compression did not produce a file.', 'wp-superpowers' ) );
		}

		$result_mime = self::normalize_mime( (string) ( $saved['mime-type'] ?? $source_mime ) );

		if ( 'replace' === $mode ) {
			return self::replace_attachment( $attachment_id, $staged, $result_mime );
		}

		return self::copy_attachment( $attachment_id, $staged, $result_mime );
	}

	/**
	 * Normalize equivalent source MIME values.
	 *
	 * @param string $mime MIME value.
	 * @return string
	 */
	private static function normalize_mime( string $mime ): string {
		$mime = strtolower( $mime );
		if ( 'image/jpg' === $mime || 'image/pjpeg' === $mime ) {
			return 'image/jpeg';
		}
		return $mime;
	}

	/**
	 * Detect an allowed result type from file bytes.
	 *
	 * @param string $path File path.
	 * @return string|\WP_Error
	 */
	private static function detect_mime( string $path ) {
		$handle = fopen( $path, 'rb' ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fopen
		if ( false === $handle ) {
			return new \WP_Error( 'result_unreadable', __( 'The processed image could not be inspected.', 'wp-superpowers' ) );
		}
		$bytes = (string) fread( $handle, 2048 ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fread
		fclose( $handle ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_fclose

		if ( 0 === strncmp( $bytes, "\xFF\xD8\xFF", 3 ) ) {
			return 'image/jpeg';
		}
		if ( 0 === strncmp( $bytes, "\x89PNG\r\n\x1A\n", 8 ) ) {
			return 'image/png';
		}
		if ( 0 === strncmp( $bytes, 'GIF87a', 6 ) || 0 === strncmp( $bytes, 'GIF89a', 6 ) ) {
			return 'image/gif';
		}
		if ( 0 === strncmp( $bytes, 'RIFF', 4 ) && 'WEBP' === substr( $bytes, 8, 4 ) ) {
			return 'image/webp';
		}
		if ( 'ftyp' === substr( $bytes, 4, 4 ) && false !== strpos( substr( $bytes, 8, 24 ), 'avif' ) ) {
			return 'image/avif';
		}
		if ( preg_match( '/^\s*(?:<\?xml[^>]*>\s*)?<svg\b/i', $bytes ) ) {
			return 'image/svg+xml';
		}

		return new \WP_Error( 'invalid_result_type', __( 'The processed upload is not a valid supported image.', 'wp-superpowers' ) );
	}

	/**
	 * Move an uploaded result next to its source.
	 *
	 * @param string $temporary_path Temporary upload.
	 * @param string $source_path    Original path.
	 * @param string $operation      Operation.
	 * @param string $extension      Result extension.
	 * @return string|\WP_Error
	 */
	private static function stage_file( string $temporary_path, string $source_path, string $operation, string $extension ) {
		$filesystem = self::filesystem();
		if ( is_wp_error( $filesystem ) ) {
			return $filesystem;
		}

		$directory = dirname( $source_path );
		$base      = pathinfo( $source_path, PATHINFO_FILENAME );
		$filename  = wp_unique_filename( $directory, $base . '-' . $operation . '.' . $extension );
		$staged    = trailingslashit( $directory ) . $filename;

		if ( ! $filesystem->move( $temporary_path, $staged, true ) ) {
			return new \WP_Error( 'stage_failed', __( 'The processed image could not be moved into the uploads directory.', 'wp-superpowers' ) );
		}
		$filesystem->chmod( $staged, FS_CHMOD_FILE );
		return $staged;
	}

	/**
	 * Create a new attachment from a processed image.
	 *
	 * @param int    $source_id Source attachment.
	 * @param string $path      Staged path.
	 * @param string $mime      Result MIME.
	 * @return array<string, mixed>|\WP_Error
	 */
	private static function copy_attachment( int $source_id, string $path, string $mime ) {
		$source = get_post( $source_id );
		if ( ! $source ) {
			self::delete_file( $path );
			return new \WP_Error( 'source_missing', __( 'The source attachment no longer exists.', 'wp-superpowers' ) );
		}

		$attachment_id = wp_insert_attachment(
			array(
				'post_mime_type' => $mime,
				'post_title'     => $source->post_title,
				'post_content'   => $source->post_content,
				'post_excerpt'   => $source->post_excerpt,
				'post_status'    => 'inherit',
				'post_parent'    => (int) $source->post_parent,
			),
			$path,
			(int) $source->post_parent,
			true
		);
		if ( is_wp_error( $attachment_id ) ) {
			self::delete_file( $path );
			return $attachment_id;
		}

		update_post_meta( $attachment_id, '_wp_attachment_image_alt', (string) get_post_meta( $source_id, '_wp_attachment_image_alt', true ) );
		$metadata = self::generate_metadata( $attachment_id, $path, $mime );
		if ( is_wp_error( $metadata ) ) {
			wp_delete_attachment( $attachment_id, true );
			return $metadata;
		}

		return self::response( $attachment_id, $source_id, $path, 'copy' );
	}

	/**
	 * Transactionally replace an attachment.
	 *
	 * @param int    $attachment_id Attachment.
	 * @param string $staged        Staged result.
	 * @param string $mime          Result MIME.
	 * @return array<string, mixed>|\WP_Error
	 */
	private static function replace_attachment( int $attachment_id, string $staged, string $mime ) {
		$filesystem = self::filesystem();
		$source     = get_post( $attachment_id );
		$old_path   = get_attached_file( $attachment_id );
		$old_mime   = (string) get_post_mime_type( $attachment_id );
		$old_meta   = wp_get_attachment_metadata( $attachment_id );

		if ( is_wp_error( $filesystem ) || ! $source || ! $old_path ) {
			self::delete_file( $staged );
			return is_wp_error( $filesystem ) ? $filesystem : new \WP_Error( 'replace_source_missing', __( 'The source attachment cannot be replaced.', 'wp-superpowers' ) );
		}

		$backup = $old_path . '.wps-backup-' . wp_generate_uuid4();
		if ( ! $filesystem->copy( $old_path, $backup, true ) ) {
			self::delete_file( $staged );
			return new \WP_Error( 'backup_failed', __( 'A backup of the original image could not be created.', 'wp-superpowers' ) );
		}

		$same_format = self::normalize_mime( $old_mime ) === $mime;
		$final_path  = $same_format ? $old_path : $staged;

		if ( $same_format ) {
			if ( ! $filesystem->move( $staged, $old_path, true ) ) {
				$filesystem->move( $backup, $old_path, true );
				self::delete_file( $staged );
				return new \WP_Error( 'replace_failed', __( 'The optimized image could not replace the original.', 'wp-superpowers' ) );
			}
		}

		update_attached_file( $attachment_id, $final_path );
		$updated  = wp_update_post(
			array(
				'ID'             => $attachment_id,
				'post_mime_type' => $mime,
				'guid'           => self::attachment_url( $final_path ),
			),
			true
		);
		$metadata = is_wp_error( $updated )
			? $updated
			: self::generate_metadata( $attachment_id, $final_path, $mime );

		if ( is_wp_error( $metadata ) ) {
			self::rollback_replace( $attachment_id, $source, $old_path, $old_mime, $old_meta, $backup, $final_path );
			return $metadata;
		}

		if ( $same_format ) {
			self::delete_obsolete_sizes( $old_path, $old_meta, $metadata );
		} else {
			self::delete_intermediate_sizes( $old_path, $old_meta );
			$filesystem->delete( $old_path );
		}
		$filesystem->delete( $backup );

		return self::response( $attachment_id, $attachment_id, $final_path, 'replace' );
	}

	/**
	 * Generate and store attachment metadata.
	 *
	 * @param int    $attachment_id Attachment.
	 * @param string $path          File path.
	 * @param string $mime          MIME.
	 * @return array<string, mixed>|\WP_Error
	 */
	private static function generate_metadata( int $attachment_id, string $path, string $mime ) {
		if ( 'image/svg+xml' === $mime ) {
			wp_update_attachment_metadata( $attachment_id, array() );
			return array();
		}
		require_once ABSPATH . 'wp-admin/includes/image.php';
		$metadata = wp_generate_attachment_metadata( $attachment_id, $path );
		if ( ! is_array( $metadata ) ) {
			return new \WP_Error( 'metadata_failed', __( 'WordPress could not generate image metadata for the processed file.', 'wp-superpowers' ) );
		}
		wp_update_attachment_metadata( $attachment_id, $metadata );
		return $metadata;
	}

	/**
	 * Restore attachment state after a failed replacement.
	 *
	 * @param int         $attachment_id Attachment.
	 * @param \WP_Post    $source        Original post.
	 * @param string      $old_path      Original path.
	 * @param string      $old_mime      Original MIME.
	 * @param array|false $old_meta      Original metadata.
	 * @param string      $backup        Backup path.
	 * @param string      $final_path    Attempted result path.
	 * @return void
	 */
	private static function rollback_replace( int $attachment_id, \WP_Post $source, string $old_path, string $old_mime, $old_meta, string $backup, string $final_path ): void {
		$filesystem = self::filesystem();
		if ( is_wp_error( $filesystem ) ) {
			return;
		}
		if ( $final_path !== $old_path ) {
			$filesystem->delete( $final_path );
		}
		$filesystem->move( $backup, $old_path, true );
		update_attached_file( $attachment_id, $old_path );
		wp_update_post(
			array(
				'ID'             => $attachment_id,
				'post_mime_type' => $old_mime,
				'guid'           => $source->guid,
			)
		);
		if ( is_array( $old_meta ) ) {
			wp_update_attachment_metadata( $attachment_id, $old_meta );
		}
		if ( self::normalize_mime( $old_mime ) === self::detect_mime( $old_path ) ) {
			self::generate_metadata( $attachment_id, $old_path, self::normalize_mime( $old_mime ) );
		}
	}

	/**
	 * Delete generated sizes listed in attachment metadata.
	 *
	 * @param string      $path     Full image path.
	 * @param array|false $metadata Attachment metadata.
	 * @return void
	 */
	private static function delete_intermediate_sizes( string $path, $metadata ): void {
		if ( ! is_array( $metadata ) ) {
			return;
		}
		$directory = dirname( $path );
		foreach ( (array) ( $metadata['sizes'] ?? array() ) as $size ) {
			if ( ! empty( $size['file'] ) ) {
				self::delete_file( trailingslashit( $directory ) . wp_basename( $size['file'] ) );
			}
		}
		if ( ! empty( $metadata['original_image'] ) ) {
			self::delete_file( trailingslashit( $directory ) . wp_basename( $metadata['original_image'] ) );
		}
	}

	/**
	 * Delete old generated sizes that were not recreated.
	 *
	 * @param string      $path         Full image path.
	 * @param array|false $old_metadata Old metadata.
	 * @param array       $new_metadata New metadata.
	 * @return void
	 */
	private static function delete_obsolete_sizes( string $path, $old_metadata, array $new_metadata ): void {
		if ( ! is_array( $old_metadata ) ) {
			return;
		}
		$keep = array();
		foreach ( (array) ( $new_metadata['sizes'] ?? array() ) as $size ) {
			if ( ! empty( $size['file'] ) ) {
				$keep[] = wp_basename( $size['file'] );
			}
		}
		if ( ! empty( $new_metadata['original_image'] ) ) {
			$keep[] = wp_basename( $new_metadata['original_image'] );
		}

		$directory = dirname( $path );
		foreach ( (array) ( $old_metadata['sizes'] ?? array() ) as $size ) {
			$filename = ! empty( $size['file'] ) ? wp_basename( $size['file'] ) : '';
			if ( $filename && ! in_array( $filename, $keep, true ) ) {
				self::delete_file( trailingslashit( $directory ) . $filename );
			}
		}
		if ( ! empty( $old_metadata['original_image'] ) && ! in_array( wp_basename( $old_metadata['original_image'] ), $keep, true ) ) {
			self::delete_file( trailingslashit( $directory ) . wp_basename( $old_metadata['original_image'] ) );
		}
	}

	/**
	 * Build a client response.
	 *
	 * @param int    $attachment_id Result attachment.
	 * @param int    $source_id     Source attachment.
	 * @param string $path          Result path.
	 * @param string $mode          Save mode.
	 * @return array<string, mixed>
	 */
	private static function response( int $attachment_id, int $source_id, string $path, string $mode ): array {
		$filesystem = self::filesystem();
		return array(
			'id'        => $attachment_id,
			'source_id' => $source_id,
			'mode'      => $mode,
			'url'       => wp_get_attachment_url( $attachment_id ),
			'filename'  => wp_basename( $path ),
			'size'      => is_wp_error( $filesystem ) ? 0 : (int) $filesystem->size( $path ),
			'mime'      => (string) get_post_mime_type( $attachment_id ),
		);
	}

	/**
	 * Convert an uploads path to its URL.
	 *
	 * @param string $path Upload path.
	 * @return string
	 */
	private static function attachment_url( string $path ): string {
		$uploads = wp_get_upload_dir();
		return str_replace( wp_normalize_path( $uploads['basedir'] ), $uploads['baseurl'], wp_normalize_path( $path ) );
	}

	/**
	 * Confirm a path is contained in the uploads directory.
	 *
	 * @param string $path File path.
	 * @return bool
	 */
	private static function is_upload_path( string $path ): bool {
		$uploads = wp_get_upload_dir();
		$path    = strtolower( wp_normalize_path( $path ) );
		$base    = strtolower( trailingslashit( wp_normalize_path( $uploads['basedir'] ) ) );
		return 0 === strpos( $path, $base );
	}

	/**
	 * Initialize the WordPress filesystem.
	 *
	 * @return \WP_Filesystem_Base|\WP_Error
	 */
	private static function filesystem() {
		global $wp_filesystem;

		if ( ! $wp_filesystem ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
			WP_Filesystem();
		}
		if ( ! $wp_filesystem ) {
			return new \WP_Error( 'filesystem_unavailable', __( 'WordPress could not access the uploads directory.', 'wp-superpowers' ) );
		}
		return $wp_filesystem;
	}

	/**
	 * Delete one file through the WordPress filesystem.
	 *
	 * @param string $path File path.
	 * @return void
	 */
	private static function delete_file( string $path ): void {
		$filesystem = self::filesystem();
		if ( ! is_wp_error( $filesystem ) ) {
			$filesystem->delete( $path );
		}
	}
}
