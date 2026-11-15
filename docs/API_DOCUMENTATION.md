# Daily Meal API - Documentacion de Endpoints

Sistema Backend REST API para la aplicacion universitaria Daily Meal. Desarrollado con Fastify y SQLite.

## Configuracion Base

- URL Base: http://localhost:3000/api/v1
- Documentacion Interactiva Swagger UI: http://localhost:3000/docs
- Header de Autenticacion: Authorization: Bearer <TOKEN_JWT>

## Cuentas Preconfiguradas de Prueba

Todas las cuentas generadas en el script de seed utilizan la contrasena: `DailyMeal2026!`

| Rol | Correo Electronico | Nombre | Campus |
| --- | --- | --- | --- |
| SUPER_ADMIN | superadmin@dailymeal.edu.mx | Ing. Roberto Saldana Vega | Global |
| CAMPUS_ADMIN | admin.cu@dailymeal.edu.mx | Mtra. Gabriela Fuentes Rivas | Campus CU |
| CAMPUS_ADMIN | admin.zac@dailymeal.edu.mx | Dr. Alejandro Morales Ramos | Campus Zacatenco |
| STORE_OWNER | cafeteria.ciencias@dailymeal.edu.mx | Maricela Ortiz Dominguez | Campus CU (Cafeteria Ciencias) |
| STORE_STAFF | staff.ciencias@dailymeal.edu.mx | Juan Pablo Rios Gomez | Campus CU (Cafeteria Ciencias) |
| STORE_OWNER | taqueria.ingenieria@dailymeal.edu.mx | Hector Mendoza Trejo | Campus CU (Taqueria Ingenieria) |
| STORE_OWNER | baguettes.zac@dailymeal.edu.mx | Patricia Navarro Beltran | Campus Zacatenco |
| CONSUMER | diego.campos@alumnos.unam.mx | Diego Alberto Campos Luna | Campus CU (Estudiante) |
| CONSUMER | valeria.solis@alumnos.unam.mx | Valeria Solis Mendez | Campus CU (Estudiante) |
| CONSUMER | fernando.ibarra@profesores.unam.mx | Dr. Fernando Ibarra Cruz | Campus CU (Profesor) |
| CONSUMER | carlos.tapia@alumnos.ipn.mx | Carlos Eduardo Tapia Flores | Campus Zacatenco (Estudiante) |

---

## 1. Modulo de Autenticacion (/api/v1/auth)

### Iniciar Sesion
- Metodo: POST
- Ruta: `/api/v1/auth/login`
- Acceso: Publico

Body:
```json
{
  "email": "diego.campos@alumnos.unam.mx",
  "password": "DailyMeal2026!"
}
```

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Inicio de sesion exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 8,
      "name": "Diego Alberto Campos Luna",
      "email": "diego.campos@alumnos.unam.mx",
      "role": "CONSUMER",
      "campus_id": 1,
      "campus_name": "Universidad Nacional Autonoma de Mexico - Campus CU",
      "phone": "55-7182-9384",
      "student_or_staff_id": "317284910",
      "is_active": 1,
      "store": null
    }
  }
}
```

### Registrar Consumidor (Alumno / Docente / Administrativo)
- Metodo: POST
- Ruta: `/api/v1/auth/register`
- Acceso: Publico

Body:
```json
{
  "name": "Mariana Lopez Castro",
  "email": "mariana.lopez@alumnos.unam.mx",
  "password": "PasswordSeguro2026!",
  "campus_id": 1,
  "phone": "55-1122-3344",
  "student_or_staff_id": "319405812"
}
```

Respuesta Exitosa (201 Created):
```json
{
  "success": true,
  "message": "Registro de usuario exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 12,
      "name": "Mariana Lopez Castro",
      "email": "mariana.lopez@alumnos.unam.mx",
      "role": "CONSUMER",
      "campus_id": 1,
      "phone": "55-1122-3344",
      "student_or_staff_id": "319405812",
      "is_active": 1
    }
  }
}
```

### Obtener Perfil Actual
- Metodo: GET
- Ruta: `/api/v1/auth/me`
- Acceso: Requiere Token JWT

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Perfil de usuario obtenido",
  "data": {
    "id": 8,
    "name": "Diego Alberto Campos Luna",
    "email": "diego.campos@alumnos.unam.mx",
    "role": "CONSUMER",
    "campus_id": 1,
    "campus_name": "Universidad Nacional Autonoma de Mexico - Campus CU",
    "phone": "55-7182-9384",
    "student_or_staff_id": "317284910",
    "is_active": 1,
    "store": null
  }
}
```

### Cambiar Contrasena
- Metodo: PUT
- Ruta: `/api/v1/auth/change-password`
- Acceso: Requiere Token JWT

Body:
```json
{
  "current_password": "DailyMeal2026!",
  "new_password": "NuevaContrasena2026!"
}
```

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Contrasena actualizada exitosamente",
  "data": null
}
```

---

## 2. Modulo de Campuses (/api/v1/campuses)

### Listar Campuses
- Metodo: GET
- Ruta: `/api/v1/campuses`
- Acceso: Publico

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Campuses obtenidos exitosamente",
  "data": [
    {
      "id": 2,
      "name": "Instituto Politecnico Nacional - Campus Zacatenco",
      "code": "IPN-ZAC",
      "address": "Av. Instituto Politecnico Nacional, GAM",
      "city": "Ciudad de Mexico",
      "created_at": "2026-10-29 18:38:05"
    },
    {
      "id": 1,
      "name": "Universidad Nacional Autonoma de Mexico - Campus CU",
      "code": "UNAM-CU",
      "address": "Av. Universidad 3000, Coyoacan",
      "city": "Ciudad de Mexico",
      "created_at": "2026-10-29 18:38:05"
    }
  ]
}
```

### Obtener Campus por ID
- Metodo: GET
- Ruta: `/api/v1/campuses/:id`
- Acceso: Publico

### Crear Campus
- Metodo: POST
- Ruta: `/api/v1/campuses`
- Acceso: SUPER_ADMIN

Body:
```json
{
  "name": "Universidad Autonoma Metropolitana - Unidad Cuajimalpa",
  "code": "UAM-CUA",
  "address": "Av. Vasco de Quiroga 4871, Santa Fe Cuajimalpa",
  "city": "Ciudad de Mexico"
}
```

Respuesta Exitosa (201 Created).

---

## 3. Modulo de Usuarios (/api/v1/users)

### Listar Usuarios
- Metodo: GET
- Ruta: `/api/v1/users`
- Parametros Query opcionales: `role`, `campus_id`, `is_active`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN

### Obtener Usuario por ID
- Metodo: GET
- Ruta: `/api/v1/users/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN

### Crear Usuario Administrativo o de Tienda
- Metodo: POST
- Ruta: `/api/v1/users`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN

Body:
```json
{
  "name": "Armando Morales Garcia",
  "email": "armando.morales@dailymeal.edu.mx",
  "password": "Password2026!",
  "role": "STORE_STAFF",
  "campus_id": 1,
  "phone": "55-4433-2211",
  "student_or_staff_id": "EMP-205"
}
```

### Actualizar Usuario
- Metodo: PUT
- Ruta: `/api/v1/users/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN

---

## 4. Modulo de Tiendas (/api/v1/stores)

### Listar Tiendas
- Metodo: GET
- Ruta: `/api/v1/stores`
- Parametros Query opcionales: `campus_id`, `is_open`, `search`
- Acceso: Publico

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Tiendas obtenidas exitosamente",
  "data": [
    {
      "id": 1,
      "campus_id": 1,
      "campus_name": "Universidad Nacional Autonoma de Mexico - Campus CU",
      "owner_id": 4,
      "owner_name": "Maricela Ortiz Dominguez",
      "name": "Cafeteria de Ciencias El Cuadrilatero",
      "slug": "cafeteria-ciencias-cuadrilatero",
      "description": "Desayunos completos, comidas corridas balanceadas, cafe de grano y jugos naturales frescos.",
      "location_details": "Edificio Tlahuizcalpan, Planta Baja, Facultad de Ciencias",
      "banner_image_url": "https://images.unsplash.com/photo-1554118811-1e0d58224f24",
      "logo_image_url": "https://images.unsplash.com/photo-1559925393-8be0ec4767c8",
      "opening_time": "07:00",
      "closing_time": "19:30",
      "is_open": true,
      "is_currently_operating": true,
      "prep_time_avg_minutes": 12,
      "average_rating": 5,
      "total_reviews": 1,
      "active_orders_count": 2
    }
  ]
}
```

### Obtener Detalle de Tienda por ID o Slug
- Metodo: GET
- Ruta: `/api/v1/stores/:identifier`
- Acceso: Publico

### Obtener Menu Completo de la Tienda
- Metodo: GET
- Ruta: `/api/v1/stores/:id/menu`
- Acceso: Publico

Respuesta Exitosa (200 OK):
Retorna informacion de la tienda junto con sus categorias y los productos disponibles agrupados, calculando stock y disponibilidad real.

### Crear Tienda
- Metodo: POST
- Ruta: `/api/v1/stores`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN

Body:
```json
{
  "campus_id": 1,
  "owner_id": 4,
  "name": "Kiosco Verde Ensaladas y Wraps",
  "slug": "kiosco-verde-ensaladas-cu",
  "description": "Bowls saludables, ensaladas personalizadas y fruta picada.",
  "location_details": "Junto al Edificio Amoxcalli",
  "opening_time": "08:00",
  "closing_time": "17:00",
  "prep_time_avg_minutes": 10
}
```

### Modificar Tienda
- Metodo: PUT
- Ruta: `/api/v1/stores/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER

### Cambiar Estado Operativo de la Tienda (Interruptor Abierto / Cerrado)
- Metodo: PATCH
- Ruta: `/api/v1/stores/:id/status`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

Body:
```json
{
  "is_open": 0
}
```

### Gestionar Personal de la Tienda
- Listar personal: `GET /api/v1/stores/:id/staff`
- Asignar personal: `POST /api/v1/stores/:id/staff` con `{ "user_id": 5 }`
- Remover personal: `DELETE /api/v1/stores/:id/staff/:userId`

---

## 5. Modulo de Categorias (/api/v1/categories)

### Listar Categorias por Tienda
- Metodo: GET
- Ruta: `/api/v1/categories?store_id=1`
- Acceso: Publico

### Crear Categoria
- Metodo: POST
- Ruta: `/api/v1/categories`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

Body:
```json
{
  "store_id": 1,
  "name": "Combos Estudiantiles",
  "sort_order": 4
}
```

### Actualizar Categoria
- Metodo: PUT
- Ruta: `/api/v1/categories/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

### Eliminar Categoria
- Metodo: DELETE
- Ruta: `/api/v1/categories/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER

---

## 6. Modulo de Productos (/api/v1/products)

### Listar Productos
- Metodo: GET
- Ruta: `/api/v1/products`
- Parametros Query opcionales: `store_id`, `category_id`, `is_available`, `search`, `is_vegetarian`
- Acceso: Publico

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Productos obtenidos exitosamente",
  "data": [
    {
      "id": 1,
      "store_id": 1,
      "store_name": "Cafeteria de Ciencias El Cuadrilatero",
      "category_id": 1,
      "category_name": "Desayunos Universitarios",
      "name": "Chilaquiles Verdes con Pollo Deshebrado",
      "description": "Totopos de maiz horneados banados en salsa verde casera, crema, queso fresco, cebolla y pechuga de pollo.",
      "price": 65,
      "image_url": "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db",
      "stock_quantity": 40,
      "is_available": true,
      "prep_time_minutes": 12,
      "calories": 520,
      "is_vegetarian": false,
      "created_at": "2026-10-29 18:38:05"
    }
  ]
}
```

### Obtener Producto por ID
- Metodo: GET
- Ruta: `/api/v1/products/:id`
- Acceso: Publico

### Crear Producto
- Metodo: POST
- Ruta: `/api/v1/products`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

Body:
```json
{
  "store_id": 1,
  "category_id": 1,
  "name": "Huevos al Gusto con Frijoles y Tortillas",
  "description": "Dos huevos revueltos con jamon, a la mexicana o estrellados con frijoles refritos.",
  "price": 50.0,
  "stock_quantity": 30,
  "is_available": 1,
  "prep_time_minutes": 10,
  "calories": 380,
  "is_vegetarian": 0
}
```

### Actualizar Producto
- Metodo: PUT
- Ruta: `/api/v1/products/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

### Ajustar Stock de Producto
- Metodo: PATCH
- Ruta: `/api/v1/products/:id/stock`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

Body:
```json
{
  "stock_quantity": 50
}
```

### Activar / Desactivar Disponibilidad de Producto
- Metodo: PATCH
- Ruta: `/api/v1/products/:id/availability`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

Body:
```json
{
  "is_available": 1
}
```

### Eliminar Producto
- Metodo: DELETE
- Ruta: `/api/v1/products/:id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER

---

## 7. Modulo de Pre-ordenes (/api/v1/orders)

### Crear Pre-orden (Consumidor)
- Metodo: POST
- Ruta: `/api/v1/orders`
- Acceso: CONSUMER, SUPER_ADMIN, CAMPUS_ADMIN
- Reglas: Valida que la tienda este abierta, valida pertenencia de los articulos, valida inventario disponible, descuenta inventario en transaccion atomica, genera token QR unico y estima el tiempo de preparacion segun la cola actual.

Body:
```json
{
  "store_id": 1,
  "pickup_notes": "Paso a recoger al termino de la clase de calculo",
  "items": [
    {
      "product_id": 1,
      "quantity": 1,
      "special_instructions": "Sin crema y salsa bien caliente"
    },
    {
      "product_id": 4,
      "quantity": 2,
      "special_instructions": "Uno con poca azucar"
    }
  ]
}
```

Respuesta Exitosa (201 Created):
```json
{
  "success": true,
  "message": "Pre-orden creada exitosamente",
  "data": {
    "id": 6,
    "order_number": "DM-20261029-4821",
    "user_id": 8,
    "consumer_name": "Diego Alberto Campos Luna",
    "consumer_email": "diego.campos@alumnos.unam.mx",
    "consumer_phone": "55-7182-9384",
    "student_or_staff_id": "317284910",
    "store_id": 1,
    "store_name": "Cafeteria de Ciencias El Cuadrilatero",
    "store_location": "Edificio Tlahuizcalpan, Planta Baja, Facultad de Ciencias",
    "campus_id": 1,
    "campus_name": "Universidad Nacional Autonoma de Mexico - Campus CU",
    "status": "PENDING",
    "total_amount": 115,
    "pickup_notes": "Paso a recoger al termino de la clase de calculo",
    "qr_token": "DM-MHFK91A-48B1C2",
    "estimated_ready_at": "2026-10-29T18:55:00.000Z",
    "created_at": "2026-10-29T18:38:00.000Z",
    "accepted_at": null,
    "preparing_at": null,
    "ready_at": null,
    "completed_at": null,
    "cancelled_at": null,
    "cancellation_reason": null,
    "items": [
      {
        "id": 8,
        "product_id": 1,
        "product_name": "Chilaquiles Verdes con Pollo Deshebrado",
        "unit_price": 65,
        "quantity": 1,
        "subtotal": 65,
        "special_instructions": "Sin crema y salsa bien caliente"
      },
      {
        "id": 9,
        "product_id": 4,
        "product_name": "Cafe Americano 12oz Grano Chiapas",
        "unit_price": 25,
        "quantity": 2,
        "subtotal": 50,
        "special_instructions": "Uno con poca azucar"
      }
    ],
    "logs": [
      {
        "id": 8,
        "previous_status": null,
        "new_status": "PENDING",
        "note": "Orden creada por el cliente",
        "created_at": "2026-10-29 18:38:00",
        "changed_by_name": "Diego Alberto Campos Luna",
        "changed_by_role": "CONSUMER"
      }
    ],
    "remaining_minutes": 17,
    "review": null
  }
}
```

### Listar Ordenes
- Metodo: GET
- Ruta: `/api/v1/orders`
- Parametros Query opcionales: `store_id`, `status`, `active_only`
- Acceso: Requiere Token JWT (filtra automaticamente segun el rol del usuario autenticado)

### Consultar Detalle de Orden
- Metodo: GET
- Ruta: `/api/v1/orders/:id`
- Acceso: Consumidor dueno del pedido, personal de la tienda, o administradores

### Actualizar Estado de Orden (Personal de Tienda)
- Metodo: PATCH
- Ruta: `/api/v1/orders/:id/status`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF
- Transiciones validas:
  - `PENDING` -> `ACCEPTED` o `CANCELLED`
  - `ACCEPTED` -> `PREPARING` o `CANCELLED`
  - `PREPARING` -> `READY_FOR_PICKUP` o `CANCELLED`
  - `READY_FOR_PICKUP` -> `COMPLETED` o `CANCELLED`

Body:
```json
{
  "status": "ACCEPTED",
  "note": "Comanda aceptada en cocina"
}
```

### Cancelar Orden (Consumidor o Tienda)
- Metodo: POST
- Ruta: `/api/v1/orders/:id/cancel`
- Acceso: Consumidor dueno (solo en estado PENDING), o personal de tienda
- Reglas: Restaura automaticamente el stock de todos los productos del pedido

Body:
```json
{
  "reason": "Cambio de horario de clases"
}
```

### Obtener Codigo QR de la Orden
- Metodo: GET
- Ruta: `/api/v1/orders/:id/qr`
- Acceso: Consumidor dueno, personal de la tienda o administradores

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Codigo QR obtenido exitosamente",
  "data": {
    "order_id": 6,
    "order_number": "DM-20261029-4821",
    "qr_token": "DM-MHFK91A-48B1C2",
    "status": "PENDING",
    "qr_data_url": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAASwAAAEs...",
    "qr_svg": "<svg xmlns=\"http://www.w3.org/2000/svg\"..."
  }
}
```

---

## 8. Modulo de Escaneo y Redencion QR (/api/v1/qr)

### Inspeccionar QR (Previo a Entrega)
- Metodo: POST
- Ruta: `/api/v1/qr/inspect`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF
- Descripcion: La tienda escanea el QR del cliente para ver los detalles del pedido antes de despacharlo

Body:
```json
{
  "qr_token": "DM-READY-QR-SAMPLE-01"
}
```

Respuesta Exitosa (200 OK): Retorna el detalle completo de la orden con sus articulos e instrucciones.

### Canjear y Entregar Pedido por QR
- Metodo: POST
- Ruta: `/api/v1/qr/redeem`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF
- Descripcion: Valida el QR escaneado, corrobora que pertenezca a la tienda del operador, pasa la orden a `COMPLETED` y registra la entrega y marcas de tiempo

Body:
```json
{
  "qr_token": "DM-READY-QR-SAMPLE-01"
}
```

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Pedido validado y entregado exitosamente mediante QR",
  "data": {
    "id": 2,
    "order_number": "DM-20261029-0102",
    "status": "COMPLETED",
    "completed_at": "2026-10-29 18:37:44"
  }
}
```

---

## 9. Modulo de Calificaciones y Resenas (/api/v1/reviews)

### Calificar Pedido Entregado
- Metodo: POST
- Ruta: `/api/v1/reviews`
- Acceso: CONSUMER
- Regla: La orden debe encontrarse en estado `COMPLETED`

Body:
```json
{
  "order_id": 2,
  "rating": 5,
  "comment": "La comida estaba lista exactamente a la hora y la entrega con QR fue muy rapida"
}
```

### Consultar Calificaciones de una Tienda
- Metodo: GET
- Ruta: `/api/v1/reviews/store/:store_id`
- Acceso: Publico

---

## 10. Modulo de Metricas y Analitica (/api/v1/metrics)

### Metricas de Tienda (Dashboard para Concesionaria)
- Metodo: GET
- Ruta: `/api/v1/metrics/store/:store_id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN, STORE_OWNER, STORE_STAFF

Respuesta Exitosa (200 OK):
```json
{
  "success": true,
  "message": "Metricas de la tienda obtenidas exitosamente",
  "data": {
    "store_id": 1,
    "store_name": "Cafeteria de Ciencias El Cuadrilatero",
    "today": {
      "orders_count": 2,
      "revenue": 168.0
    },
    "status_breakdown": {
      "PENDING": 0,
      "ACCEPTED": 0,
      "PREPARING": 1,
      "READY_FOR_PICKUP": 1,
      "COMPLETED": 1,
      "CANCELLED": 0
    },
    "top_selling_products": [
      {
        "id": 1,
        "name": "Chilaquiles Verdes con Pollo Deshebrado",
        "units_sold": 1,
        "total_sales": 65
      }
    ],
    "low_stock_alerts": [],
    "ratings": {
      "average_rating": 5,
      "total_reviews": 1
    }
  }
}
```

### Metricas Globales del Sistema / Campus
- Metodo: GET
- Ruta: `/api/v1/metrics/system`
- Parametro Query opcional: `campus_id`
- Acceso: SUPER_ADMIN, CAMPUS_ADMIN
