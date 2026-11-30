
from sqlmodel import Session, select

from app.core.database import create_all_tables, engine
from app.core.security import hash_password
from app.modules.usuarios.models import Usuario
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto


def seed():
    create_all_tables()

    with Session(engine) as s:

        # Crear administrador si no existe
        admin = s.exec(
            select(Usuario).where(Usuario.username == "admin")
        ).first()

        if not admin:
            s.add(
                Usuario(
                    username="admin",
                    full_name="Administrador Food Store",
                    email="admin@foodstore.local",
                    hashed_password=hash_password("Admin1234!"),
                    role="admin"
                )
            )

        # Categorías y productos iniciales
        categories = {
            "Hamburguesas": {
                "descripcion": "Hamburguesas y combos",
                "productos": [
                    ("Classic Burger", "Hamburguesa clásica", 4500, 25, "/images/classic_burger.jpg"),
                    ("Doble Cheese", "Doble carne y queso", 5900, 20, "/images/doble_cheese.jpg"),
                    ("Veggie Burger", "Medallón vegetal", 5100, 12, "/images/veggie_burger.jpg")
                ]
            },
            "Pizzas": {
                "descripcion": "Pizzas artesanales",
                "productos": [
                    ("Muzzarella", "Salsa, muzzarella y aceitunas", 7500, 15, "/images/muzzarella.jpg"),
                    ("Napolitana", "Tomate y ajo", 8200, 10, "/images/napolitana.jpg"),
                    ("Especial", "Jamón, morrones y huevo", 9300, 9, "/images/especial.jpg")
                ]
            },
            "Bebidas": {
                "descripcion": "Bebidas frías",
                "productos": [
                    ("Agua mineral", "Botella 500 ml", 1200, 40, "/images/agua_mineral.jpg"),
                    ("Gaseosa cola", "Lata 354 ml", 1800, 35, "/images/gaseosa_cola.jpg"),
                    ("Limonada", "Limonada natural", 2200, 18, "/images/limonada.jpg")
                ]
            }
        }

        for nombre_categoria, datos in categories.items():

            categoria = s.exec(
                select(Categoria).where(
                    Categoria.nombre == nombre_categoria
                )
            ).first()

            if not categoria:
                categoria = Categoria(
                    nombre=nombre_categoria,
                    descripcion=datos["descripcion"]
                )
                s.add(categoria)
                s.flush()

            for nombre, descripcion, precio, stock, imagen in datos["productos"]:

                producto = s.exec(
                    select(Producto).where(
                        Producto.nombre == nombre
                    )
                ).first()

                if not producto:
                    producto = Producto(
                        categoria_id=categoria.id,
                        nombre=nombre,
                        descripcion=descripcion,
                        precio_base=precio,
                        stock=stock,
                        disponible=True,
                        activo=True,
                        imagen_url=imagen
                    )
                    s.add(producto)
                else:
                    # Actualizar la imagen de productos existentes
                    producto.imagen_url = imagen

        s.commit()

    print("Carga inicial de Food Store finalizada correctamente.")


if __name__ == "__main__":
    seed()

