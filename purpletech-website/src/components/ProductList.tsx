import { Link } from 'react-router'
import { productPath } from '../data/products'
import type { Product } from '../data/types'
import { Photo } from './Photo'

export const ProductList = ({ items }: { items: Product[] }) => (
  <ul className="plist">
    {items.map((p) => <li key={p.slug}><Link to={productPath(p)}><i><Photo name={p.photo} small /></i><b>{p.name}</b><span>{p.short}</span></Link></li>)}
  </ul>
)
