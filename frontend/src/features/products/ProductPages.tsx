
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../../shared/api/client'
import { useCartStore } from '../../store/cartStore'
import { Card, Button, Spinner, Empty } from '../../shared/ui'
import type { ProductPage, Category } from '../../types'

export function CatalogPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(0)

  const add = useCartStore(s => s.add)

  const cats = useQuery({
    queryKey: ['categories'],
    queryFn: async () =>
      (await api.get<Category[]>('/categorias')).data
  })

  const products = useQuery({
    queryKey: ['products', search, category, page],
    queryFn: async () =>
      (
        await api.get<ProductPage>('/productos', {
          params: {
            search: search || undefined,
            categoria_id: category || undefined,
            skip: page * 8,
            limit: 8
          }
        })
      ).data
  })

  return (
    <>
      <section
        className="hero hero-premium"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(15,15,14,.94) 0%,
              rgba(15,15,14,.72) 55%,
              rgba(15,15,14,.18) 100%
            ),
            url("/images/hero-food.jpg")
          `
        }}
      >
        <p className="eyebrow">FOOD STORE · EXPERIENCIA GOURMET</p>

        <h1>
          El sabor de lo
          <br />
          <span>extraordinario.</span>
        </h1>

        <p>
          Descubrí sabores únicos, ingredientes seleccionados
          y platos preparados para disfrutar.
        </p>

        <a className="btn hero-button" href="#catalogo">
          Explorar menú
        </a>
      </section>

      <section className="editorial-section">
        <div className="section-heading">
          <p className="eyebrow">NUESTRA SELECCIÓN</p>
          <h2>Un mundo de sabores</h2>
          <p>Encontrá tu próximo favorito.</p>
        </div>

        <div className="editorial-grid">
          <article className="editorial-card">
            <img src="/images/comidas.jpg" alt="Comidas gourmet" />
            <div className="editorial-overlay">
              <span>01 · SABORES</span>
              <h3>Platos principales</h3>
            </div>
          </article>

          <article className="editorial-card">
            <img src="/images/postres.jpg" alt="Postres artesanales" />
            <div className="editorial-overlay">
              <span>02 · DULCES MOMENTOS</span>
              <h3>Postres irresistibles</h3>
            </div>
          </article>

          <article className="editorial-card">
            <img src="/images/promociones.jpg" alt="Hamburguesa especial" />
            <div className="editorial-overlay">
              <span>03 · ESPECIALES</span>
              <h3>Promociones</h3>
            </div>
          </article>
        </div>
      </section>

      <section id="catalogo" className="catalog-section">
        <div className="section-heading">
          <p className="eyebrow">FOOD STORE</p>
          <h2>Nuestro menú</h2>
          <p>Elegí tus favoritos y prepará tu pedido.</p>
        </div>

        <div className="toolbar">
          <input
            placeholder="Buscar producto..."
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(0)
            }}
          />

          <select
            value={category}
            onChange={e => {
              setCategory(e.target.value)
              setPage(0)
            }}
          >
            <option value="">Todas las categorías</option>
            {cats.data?.map(c => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        {products.isLoading ? (
          <Spinner />
        ) : products.data?.items.length ? (
          <div className="products">
            {products.data.items.map(p => (
              <Card key={p.id}>
                <div className="product-image">
                  {p.imagen_url ? (
                    <img src={p.imagen_url} alt={p.nombre} />
                  ) : (
                    <span>🍽️</span>
                  )}
                </div>

                <small>{p.categoria?.nombre}</small>
                <h3>{p.nombre}</h3>
                <p className="muted">{p.descripcion}</p>

                <div className="product-bottom">
                  <strong>
                    ${p.precio_base.toLocaleString('es-AR')}
                  </strong>

                  <Button
                    disabled={!p.disponible || p.stock < 1}
                    onClick={() => add(p)}
                  >
                    Agregar
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Empty>
            No encontramos productos con esos filtros.
          </Empty>
        )}

        <div className="pagination">
          <Button
            disabled={page === 0}
            onClick={() => setPage(p => p - 1)}
          >
            Anterior
          </Button>

          <span>Página {page + 1}</span>

          <Button
            disabled={
              !products.data ||
              (page + 1) * 8 >= products.data.total
            }
            onClick={() => setPage(p => p + 1)}
          >
            Siguiente
          </Button>
        </div>
      </section>
    </>
  )
}

