import useAsyncResource from './useAsyncResource';

export default function useEditableList( loader, resourceKey, dependencies = [] ) {
	const resource = useAsyncResource( loader, dependencies );
	const items = resource.data?.[ resourceKey ] || [];
	const setItems = ( next ) =>
		resource.setData( {
			...( resource.data || {} ),
			[ resourceKey ]: 'function' === typeof next ? next( items ) : next,
		} );
	const updateItem = ( index, key, value ) =>
		setItems( items.map( ( item, itemIndex ) =>
			itemIndex === index ? { ...item, [ key ]: value } : item
		) );
	const removeItem = ( index ) =>
		setItems( items.filter( ( _, itemIndex ) => itemIndex !== index ) );

	return { ...resource, items, removeItem, setItems, updateItem };
}
