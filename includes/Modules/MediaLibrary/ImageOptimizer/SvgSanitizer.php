<?php
/**
 * SVG validation and sanitization.
 *
 * @package WP_Superpowers
 */

namespace WP_Superpowers\Modules\MediaLibrary\ImageOptimizer;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Validates and sanitizes browser-optimized SVG documents.
 *
 * @since 1.1.0
 */
class SvgSanitizer {

	/**
	 * Sanitize SVG markup.
	 *
	 * @param string $svg SVG document.
	 * @return string|\WP_Error
	 */
	public static function sanitize( string $svg ) {
		if ( ! class_exists( 'DOMDocument' ) ) {
			return new \WP_Error( 'dom_unavailable', __( 'The DOM extension required to validate SVG files is not installed.', 'wp-superpowers' ) );
		}

		$previous = libxml_use_internal_errors( true );
		$document = new \DOMDocument();
		$loaded   = $document->loadXML( $svg, LIBXML_NONET | LIBXML_NOBLANKS );
		libxml_clear_errors();
		libxml_use_internal_errors( $previous );

		// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		if ( ! $loaded || ! $document->documentElement || 'svg' !== strtolower( $document->documentElement->localName ) ) {
			return new \WP_Error( 'invalid_svg', __( 'The SVG file is not valid XML.', 'wp-superpowers' ) );
		}

		$xpath          = new \DOMXPath( $document );
		$remove_queries = array(
			'//comment()',
			'//*[local-name()="metadata"]',
			'//*[local-name()="script"]',
			'//*[local-name()="foreignObject"]',
			'//*[local-name()="iframe"]',
			'//*[local-name()="object"]',
			'//*[local-name()="embed"]',
			'//*[local-name()="style"]',
			'//*[local-name()="animate"]',
			'//*[local-name()="animateMotion"]',
			'//*[local-name()="animateTransform"]',
			'//*[local-name()="set"]',
			'//*[namespace-uri()="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"]',
		);
		foreach ( $remove_queries as $query ) {
			$nodes = $xpath->query( $query );
			if ( false === $nodes ) {
				continue;
			}
			foreach ( iterator_to_array( $nodes ) as $node ) {
				// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
				if ( $node->parentNode ) {
					// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
					$node->parentNode->removeChild( $node );
				}
			}
		}

		$elements = $xpath->query( '//*' );
		if ( false !== $elements ) {
			foreach ( iterator_to_array( $elements ) as $element ) {
				if ( ! $element instanceof \DOMElement || ! $element->hasAttributes() ) {
					continue;
				}
				foreach ( iterator_to_array( $element->attributes ) as $attribute ) {
					// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
					$namespace = (string) $attribute->namespaceURI;
					// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
					$name   = strtolower( (string) $attribute->localName );
					$value  = trim( (string) $attribute->value );
					$unsafe = 0 === strpos( $name, 'on' )
						|| ( in_array( $name, array( 'href', 'src' ), true ) && '' !== $value && '#' !== $value[0] )
						|| preg_match( '/^\s*(?:javascript|data):/i', $value )
						|| preg_match( '/url\s*\(\s*(?!["\']?#)/i', $value )
						|| ( 'style' === $name && preg_match( '/(?:expression\s*\(|@import)/i', $value ) );
					if ( $unsafe || false !== strpos( $namespace, 'inkscape.org' ) || false !== strpos( $namespace, 'sodipodi.sourceforge.net' ) ) {
						$element->removeAttributeNode( $attribute );
					}
				}
			}
		}

		// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$document->formatOutput = false;
		// phpcs:ignore WordPress.NamingConventions.ValidVariableName.UsedPropertyNotSnakeCase
		$sanitized = $document->saveXML( $document->documentElement );
		if ( false === $sanitized ) {
			return new \WP_Error( 'svg_save_failed', __( 'The SVG could not be sanitized.', 'wp-superpowers' ) );
		}

		return trim( preg_replace( '/>\s+</', '><', $sanitized ) ?? $sanitized );
	}
}
