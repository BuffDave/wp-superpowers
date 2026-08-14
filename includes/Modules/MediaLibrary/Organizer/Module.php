<?php
/**
 * Media Library Organizer module.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\Organizer;

use WP_Superpowers\Core\AbstractModule;
use WP_Superpowers\Modules\MediaLibrary\MediaLibraryAssets;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * In-screen folder sidebar for the Media Library (List + Grid).
 *
 * @since 1.0.0
 */
class Module extends AbstractModule {

	const TAXONOMY = 'wp_superpowers_media_folder';

	/**
	 * {@inheritdoc}
	 */
	public function id(): string {
		return 'media-library-organizer';
	}

	/**
	 * {@inheritdoc}
	 */
	public function name(): string {
		return __( 'Media Library Organizer', 'wp-superpowers' );
	}

	/**
	 * {@inheritdoc}
	 */
	public function description(): string {
		return __( 'Organize Media Library files into flat folders on List and Grid views.', 'wp-superpowers' );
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
	public function boot(): void {
		add_action( 'init', array( $this, 'register_taxonomy' ) );
		add_action( 'pre_get_posts', array( $this, 'filter_by_folder' ) );
		add_filter( 'ajax_query_attachments_args', array( $this, 'filter_ajax_attachments' ) );
		add_filter( 'bulk_actions-upload', array( $this, 'register_bulk_actions' ) );
		add_filter( 'handle_bulk_actions-upload', array( $this, 'handle_bulk_actions' ), 10, 3 );
		add_filter( 'wp_prepare_attachment_for_js', array( $this, 'prepare_attachment_for_js' ), 10, 2 );
		add_action( 'admin_enqueue_scripts', array( MediaLibraryAssets::class, 'enqueue' ) );
		add_action( 'attachment_submitbox_misc_actions', array( $this, 'render_folder_panel' ), 20 );
	}

	/**
	 * Register media folder taxonomy.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function register_taxonomy(): void {
		Folders::register_taxonomy();
	}

	/**
	 * Count inherit attachments for each term (core default often stays at 0).
	 *
	 * @param array<int, int> $terms    Term IDs.
	 * @param string          $taxonomy Taxonomy.
	 * @return void
	 * @since 1.0.0
	 */
	public static function update_term_count( $terms, $taxonomy ): void {
		Folders::update_term_count( $terms, $taxonomy );
	}

	/**
	 * Build flat folder list for the sidebar.
	 *
	 * @return array{folders: array, all_count: int, uncategorized: int}
	 * @since 1.0.0
	 */
	public static function get_tree_payload(): array {
		return Folders::get_tree_payload();
	}

	/**
	 * Whether a folder slug means Uncategorized.
	 *
	 * @param string $slug Slug.
	 * @return bool
	 * @since 1.0.0
	 */
	public static function is_uncategorized_slug( string $slug ): bool {
		return Folders::is_uncategorized_slug( $slug );
	}

	/**
	 * Attachment IDs that belong to any media folder.
	 *
	 * @return array<int, int>
	 * @since 1.0.0
	 */
	public static function get_categorized_attachment_ids(): array {
		return Folders::get_categorized_attachment_ids();
	}

	/**
	 * Apply Uncategorized filter args (attachments with no folder term).
	 *
	 * @param array<string, mixed> $args Query args.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	private function apply_uncategorized_args( array $args ): array {
		return Folders::apply_uncategorized_args( $args );
	}

	/**
	 * Read requested folder slug from request / query args.
	 *
	 * @param array<string, mixed> $args Query args.
	 * @return string
	 * @since 1.0.0
	 */
	private function requested_folder_slug( array $args ): string {
		return Folders::requested_folder_slug( $args );
	}

	/**
	 * Expose current folder id on attachment models for Attachment details UI.
	 *
	 * @param array    $response   Attachment data for JS.
	 * @param \WP_Post $attachment Attachment post.
	 * @return array
	 * @since 1.0.0
	 */
	public function prepare_attachment_for_js( $response, $attachment ): array {
		if ( ! $attachment instanceof \WP_Post ) {
			return $response;
		}
		$terms                                = wp_get_object_terms( (int) $attachment->ID, self::TAXONOMY, array( 'fields' => 'ids' ) );
		$response['wp_superpowers_folder_id'] = ( ! is_wp_error( $terms ) && ! empty( $terms ) ) ? (int) $terms[0] : 0;
		return $response;
	}

	/**
	 * Apply folder filter to Media Library list query.
	 *
	 * @param \WP_Query $query Query.
	 * @return void
	 * @since 1.0.0
	 */
	public function filter_by_folder( $query ): void {
		if ( ! is_admin() || ! $query->is_main_query() ) {
			return;
		}

		global $pagenow;
		$screen    = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		$is_upload = ( $screen && 'upload' === $screen->base ) || ( isset( $pagenow ) && 'upload.php' === $pagenow );
		if ( ! $is_upload ) {
			return;
		}

		$slug = $this->requested_folder_slug( array() );
		if ( '' === $slug || '0' === $slug ) {
			return;
		}

		$query->set( self::TAXONOMY, null );

		if ( self::is_uncategorized_slug( $slug ) ) {
			$args = $this->apply_uncategorized_args( array() );
			if ( ! empty( $args['post__not_in'] ) ) {
				$query->set( 'post__not_in', $args['post__not_in'] );
			}
			return;
		}

		$query->set(
			'tax_query',
			array(
				array(
					'taxonomy'         => self::TAXONOMY,
					'field'            => 'slug',
					'terms'            => $slug,
					'include_children' => false,
				),
			)
		);
	}

	/**
	 * Filter Grid view AJAX attachment queries.
	 *
	 * @param array<string, mixed> $args Query args.
	 * @return array<string, mixed>
	 * @since 1.0.0
	 */
	public function filter_ajax_attachments( array $args ): array {
		$slug = $this->requested_folder_slug( $args );

		unset( $args[ self::TAXONOMY ], $args['wp_superpowers_mo_folder'] );

		if ( '' === $slug || '0' === $slug ) {
			return $args;
		}

		if ( self::is_uncategorized_slug( $slug ) ) {
			return $this->apply_uncategorized_args( $args );
		}

		$tax_query         = isset( $args['tax_query'] ) && is_array( $args['tax_query'] ) ? $args['tax_query'] : array();
		$tax_query[]       = array(
			'taxonomy'         => self::TAXONOMY,
			'field'            => 'slug',
			'terms'            => $slug,
			'include_children' => false,
		);
		$args['tax_query'] = $tax_query; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
		return $args;
	}

	/**
	 * Register bulk actions for moving to folders.
	 *
	 * @param array<string, string> $actions Actions.
	 * @return array<string, string>
	 * @since 1.0.0
	 */
	public function register_bulk_actions( array $actions ): array {
		$terms = get_terms(
			array(
				'taxonomy'   => self::TAXONOMY,
				'hide_empty' => false,
			)
		);
		if ( is_wp_error( $terms ) || empty( $terms ) ) {
			return $actions;
		}
		foreach ( $terms as $term ) {
			$actions[ 'wp_superpowers_move_folder_' . $term->term_id ] = sprintf(
				/* translators: %s: folder name */
				__( 'Move to folder: %s', 'wp-superpowers' ),
				$term->name
			);
		}
		$actions['wp_superpowers_remove_folder'] = __( 'Remove from folders', 'wp-superpowers' );
		return $actions;
	}

	/**
	 * Handle bulk move/remove folder.
	 *
	 * @param string                 $redirect Redirect URL.
	 * @param string                 $action   Action slug.
	 * @param array<int, int|string> $ids      Attachment IDs.
	 * @return string
	 * @since 1.0.0
	 */
	public function handle_bulk_actions( string $redirect, string $action, array $ids ): string {
		if ( 'wp_superpowers_remove_folder' === $action ) {
			foreach ( $ids as $id ) {
				$id = (int) $id;
				if ( ! current_user_can( 'edit_post', $id ) ) {
					continue;
				}
				wp_set_object_terms( $id, array(), self::TAXONOMY, false );
			}
			return $redirect;
		}

		if ( 0 !== strpos( $action, 'wp_superpowers_move_folder_' ) ) {
			return $redirect;
		}

		$term_id = (int) substr( $action, strlen( 'wp_superpowers_move_folder_' ) );
		if ( $term_id <= 0 ) {
			return $redirect;
		}

		foreach ( $ids as $id ) {
			$id = (int) $id;
			if ( ! current_user_can( 'edit_post', $id ) ) {
				continue;
			}
			wp_set_object_terms( $id, array( $term_id ), self::TAXONOMY, false );
		}

		return $redirect;
	}

	/**
	 * Folder selector on the classic attachment edit screen.
	 *
	 * @return void
	 * @since 1.0.0
	 */
	public function render_folder_panel(): void {
		global $post;
		if ( ! $post || 'attachment' !== $post->post_type ) {
			return;
		}

		$terms   = wp_get_object_terms( (int) $post->ID, self::TAXONOMY, array( 'fields' => 'ids' ) );
		$current = ( ! is_wp_error( $terms ) && ! empty( $terms ) ) ? (int) $terms[0] : 0;

		$folders = get_terms(
			array(
				'taxonomy'   => self::TAXONOMY,
				'hide_empty' => false,
				'orderby'    => 'name',
				'order'      => 'ASC',
			)
		);
		?>
		<div class="misc-pub-section wps-mo-classic-panel-wrap">
		<div
			class="wps-mo-classic-file-tools wps-mo-attachment-panel"
			data-attachment-id="<?php echo esc_attr( (string) $post->ID ); ?>"
		>
			<div class="wps-mo-panel-header">
				<span class="wps-mo-panel-title dashicons dashicons-superhero" aria-hidden="true"></span>
				<span class="wps-mo-panel-title-text"><?php esc_html_e( 'Folders', 'wp-superpowers' ); ?></span>
			</div>
			<div class="wps-mo-panel-body">
				<div class="wps-mo-panel-row wps-mo-attachment-folder">
					<label class="wps-mo-panel-label" for="wps-mo-classic-folder-<?php echo esc_attr( (string) $post->ID ); ?>">
						<?php esc_html_e( 'Folder', 'wp-superpowers' ); ?>
					</label>
					<select
						id="wps-mo-classic-folder-<?php echo esc_attr( (string) $post->ID ); ?>"
						class="wps-mo-folder-select"
						data-classic-folder-select="1"
						data-previous-folder="<?php echo esc_attr( (string) $current ); ?>"
					>
						<option value="0" <?php selected( $current, 0 ); ?>><?php esc_html_e( 'Uncategorized', 'wp-superpowers' ); ?></option>
						<?php if ( ! is_wp_error( $folders ) ) : ?>
							<?php foreach ( $folders as $folder ) : ?>
								<option value="<?php echo esc_attr( (string) $folder->term_id ); ?>" <?php selected( $current, (int) $folder->term_id ); ?>>
									<?php echo esc_html( $folder->name ); ?>
								</option>
							<?php endforeach; ?>
						<?php endif; ?>
					</select>
				</div>
			</div>
		</div>
		</div>
		<?php
	}
}
