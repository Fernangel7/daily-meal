const db = require('./connection');
const migrate = require('./migrate');
const { hashPassword } = require('../utils/password');
const { generateOrderQrToken } = require('../utils/qr');

function runSeed() {
  migrate();

  const clearTx = db.transaction(() => {
    db.exec('DELETE FROM reviews');
    db.exec('DELETE FROM order_status_logs');
    db.exec('DELETE FROM order_items');
    db.exec('DELETE FROM orders');
    db.exec('DELETE FROM products');
    db.exec('DELETE FROM categories');
    db.exec('DELETE FROM store_staff');
    db.exec('DELETE FROM stores');
    db.exec('DELETE FROM users');
    db.exec('DELETE FROM campuses');
    db.exec("DELETE FROM sqlite_sequence WHERE name IN ('campuses','users','stores','store_staff','categories','products','orders','order_items','order_status_logs','reviews')");
  });
  clearTx();

  const defaultPasswordHash = hashPassword('DailyMeal2026!');

  const seedTx = db.transaction(() => {
    const insertCampus = db.prepare(`
      INSERT INTO campuses (name, code, address, city)
      VALUES (?, ?, ?, ?)
    `);

    const c1 = insertCampus.run('Universidad Nacional Autonoma de Mexico - Campus CU', 'UNAM-CU', 'Av. Universidad 3000, Coyoacan', 'Ciudad de Mexico');
    const c2 = insertCampus.run('Instituto Politecnico Nacional - Campus Zacatenco', 'IPN-ZAC', 'Av. Instituto Politecnico Nacional, GAM', 'Ciudad de Mexico');

    const campusCuId = c1.lastInsertRowid;
    const campusZacId = c2.lastInsertRowid;

    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, campus_id, phone, student_or_staff_id, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);

    const uSuper = insertUser.run('Ing. Roberto Saldana Vega', 'superadmin@dailymeal.edu.mx', defaultPasswordHash, 'SUPER_ADMIN', null, '55-5000-0001', 'DIR-0001');
    const uAdminCu = insertUser.run('Mtra. Gabriela Fuentes Rivas', 'admin.cu@dailymeal.edu.mx', defaultPasswordHash, 'CAMPUS_ADMIN', campusCuId, '55-5000-0002', 'ADM-2018-0941');
    const uAdminZac = insertUser.run('Dr. Alejandro Morales Ramos', 'admin.zac@dailymeal.edu.mx', defaultPasswordHash, 'CAMPUS_ADMIN', campusZacId, '55-5000-0003', 'ADM-2019-1120');

    const uOwnerCiencias = insertUser.run('Maricela Ortiz Dominguez', 'cafeteria.ciencias@dailymeal.edu.mx', defaultPasswordHash, 'STORE_OWNER', campusCuId, '55-5622-4800', 'CON-001');
    const uStaffCiencias = insertUser.run('Juan Pablo Rios Gomez', 'staff.ciencias@dailymeal.edu.mx', defaultPasswordHash, 'STORE_STAFF', campusCuId, '55-1234-5678', 'EMP-104');
    const uOwnerIngenieria = insertUser.run('Hector Mendoza Trejo', 'taqueria.ingenieria@dailymeal.edu.mx', defaultPasswordHash, 'STORE_OWNER', campusCuId, '55-5622-5000', 'CON-002');
    const uOwnerBaguettes = insertUser.run('Patricia Navarro Beltran', 'baguettes.zac@dailymeal.edu.mx', defaultPasswordHash, 'STORE_OWNER', campusZacId, '55-5729-6000', 'CON-003');

    const uStudent1 = insertUser.run('Diego Alberto Campos Luna', 'diego.campos@alumnos.unam.mx', defaultPasswordHash, 'CONSUMER', campusCuId, '55-7182-9384', '317284910');
    const uStudent2 = insertUser.run('Valeria Solis Mendez', 'valeria.solis@alumnos.unam.mx', defaultPasswordHash, 'CONSUMER', campusCuId, '55-8293-1029', '318092418');
    const uTeacher1 = insertUser.run('Dr. Fernando Ibarra Cruz', 'fernando.ibarra@profesores.unam.mx', defaultPasswordHash, 'CONSUMER', campusCuId, '55-9382-7162', 'DOC-2012-441');
    const uStudent3 = insertUser.run('Carlos Eduardo Tapia Flores', 'carlos.tapia@alumnos.ipn.mx', defaultPasswordHash, 'CONSUMER', campusZacId, '55-6677-8899', '2021640192');

    const insertStore = db.prepare(`
      INSERT INTO stores (
        campus_id, owner_id, name, slug, description, location_details,
        banner_image_url, logo_image_url, opening_time, closing_time, is_open, prep_time_avg_minutes
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    const sCiencias = insertStore.run(
      campusCuId,
      uOwnerCiencias.lastInsertRowid,
      'Cafeteria de Ciencias El Cuadrilatero',
      'cafeteria-ciencias-cuadrilatero',
      'Desayunos completos, comidas corridas balanceadas, cafe de grano y jugos naturales frescos.',
      'Edificio Tlahuizcalpan, Planta Baja, Facultad de Ciencias',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24',
      'https://images.unsplash.com/photo-1559925393-8be0ec4767c8',
      '07:00',
      '19:30',
      12
    );

    const sIngenieria = insertStore.run(
      campusCuId,
      uOwnerIngenieria.lastInsertRowid,
      'Taqueria e Ingenieria Gourmet',
      'taqueria-ingenieria-gourmet',
      'Especialistas en chilaquiles con carne asada, tacos al pastor y aguas frescas tradicionales.',
      'Conjunto Sur, Kiosco 3, Facultad de Ingenieria',
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38',
      '08:00',
      '18:00',
      15
    );

    const sBaguettes = insertStore.run(
      campusZacId,
      uOwnerBaguettes.lastInsertRowid,
      'Baguettes y Espresso Central Zacatenco',
      'baguettes-espresso-central-zacatenco',
      'Baguettes artesanales calientes, paninis gourmet, espresso y reposteria para estudio.',
      'Pasillo Central de Biblioteca, Unidad Adolfo Lopez Mateos',
      'https://images.unsplash.com/photo-1509722747041-616f39b57569',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
      '07:30',
      '20:00',
      8
    );

    const storeCienciasId = sCiencias.lastInsertRowid;
    const storeIngenieriaId = sIngenieria.lastInsertRowid;
    const storeBaguettesId = sBaguettes.lastInsertRowid;

    db.prepare('INSERT INTO store_staff (store_id, user_id) VALUES (?, ?)').run(
      storeCienciasId,
      uStaffCiencias.lastInsertRowid
    );

    const insertCat = db.prepare('INSERT INTO categories (store_id, name, sort_order) VALUES (?, ?, ?)');
    const cDesayunos = insertCat.run(storeCienciasId, 'Desayunos Universitarios', 1);
    const cComidas = insertCat.run(storeCienciasId, 'Comidas y Ensaladas', 2);
    const cBebidas = insertCat.run(storeCienciasId, 'Bebidas y Cafeteria', 3);

    const cTacos = insertCat.run(storeIngenieriaId, 'Tacos y Especialidades', 1);
    const cChilaquiles = insertCat.run(storeIngenieriaId, 'Chilaquiles y Tortas', 2);
    const cAguas = insertCat.run(storeIngenieriaId, 'Aguas Frescas de Fruta', 3);

    const cBaguettesCat = insertCat.run(storeBaguettesId, 'Baguettes y Paninis', 1);
    const cCafeEspresso = insertCat.run(storeBaguettesId, 'Cafe de Especialidad', 2);
    const cReposteria = insertCat.run(storeBaguettesId, 'Reposteria y Snacks', 3);

    const insertProd = db.prepare(`
      INSERT INTO products (
        store_id, category_id, name, description, price, image_url,
        stock_quantity, is_available, prep_time_minutes, calories, is_vegetarian
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)
    `);

    const pChilaquilesVerdes = insertProd.run(
      storeCienciasId,
      cDesayunos.lastInsertRowid,
      'Chilaquiles Verdes con Pollo Deshebrado',
      'Totopos de maiz horneados banados en salsa verde casera, crema, queso fresco, cebolla y pechuga de pollo.',
      65.0,
      'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db',
      40,
      12,
      520,
      0
    );

    const pMolletes = insertProd.run(
      storeCienciasId,
      cDesayunos.lastInsertRowid,
      'Molletes Tradicionales con Queso Gratinado',
      'Dos piezas de pan bolillo crujiente untados con frijoles refritos y queso manchego derretido con pico de gallo.',
      48.0,
      'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f',
      25,
      10,
      410,
      1
    );

    const pEnsaladaCesar = insertProd.run(
      storeCienciasId,
      cComidas.lastInsertRowid,
      'Ensalada Cesar con Pechuga a la Plancha',
      'Lechuga romana fresca, pechuga de pollo asada en tiras, crutones horneados, queso parmesano y aderezo cesar.',
      62.0,
      'https://images.unsplash.com/photo-1546793665-c74683f339c1',
      18,
      8,
      350,
      0
    );

    const pCafeAmericano = insertProd.run(
      storeCienciasId,
      cBebidas.lastInsertRowid,
      'Cafe Americano 12oz Grano Chiapas',
      'Cafe recien tostado y molido proveniente de cooperativas de Chiapas, servido caliente.',
      25.0,
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd',
      80,
      4,
      5,
      1
    );

    const pJugoNaranja = insertProd.run(
      storeCienciasId,
      cBebidas.lastInsertRowid,
      'Jugo Natural de Naranja 500ml',
      'Jugo de naranja recien exprimido sin agua ni azucar anadida.',
      30.0,
      'https://images.unsplash.com/photo-1613478223719-2ab802602423',
      30,
      5,
      140,
      1
    );

    insertProd.run(
      storeIngenieriaId,
      cTacos.lastInsertRowid,
      'Orden de 3 Tacos de Bistec con Quesillo',
      'Tres tacos con tortilla doble taquera, bistec de res sazonado a la plancha, nopales asados y queso oaxaca.',
      68.0,
      'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b',
      45,
      14,
      580,
      0
    );

    insertProd.run(
      storeIngenieriaId,
      cChilaquiles.lastInsertRowid,
      'Torta de Milanesa con Queso Manchego',
      'Bolillo con frijoles, milanesa de pollo dorada, aguacate fresco, jitomate y queso manchego.',
      55.0,
      'https://images.unsplash.com/photo-1509722747041-616f39b57569',
      30,
      12,
      620,
      0
    );

    insertProd.run(
      storeIngenieriaId,
      cAguas.lastInsertRowid,
      'Agua Fresca de Horchata de Arroz 1L',
      'Receta tradicional con arroz, canela molida, leche condensada y vainilla.',
      28.0,
      'https://images.unsplash.com/photo-1546173159-315724a31696',
      50,
      2,
      180,
      1
    );

    insertProd.run(
      storeBaguettesId,
      cBaguettesCat.lastInsertRowid,
      'Baguette Clasica de Pechuga de Pavo',
      'Pan baguette rustico, pechuga de pavo ahumada, queso gouda, lechuga, jitomate deshidratado y mayonesa dijon.',
      58.0,
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af',
      35,
      7,
      430,
      0
    );

    insertProd.run(
      storeBaguettesId,
      cBaguettesCat.lastInsertRowid,
      'Panini Vegetariano Queso Panela Asado',
      'Pan ciabatta prensado al grill con queso panela fresco, rodajas de calabaza y pimiento asado.',
      54.0,
      'https://images.unsplash.com/photo-1528736235302-52922df5c122',
      15,
      8,
      360,
      1
    );

    insertProd.run(
      storeBaguettesId,
      cCafeEspresso.lastInsertRowid,
      'Cappuccino Italiano Cremoso 12oz',
      'Doble carga de cafe espresso con leche entera vaporizada y abundante espuma aterciopelada.',
      38.0,
      'https://images.unsplash.com/photo-1534778101976-62847782c213',
      60,
      5,
      120,
      1
    );

    insertProd.run(
      storeBaguettesId,
      cReposteria.lastInsertRowid,
      'Muffin Casero de Arandanos y Avena',
      'Panecillo horneado con harina integral de avena, arandanos silvestres y azucar mascabado.',
      24.0,
      'https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e',
      20,
      2,
      260,
      1
    );

    const order1Token = generateOrderQrToken();
    const order1 = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, store_id, status, total_amount, pickup_notes,
        qr_token, estimated_ready_at, created_at, accepted_at, preparing_at, ready_at, completed_at
      )
      VALUES (
        'DM-20261029-0101', ?, ?, 'COMPLETED', 90.0, 'Sin cebolla por favor',
        ?, datetime('now', '-45 minutes'), datetime('now', '-60 minutes'),
        datetime('now', '-55 minutes'), datetime('now', '-50 minutes'),
        datetime('now', '-35 minutes'), datetime('now', '-30 minutes')
      )
    `).run(uStudent1.lastInsertRowid, storeCienciasId, order1Token);

    const o1Id = order1.lastInsertRowid;
    db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal, special_instructions)
      VALUES (?, ?, 'Chilaquiles Verdes con Pollo Deshebrado', 65.0, 1, 65.0, 'Sin cebolla')
    `).run(o1Id, pChilaquilesVerdes.lastInsertRowid);

    db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal, special_instructions)
      VALUES (?, ?, 'Cafe Americano 12oz Grano Chiapas', 25.0, 1, 25.0, NULL)
    `).run(o1Id, pCafeAmericano.lastInsertRowid);

    db.prepare(`
      INSERT INTO reviews (order_id, store_id, user_id, rating, comment, created_at)
      VALUES (?, ?, ?, 5, 'Excelente servicio, los chilaquiles estaban muy calientes y listos a tiempo exacto.', datetime('now', '-25 minutes'))
    `).run(o1Id, storeCienciasId, uStudent1.lastInsertRowid);

    const order2Token = 'DM-READY-QR-SAMPLE-01';
    const order2 = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, store_id, status, total_amount, pickup_notes,
        qr_token, estimated_ready_at, created_at, accepted_at, preparing_at, ready_at
      )
      VALUES (
        'DM-20261029-0102', ?, ?, 'READY_FOR_PICKUP', 78.0, 'Recojo en 5 minutos al salir de clase',
        ?, datetime('now', '-5 minutes'), datetime('now', '-20 minutes'),
        datetime('now', '-18 minutes'), datetime('now', '-15 minutes'),
        datetime('now', '-3 minutes')
      )
    `).run(uStudent2.lastInsertRowid, storeCienciasId, order2Token);

    const o2Id = order2.lastInsertRowid;
    db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal, special_instructions)
      VALUES (?, ?, 'Molletes Tradicionales con Queso Gratinado', 48.0, 1, 48.0, 'Pico de gallo aparte')
    `).run(o2Id, pMolletes.lastInsertRowid);

    db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal, special_instructions)
      VALUES (?, ?, 'Jugo Natural de Naranja 500ml', 30.0, 1, 30.0, NULL)
    `).run(o2Id, pJugoNaranja.lastInsertRowid);

    db.prepare(`
      INSERT INTO order_status_logs (order_id, previous_status, new_status, changed_by_user_id, note, created_at)
      VALUES 
        (?, NULL, 'PENDING', ?, 'Orden creada', datetime('now', '-20 minutes')),
        (?, 'PENDING', 'ACCEPTED', ?, 'Tienda acepto la comanda', datetime('now', '-18 minutes')),
        (?, 'ACCEPTED', 'PREPARING', ?, 'Entrando a cocina', datetime('now', '-15 minutes')),
        (?, 'PREPARING', 'READY_FOR_PICKUP', ?, 'Listo en barra de entrega', datetime('now', '-3 minutes'))
    `).run(
      o2Id, uStudent2.lastInsertRowid,
      o2Id, uOwnerCiencias.lastInsertRowid,
      o2Id, uStaffCiencias.lastInsertRowid,
      o2Id, uStaffCiencias.lastInsertRowid
    );

    const order3Token = generateOrderQrToken();
    const order3 = db.prepare(`
      INSERT INTO orders (
        order_number, user_id, store_id, status, total_amount, pickup_notes,
        qr_token, estimated_ready_at, created_at, accepted_at, preparing_at
      )
      VALUES (
        'DM-20261029-0103', ?, ?, 'PREPARING', 62.0, 'Salsa cesar en porcion individual',
        ?, datetime('now', '+10 minutes'), datetime('now', '-8 minutes'),
        datetime('now', '-6 minutes'), datetime('now', '-4 minutes')
      )
    `).run(uTeacher1.lastInsertRowid, storeCienciasId, order3Token);

    const o3Id = order3.lastInsertRowid;
    db.prepare(`
      INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal, special_instructions)
      VALUES (?, ?, 'Ensalada Cesar con Pechuga a la Plancha', 62.0, 1, 62.0, 'Aderezo aparte')
    `).run(o3Id, pEnsaladaCesar.lastInsertRowid);

    db.prepare(`
      INSERT INTO order_status_logs (order_id, previous_status, new_status, changed_by_user_id, note, created_at)
      VALUES 
        (?, NULL, 'PENDING', ?, 'Orden creada', datetime('now', '-8 minutes')),
        (?, 'PENDING', 'ACCEPTED', ?, 'Aceptado por caja', datetime('now', '-6 minutes')),
        (?, 'ACCEPTED', 'PREPARING', ?, 'Preparando ensalada', datetime('now', '-4 minutes'))
    `).run(
      o3Id, uTeacher1.lastInsertRowid,
      o3Id, uOwnerCiencias.lastInsertRowid,
      o3Id, uStaffCiencias.lastInsertRowid
    );
  });

  seedTx();
}

if (require.main === module) {
  runSeed();
  console.log('Base de datos poblada exitosamente con datos realistas universitarios.');
  process.exit(0);
}

module.exports = runSeed;
