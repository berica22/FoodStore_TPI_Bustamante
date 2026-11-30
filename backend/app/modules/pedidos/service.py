
from datetime import datetime, timezone

from sqlmodel import select, func

from app.modules.pedidos.models import Pedido, DetallePedido
from app.modules.productos.models import Producto
from app.modules.pedidos.schemas import (
    PedidoRead,
    DetallePedidoRead,
    ResumenPedidos
)
from app.modules.pedidos.unit_of_work import PedidoUnitOfWork


TRANSITIONS = {
    "PENDIENTE": ["EN_PREPARACION", "CANCELADO"],
    "EN_PREPARACION": ["ENTREGADO", "CANCELADO"],
    "ENTREGADO": [],
    "CANCELADO": []
}


class PedidoService:

    def __init__(self, uow=PedidoUnitOfWork):
        self.uow = uow

    def crear(self, data, usuario):
        with self.uow() as u:
            ids = [item.producto_id for item in data.items]

            if len(ids) != len(set(ids)):
                raise ValueError(
                    "No se puede repetir un producto en el pedido"
                )

            if data.forma_pago not in ("EFECTIVO", "TRANSFERENCIA"):
                raise ValueError("Forma de pago inválida")

            pedido = Pedido(
                usuario_id=usuario.id,
                forma_pago=data.forma_pago,
                direccion_entrega=data.direccion_entrega,
                notas=data.notas,
                total=0
            )

            u.pedidos.add(pedido)
            u.session.flush()

            total = 0

            for item in data.items:
                producto = u.productos.get_by_id(item.producto_id)

                if not producto or not producto.activo:
                    raise LookupError(
                        "Producto inexistente o inactivo"
                    )

                if not producto.disponible:
                    raise ValueError(
                        f"Producto no disponible: {producto.nombre}"
                    )

                if producto.stock < item.cantidad:
                    raise ValueError(
                        f"Stock insuficiente para {producto.nombre}"
                    )

                producto.stock -= item.cantidad
                u.session.add(producto)

                subtotal = producto.precio_base * item.cantidad
                total += subtotal

                detalle = DetallePedido(
                    pedido_id=pedido.id,
                    producto_id=producto.id,
                    cantidad=item.cantidad,
                    nombre_producto=producto.nombre,
                    precio_unitario=producto.precio_base,
                    subtotal=subtotal
                )

                u.session.add(detalle)

            pedido.total = total
            u.session.add(pedido)
            u.session.flush()

            return self._read(u.session, pedido)

    def _read(self, session, pedido):
        # Importante: primero persistimos los cambios en la sesión.
        # No usamos session.refresh(), porque podría recuperar
        # valores anteriores y descartar modificaciones pendientes.
        session.flush()

        items = session.exec(
            select(DetallePedido).where(
                DetallePedido.pedido_id == pedido.id
            )
        ).all()

        return PedidoRead(
            id=pedido.id,
            usuario_id=pedido.usuario_id,
            estado=pedido.estado,
            forma_pago=pedido.forma_pago,
            direccion_entrega=pedido.direccion_entrega,
            notas=pedido.notas,
            total=pedido.total,
            created_at=pedido.created_at,
            items=[
                DetallePedidoRead.model_validate(item)
                for item in items
            ]
        )

    def listar(self, usuario, skip=0, limit=20, estado=None):
        with self.uow() as u:
            query = select(Pedido)

            if usuario.role != "admin":
                query = query.where(
                    Pedido.usuario_id == usuario.id
                )

            if estado:
                query = query.where(Pedido.estado == estado)

            rows = u.session.exec(
                query.offset(skip).limit(limit)
            ).all()

            total = len(
                u.session.exec(query).all()
            )

            return {
                "total": total,
                "items": [
                    self._read(u.session, pedido)
                    for pedido in rows
                ]
            }

    def detalle(self, id, usuario):
        with self.uow() as u:
            pedido = u.pedidos.get_by_id(id)

            if not pedido:
                raise LookupError("Pedido no encontrado")

            if (
                usuario.role != "admin"
                and pedido.usuario_id != usuario.id
            ):
                raise PermissionError("Pedido ajeno")

            return self._read(u.session, pedido)

    def cambiar_estado(self, id, estado):
        with self.uow() as u:
            pedido = u.pedidos.get_by_id(id)

            if not pedido:
                raise LookupError("Pedido no encontrado")

            if estado not in TRANSITIONS.get(pedido.estado, []):
                raise ValueError("Transición de estado inválida")

            if estado == "CANCELADO":
                self._restore(u.session, pedido.id)

            pedido.estado = estado
            pedido.updated_at = datetime.now(timezone.utc)

            u.session.add(pedido)
            u.session.flush()

            return self._read(u.session, pedido)

    def cancelar_propio(self, id, usuario):
        with self.uow() as u:
            pedido = u.pedidos.get_by_id(id)

            if not pedido:
                raise LookupError("Pedido no encontrado")

            if pedido.usuario_id != usuario.id:
                raise PermissionError("Pedido ajeno")

            if pedido.estado != "PENDIENTE":
                raise ValueError(
                    "Solo se puede cancelar un pedido PENDIENTE"
                )

            # Devolver el stock de los productos del pedido.
            self._restore(u.session, pedido.id)

            # Actualizar el estado antes de construir la respuesta.
            pedido.estado = "CANCELADO"
            pedido.updated_at = datetime.now(timezone.utc)

            u.session.add(pedido)
            u.session.flush()

            return self._read(u.session, pedido)

    def _restore(self, session, pedido_id):
        detalles = session.exec(
            select(DetallePedido).where(
                DetallePedido.pedido_id == pedido_id
            )
        ).all()

        for detalle in detalles:
            producto = session.get(
                Producto,
                detalle.producto_id
            )

            if producto:
                producto.stock += detalle.cantidad
                session.add(producto)

        session.flush()

    def resumen(self):
        with self.uow() as u:
            counts = {}

            for state in TRANSITIONS:
                counts[state] = u.session.exec(
                    select(func.count())
                    .select_from(Pedido)
                    .where(Pedido.estado == state)
                ).one()

            today = datetime.now().date()

            rows = u.session.exec(
                select(Pedido).where(
                    func.date(Pedido.created_at) == today
                )
            ).all()

            delivered = u.session.exec(
                select(Pedido).where(
                    Pedido.estado == "ENTREGADO"
                )
            ).all()

            return ResumenPedidos(
                pendientes=counts["PENDIENTE"],
                en_preparacion=counts["EN_PREPARACION"],
                entregados=counts["ENTREGADO"],
                cancelados=counts["CANCELADO"],
                pedidos_hoy=len(rows),
                ingresos_entregados=sum(
                    pedido.total for pedido in delivered
                )
            )

