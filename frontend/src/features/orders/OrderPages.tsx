
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../../shared/api/client'
import { useCartStore } from '../../store/cartStore'
import { Card, Button, Empty } from '../../shared/ui'
import type { Order } from '../../types'
import { useNavigate } from 'react-router-dom'

type OrderWithDate = Order & {
  created_at?: string
}

function formatOrderDate(date?: string) {
  if (!date) return 'Fecha no disponible'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Fecha no disponible'
  }

  return parsedDate.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

export function CartPage() {
  const { items, remove, quantity, total } = useCartStore()

  return (
    <>
      <h1>Mi carrito</h1>

      {!items.length ? (
        <Empty>Tu carrito está vacío.</Empty>
      ) : (
        <>
          <div className="stack">
            {items.map(i => (
              <Card key={i.producto_id}>
                <div className="cartline">
                  <div>
                    <b>{i.nombre}</b>
                    <p className="muted">
                      ${i.precio_unitario.toLocaleString('es-AR')} c/u
                    </p>
                  </div>

                  <input
                    aria-label="Cantidad"
                    type="number"
                    min="1"
                    value={i.cantidad}
                    onChange={e =>
                      quantity(i.producto_id, Number(e.target.value))
                    }
                  />

                  <b>
                    ${(i.precio_unitario * i.cantidad).toLocaleString('es-AR')}
                  </b>

                  <button
                    className="linkbtn danger"
                    onClick={() => remove(i.producto_id)}
                  >
                    Quitar
                  </button>
                </div>
              </Card>
            ))}
          </div>

          <h2 className="total">
            Total: ${total().toLocaleString('es-AR')}
          </h2>

          <a className="btn" href="/checkout">
            Continuar al pago
          </a>
        </>
      )}
    </>
  )
}

export function CheckoutPage() {
  const { items, total, clear } = useCartStore()
  const [address, setAddress] = useState('')
  const [payment, setPayment] = useState('EFECTIVO')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const nav = useNavigate()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    try {
      await api.post('/pedidos', {
        items: items.map(i => ({
          producto_id: i.producto_id,
          cantidad: i.cantidad
        })),
        direccion_entrega: address,
        forma_pago: payment,
        notas: notes || null
      })

      clear()
      nav('/mis-pedidos')
    } catch (err: unknown) {
      const e = err as {
        response?: {
          data?: {
            detail?: string
          }
        }
      }

      setError(
        e.response?.data?.detail || 'No se pudo crear el pedido'
      )
    }
  }

  return (
    <>
      <h1>Confirmar pedido</h1>

      <Card>
        <form onSubmit={submit}>
          <label>
            Dirección de entrega
            <input
              minLength={5}
              maxLength={200}
              required
              value={address}
              onChange={e => setAddress(e.target.value)}
            />
          </label>

          <label>
            Forma de pago
            <select
              value={payment}
              onChange={e => setPayment(e.target.value)}
            >
              <option>EFECTIVO</option>
              <option>TRANSFERENCIA</option>
            </select>
          </label>

          <label>
            Notas
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </label>

          <h3>Total: ${total().toLocaleString('es-AR')}</h3>

          {error && <p className="error">{error}</p>}

          <Button disabled={!items.length}>
            Confirmar compra
          </Button>
        </form>
      </Card>
    </>
  )
}

export function MyOrdersPage() {
  const qc = useQueryClient()

  const q = useQuery({
    queryKey: ['orders'],
    queryFn: async () =>
      (await api.get<{ items: OrderWithDate[] }>('/pedidos')).data
  })

  const cancel = useMutation({
    mutationFn: (id: number) =>
      api.patch(`/pedidos/${id}/cancelar`),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] })
    }
  })

  return (
    <>
      <h1>Mis pedidos</h1>

      {q.isLoading ? (
        <p className="muted">Cargando pedidos...</p>
      ) : q.isError ? (
        <p className="error">No se pudieron cargar los pedidos.</p>
      ) : q.data?.items.length ? (
        q.data.items.map(o => (
          <Card key={o.id}>
            <div className="row-between">
              <h3>Pedido #{o.id}</h3>
              <span className="badge">{o.estado}</span>
            </div>

            <p>
              {formatOrderDate(o.created_at)} · {o.forma_pago}
            </p>

            <p>{o.direccion_entrega}</p>

            <ul>
              {o.items.map((i, n) => (
                <li key={n}>
                  {i.cantidad} × {i.nombre_producto} — $
                  {i.subtotal.toLocaleString('es-AR')}
                </li>
              ))}
            </ul>

            <b>Total: ${o.total.toLocaleString('es-AR')}</b>

            {o.estado === 'PENDIENTE' && (
              <Button
                disabled={cancel.isPending}
                onClick={() => cancel.mutate(o.id)}
              >
                {cancel.isPending ? 'Cancelando...' : 'Cancelar pedido'}
              </Button>
            )}

            {cancel.isError && (
              <p className="error">
                No se pudo cancelar el pedido. Intentá nuevamente.
              </p>
            )}
          </Card>
        ))
      ) : (
        <Empty>Todavía no tenés pedidos.</Empty>
      )}
    </>
  )
}

