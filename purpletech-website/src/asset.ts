export const asset = (file: string) => import.meta.env.BASE_URL + file
/** Photographs come in three cuts: wide, a smaller wide one, and an upright one for phones. */
export const photo = (name: string, cut?: 'sm' | 'tall') => asset(`photos/${name}${cut ? `-${cut}` : ''}.webp`)
