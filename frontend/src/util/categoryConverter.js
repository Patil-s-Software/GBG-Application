export const categoryNameConverter = (name) =>{
    switch (name) {
        case 'Food': return '🍔';
        case 'Travel': return '🚕';
        case 'Entertainment': return '🎬';
        case 'Shopping': return '🛍️';
        case 'Rent': return '🏠';
        case 'Couple': return '❤️';
        case 'Trip': return '✈️';
        default: return '📄';
    }
}