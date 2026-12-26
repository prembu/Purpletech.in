import { NavLink, useParams } from 'react-router'
import { Closing } from '../components/Closing'
import { PageHero } from '../components/PageHero'
import { ProductList } from '../components/ProductList'
import { categories, products } from '../data/products'
import { worlds } from '../data/worlds'
import { NotFound } from './NotFound'

export function Products() {
  const { category } = useParams()
  const shown = category ? categories.filter((c) => c.id === category) : categories
  if (!shown.length) return <NotFound />
  return (
    <>
      <PageHero
        world={worlds[category ?? 'products']}
        title={category ? `${shown[0].name} products` : 'Products'}
        text={category ? shown[0].text : 'Software that takes over one job at a time. Each product works alone and can become part of a larger solution.'}
      >
        <nav className="tabs" aria-label="Product categories">
          <NavLink to="/products" end>All products</NavLink>
          {categories.map((c) => <NavLink key={c.id} to={`/products/${c.id}`}>{c.name}</NavLink>)}
        </nav>
      </PageHero>
      <div className="wrap section-end">
        {shown.map((c) => (
          <section className="cat" key={c.id} aria-label={c.name}>
            {!category && <div><h2>{c.name}</h2><p>{c.text}</p></div>}
            <ProductList items={products.filter((p) => p.category === c.id)} />
          </section>
        ))}
      </div>
      <Closing title="Looking for something specific?" text="Tell us what the system has to do. We will show you the closest product and what would need to change." />
    </>
  )
}
