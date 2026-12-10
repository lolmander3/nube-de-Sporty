import React, { useEffect, useState } from 'react'
import ProductModel from '../../models/ProductModel'
import '../../styles/PublicHome.css'

const ProductCatalog = ({ embedded = false }) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const result = await ProductModel.getAllProducts()
        if (result.success) {
          setProducts(result.data)
        } else {
          setError('No se pudieron cargar los productos')
        }
      } catch (loadError) {
        setError(loadError?.message || 'No se pudieron cargar los productos')
      } finally {
        setLoading(false)
      }
    }

    void fetchProducts()
  }, [])

  return (
    <section id="catalogo" className={`ph-catalog${embedded ? ' ph-catalog--embedded' : ''}`}>
      <div className="ph-section-head">
        <span className="ph-eyebrow dark">Tienda oficial</span>
        <h2>Catálogo</h2>
        <p>Uniformes, inscripciones y todo lo necesario para entrenar.</p>
      </div>

      {loading && <p className="ph-catalog-status">Cargando catálogo...</p>}
      {error && <p className="ph-catalog-status ph-catalog-error">{error}</p>}

      {!loading && !error && (
        products.length === 0 ? (
          <p className="ph-catalog-status">No hay productos disponibles en este momento.</p>
        ) : (
          <div className="ph-catalog-grid">
            {products.map((product) => (
              <article key={product.id} className="ph-product-card">
                <div className="ph-product-image">
                  {product.imagen ? (
                    <img src={product.imagen} alt={product.nombre} />
                  ) : (
                    <span className="ph-product-noimage">{product.nombre}</span>
                  )}
                </div>
                <div className="ph-product-body">
                  <h3>{product.nombre}</h3>
                  <p>{product.descripcion || 'Sin descripción'}</p>
                  <div className="ph-product-footer">
                    <span className="ph-product-price">${product.precio}</span>
                    <a className="ph-product-btn" href="https://web.whatsapp.com/">
                      Pedir por WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      )}
    </section>
  )
}

export default ProductCatalog
