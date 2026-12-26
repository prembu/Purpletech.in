import { Link } from 'react-router'

export const NotFound = () => (
  <section className="wrap page-head section-end"><h1>This page does not exist</h1><p className="lead">The address may have changed. Start from the solutions or the product list.</p>
    <div className="actions"><Link className="btn" to="/solutions">See the solutions</Link><Link className="btn btn-outline" to="/products">See the products</Link></div></section>
)
