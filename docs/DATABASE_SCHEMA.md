# Modelo Relacional - Daily Meal Database

## Diagrama Entidad-Relacion

```mermaid
erDiagram
    CAMPUSES ||--o{ USERS : "pertenece_a"
    CAMPUSES ||--o{ STORES : "alberga"
    USERS ||--o{ STORES : "administra_como_dueno"
    STORES ||--o{ STORE_STAFF : "emplea"
    USERS ||--o{ STORE_STAFF : "asignado_en"
    STORES ||--o{ CATEGORIES : "clasifica_con"
    STORES ||--o{ PRODUCTS : "ofrece"
    CATEGORIES ||--o{ PRODUCTS : "agrupa"
    USERS ||--o{ ORDERS : "solicita"
    STORES ||--o{ ORDERS : "procesa"
    ORDERS ||--|{ ORDER_ITEMS : "contiene"
    PRODUCTS ||--o{ ORDER_ITEMS : "incluido_en"
    ORDERS ||--|{ ORDER_STATUS_LOGS : "registra_historial"
    USERS ||--o{ ORDER_STATUS_LOGS : "modificado_por"
    ORDERS ||--o| REVIEWS : "evaluado_con"
    STORES ||--o{ REVIEWS : "recibe"
    USERS ||--o{ REVIEWS : "escribe"

    CAMPUSES {
        INTEGER id PK
        TEXT name
        TEXT code UK
        TEXT address
        TEXT city
        TEXT created_at
    }

    USERS {
        INTEGER id PK
        TEXT name
        TEXT email UK
        TEXT password_hash
        TEXT role
        INTEGER campus_id FK
        TEXT phone
        TEXT student_or_staff_id
        INTEGER is_active
        TEXT created_at
        TEXT updated_at
    }

    STORES {
        INTEGER id PK
        INTEGER campus_id FK
        INTEGER owner_id FK
        TEXT name
        TEXT slug UK
        TEXT description
        TEXT location_details
        TEXT banner_image_url
        TEXT logo_image_url
        TEXT opening_time
        TEXT closing_time
        INTEGER is_open
        INTEGER prep_time_avg_minutes
        TEXT created_at
        TEXT updated_at
    }

    STORE_STAFF {
        INTEGER id PK
        INTEGER store_id FK
        INTEGER user_id FK
        TEXT created_at
    }

    CATEGORIES {
        INTEGER id PK
        INTEGER store_id FK
        TEXT name
        INTEGER sort_order
        TEXT created_at
    }

    PRODUCTS {
        INTEGER id PK
        INTEGER store_id FK
        INTEGER category_id FK
        TEXT name
        TEXT description
        REAL price
        TEXT image_url
        INTEGER stock_quantity
        INTEGER is_available
        INTEGER prep_time_minutes
        INTEGER calories
        INTEGER is_vegetarian
        TEXT created_at
        TEXT updated_at
    }

    ORDERS {
        INTEGER id PK
        TEXT order_number UK
        INTEGER user_id FK
        INTEGER store_id FK
        TEXT status
        REAL total_amount
        TEXT pickup_notes
        TEXT qr_token UK
        TEXT estimated_ready_at
        TEXT created_at
        TEXT accepted_at
        TEXT preparing_at
        TEXT ready_at
        TEXT completed_at
        TEXT cancelled_at
        TEXT cancellation_reason
    }

    ORDER_ITEMS {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER product_id FK
        TEXT product_name
        REAL unit_price
        INTEGER quantity
        REAL subtotal
        TEXT special_instructions
    }

    ORDER_STATUS_LOGS {
        INTEGER id PK
        INTEGER order_id FK
        TEXT previous_status
        TEXT new_status
        INTEGER changed_by_user_id FK
        TEXT note
        TEXT created_at
    }

    REVIEWS {
        INTEGER id PK
        INTEGER order_id FK
        INTEGER store_id FK
        INTEGER user_id FK
        INTEGER rating
        TEXT comment
        TEXT created_at
    }
```

---

## Descripcion de Tablas y Relaciones

### 1. campuses
- Clave primaria: `id`
- Clave unica: `code`
- Relaciones:
  - 1 a N con `users` (un campus tiene multiples usuarios asignados)
  - 1 a N con `stores` (un campus alberga multiples tiendas o cafeterias)

### 2. users
- Clave primaria: `id`
- Clave unica: `email`
- Clave foranea: `campus_id` -> `campuses(id)` ON DELETE SET NULL
- Restriccion CHECK en `role`: `SUPER_ADMIN`, `CAMPUS_ADMIN`, `STORE_OWNER`, `STORE_STAFF`, `CONSUMER`
- Relaciones:
  - 1 a N con `stores` como propietario (`stores.owner_id`)
  - 1 a N con `store_staff` como dependiente o cajero
  - 1 a N con `orders` como cliente comprador (`orders.user_id`)
  - 1 a N con `order_status_logs` como responsable del cambio de estado
  - 1 a N con `reviews` como autor de la calificacion

### 3. stores
- Clave primaria: `id`
- Clave unica: `slug`
- Claves foraneas:
  - `campus_id` -> `campuses(id)` ON DELETE RESTRICT
  - `owner_id` -> `users(id)` ON DELETE RESTRICT
- Relaciones:
  - 1 a N con `store_staff`
  - 1 a N con `categories` (clasificaciones del menu)
  - 1 a N con `products` (catalogo general de la tienda)
  - 1 a N con `orders` (pedidos dirigidos a esta tienda)
  - 1 a N con `reviews` (resenas recibidas)

### 4. store_staff
- Clave primaria: `id`
- Clave unica compuesta: `(store_id, user_id)`
- Claves foraneas:
  - `store_id` -> `stores(id)` ON DELETE CASCADE
  - `user_id` -> `users(id)` ON DELETE CASCADE

### 5. categories
- Clave primaria: `id`
- Clave foranea: `store_id` -> `stores(id)` ON DELETE CASCADE
- Relaciones:
  - 1 a N con `products` (productos agrupados por seccion de menu)

### 6. products
- Clave primaria: `id`
- Claves foraneas:
  - `store_id` -> `stores(id)` ON DELETE CASCADE
  - `category_id` -> `categories(id)` ON DELETE CASCADE
- Relaciones:
  - 1 a N con `order_items` (registro historico del producto ordenado)

### 7. orders
- Clave primaria: `id`
- Claves unicas: `order_number`, `qr_token`
- Claves foraneas:
  - `user_id` -> `users(id)` ON DELETE RESTRICT
  - `store_id` -> `stores(id)` ON DELETE RESTRICT
- Restriccion CHECK en `status`: `PENDING`, `ACCEPTED`, `PREPARING`, `READY_FOR_PICKUP`, `COMPLETED`, `CANCELLED`
- Relaciones:
  - 1 a N con `order_items`
  - 1 a N con `order_status_logs`
  - 1 a 1 con `reviews`

### 8. order_items
- Clave primaria: `id`
- Claves foraneas:
  - `order_id` -> `orders(id)` ON DELETE CASCADE
  - `product_id` -> `products(id)` ON DELETE RESTRICT
- Mantiene snapshot de `product_name` y `unit_price` para preservar integridad historica ante cambios posteriores de precio.

### 9. order_status_logs
- Clave primaria: `id`
- Claves foraneas:
  - `order_id` -> `orders(id)` ON DELETE CASCADE
  - `changed_by_user_id` -> `users(id)` ON DELETE SET NULL

### 10. reviews
- Clave primaria: `id`
- Clave unica: `order_id` (garantiza una sola calificacion por orden entregada)
- Claves foraneas:
  - `order_id` -> `orders(id)` ON DELETE CASCADE
  - `store_id` -> `stores(id)` ON DELETE CASCADE
  - `user_id` -> `users(id)` ON DELETE CASCADE
- Restriccion CHECK en `rating`: valor entero entre 1 y 5
