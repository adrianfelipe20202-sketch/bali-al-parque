-- Precarga del menú usando los datos que estaban en src/lib/menu-data.ts
-- Ejecutar en Supabase SQL Editor DESPUÉS de migration_v5_menu.sql (y opcionalmente v6 si agregas image_url)
--
-- Importante:
-- - Limpia solo menu_items (no toca otras tablas)
-- - Puedes volver a correr este seed sin duplicar (borra y vuelve a insertar)

begin;

delete from public.menu_items;

-- Entradas (🥢)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Entradas','🥢',10,'Ceviche de Chicharron','Chicharron ahumado bañado en leche de tigre, cebolla morada, pimenton, concasse de tomate, flor de aguacate, cilantro, madurito y salsa de aji rocoto.',39000,null,1,false),
('Entradas','🥢',10,'Coctel Batur','Camarones bañados en salsa golf especial con maracuya, ron, especias indonesias, cebolla roja y cilantro, con chips de platano.',34000,null,2,false),
('Entradas','🥢',10,'Tiradito de Salmon','Fetas de salmon ahumado con finas laminas de aguacate, mango, salsa de aji amarillo y salsa fusion de soya, aceite de sesamo y limon.',48000,null,1,false),
('Entradas','🥢',10,'Gurita a la Parrilla','Pulpo marinado al vacio con aceite de oliva y especias, pasado por parrilla, con cascos de papa sobre espejo de romesco al estilo Bali.',54000,null,1,false),
('Entradas','🥢',10,'Pisang Babi','Esferas de platano maduro rellenas de queso costeño y jalea de mora, coronadas con hilachas de bondiola ahumada y toppings.',27000,'3 und.',null,false),
('Entradas','🥢',10,'Porky Mini Sandwich','Sandwich rellenos de bondiola ahumada, ensalada Ubud y pan tipo brioche.',30000,'4 und.',null,false),
('Entradas','🥢',10,'Satay de Pollo','Plato originario de Java, brochetas con equilibrio de especias acompañadas de salsa de tamarindo y mani.',28000,'3 und.',null,false),
('Entradas','🥢',10,'Satay de Cerdo','Brochetas de cerdo con especias indonesias, salsa de tamarindo y mani.',30000,'3 und.',null,false),
('Entradas','🥢',10,'Satay de Camarones','Brochetas de camarones con especias indonesias, salsa de tamarindo y mani.',45000,'4 und.',null,false);

-- Ceviches (🐟)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Ceviches','🐟',20,'Ceviche Fusion Bali','Pescado blanco y camaron marinados en mix de citricos con limonaria, leche de tigre, cebolla morada, aji dulce, cilantro, maiz chulpi y chips de platano.',48000,null,null,false),
('Ceviches','🐟',20,'Ceviche de Mango y Champiñon','Champiñones salteados, mango tommy, salsa roja de la casa, cebolla morada, maiz tierno, cilantro, sal de alga nori y chips de platano.',30000,null,null,false),
('Ceviches','🐟',20,'Ceviche de Salmon','Dados de salmon macerados en licor de naranja y citricos, cebolla morada, aguacate, mazorca baby, piña, mango y chips de platano.',52000,'200 gr',null,false);

-- Ensaladas (🥗)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Ensaladas','🥗',30,'Ensalada Komodo','Pechuga a la parrilla con especias indonesias sobre mezclum de lechugas y vegetales al wok, dados de piña, marañones, aderezada con salsa Bali de maracuya.',42000,null,null,false),
('Ensaladas','🥗',30,'Ensalada Bali','Fetas de salmon curado con especias asiaticas, palmitos crocantes, mango, mazorca baby, tomates cherry, frutos secos y mix de hortalizas.',55000,null,null,false);

-- Pastas (Mie Goreng) (🍝)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Pastas (Mie Goreng)','🍝',40,'Mie Goreng de Vegetales','Vegetales al wok con pasta, especias indonesias, leche de coco y marañones.',36000,null,null,false),
('Pastas (Mie Goreng)','🍝',40,'Mie Goreng Shrimp','Camarones al wok con zucchini, ajo, jengibre y limonaria, flambeados con ron, bisque de langosta, crema de coco, pesto y tomates cherry.',56000,null,null,false),
('Pastas (Mie Goreng)','🍝',40,'Iga Koki','Costilla de cerdo ahumada glaseada con salsa BBQ de maracuya y chipotle, acompañada de mie goreng de vegetales.',50000,null,null,false);

-- Recomendado del Chef (👨‍🍳)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Recomendado del Chef','👨‍🍳',50,'Costillitas de Cerdo','Costillas ahumadas con especias indonesias, glaseadas con BBQ de maracuya y chipotle, con papitas criollas y vegetales al wok.',60000,null,null,false),
('Recomendado del Chef','👨‍🍳',50,'Lomo Saltado al Estilo Bali','Lomito fino de res salteado con cebolla roja y tomates cherry en salsa al estilo Bali, con cascos de papa zarandeada. Nivel de picante al gusto.',62000,null,null,false),
('Recomendado del Chef','👨‍🍳',50,'Kulit Wijjen','300 gr de medallones de cerdo macerados con shoyu y citricos, asados con costra de sesamo, sobre cama de vegetales y salsa Bumbu, con papas criollas.',49000,null,null,false);

-- De Mar (🦐)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('De Mar','🦐',60,'Salmon Bali','Filete de salmon de 250 gr al sarten sobre cama de vegetales al wok con salsa de aji amarillo y pesto, con esferas de maduro relleno. Escoge: vegetales o pasta en pesto cremoso.',68000,null,null,false),
('De Mar','🦐',60,'Pulpo a la Parrilla','Pulpo parrillado con especias indonesias, sobre papa amarilla en salsa de aji amarillo con ensalada parrillera.',120000,null,null,false);

-- Platos Fuertes (🍛)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Platos Fuertes','🍛',70,'Kulit Baby','Chicharron carnudo rociado con salsa de la casa, sobre vegetales al wok y papita criolla.',49000,null,null,false),
('Platos Fuertes','🍛',70,'Sumatra del Mar','Arroz frito con pulpo, mejillon, calamar, camaron, palmitos de mar y langostino, con aceite de achiote y chile ancho, vegetales y especias indonesias.',72000,null,null,false),
('Platos Fuertes','🍛',70,'Arroz Bali','Nasi goreng con bondiola ahumada, dados de pechuga, lomo, chorizo, zanahoria, pimenton, cebolla roja y maiz, coronado con chicharrones.',50000,null,null,false),
('Platos Fuertes','🍛',70,'Mother Bali','Nasi goreng vegetariano con especias, mezclum de vegetales frescos, semillas de sesamo, tortilla de huevo y germinados.',32000,'Vegetariano',null,false),
('Platos Fuertes','🍛',70,'Alitas Bumbu','Alitas ahumadas y parrilladas con salsa Bumbu, acompañadas de cascos de papa zarandeada.',39900,null,3,false);

-- Parrilla Nacional (🥩)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Parrilla Nacional','🥩',80,'Churrasco','350 gr de churrasco con chimichurri casero. Escoge carbohidrato y ensalada.',70000,'350 gr',null,false),
('Parrilla Nacional','🥩',80,'Baby Beef','350 gr de tierno baby beef con chimichurri casero. Escoge carbohidrato y ensalada.',75000,'350 gr',null,false),
('Parrilla Nacional','🥩',80,'Punta de Anca','400 gr de jugosa punta de anca con chimichurri casero. Escoge carbohidrato y ensalada.',82000,'400 gr',null,false),
('Parrilla Nacional','🥩',80,'Pechuga a la Parrilla','400 gr de pechuga a la parrilla con chimichurri y pico de gallo. Escoge carbohidrato y ensalada.',46000,'400 gr',null,false);

-- Parrilla Importada (🔥)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Parrilla Importada','🔥',90,'Picanha','400 gr. Corte posterior de la res con buen marmoleo y grasa perfecta para un sabor inigualable. Escoge carbohidrato y ensalada.',120000,'400 gr',null,false),
('Parrilla Importada','🔥',90,'New York','300 gr. Corte del lomo bajo con grasa subcutanea, sabor intenso y poca resistencia a la mordida. Escoge carbohidrato y ensalada.',102000,'300 gr',null,false),
('Parrilla Importada','🔥',90,'Ribeye','400 gr. Jugoso corte del lomo superior, caracterizado por su intenso sabor y ternez. Escoge carbohidrato y ensalada.',130000,'400 gr',null,false);

-- Hamburguesas (🍔)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Hamburguesas','🍔',100,'Burger Sencilla','160 gr de carne ahumada, queso doble crema, tomate confitado, cebolla roja, hortalizas frescas y salsa tartara.',28000,null,null,false),
('Hamburguesas','🍔',100,'Ayam Burger','160 gr de carne + 150 gr de pechuga a la parrilla, queso doble crema, tomate confitado, cebolla roja y salsa tartara.',36000,null,null,false),
('Hamburguesas','🍔',100,'Burger Ubud','160 gr de carne, chicharron ahumado, queso amarillo, cebolla caramelizada, aguacate y salsa tartara.',44000,null,null,false),
('Hamburguesas','🍔',100,'Burger Hot Bali','160 gr de carne, costilla glaseada en BBQ de maracuya y chipotle, aros de cebolla y queso amarillo.',45000,null,null,false),
('Hamburguesas','🍔',100,'Burger Komodo','160 gr de carne, filetes de pechuga parrillada en salsa de queso doble crema, chorizo en melao de maracuya.',42000,null,null,false),
('Hamburguesas','🍔',100,'Burger El Buda','Doble carne 320 gr, bondiola ahumada, chorizo, queso doble crema, queso amarillo, aros de cebolla y vegetales.',50000,null,null,false),
('Hamburguesas','🍔',100,'Burger Sayuran','160 gr de carne ahumada, bondiola desmechada, vegetales al wok en salsa bumbu, queso amarillo y jalapeños apanados.',46000,'Nuevo',null,false),
('Hamburguesas','🍔',100,'Veggie Bali','Champiñon portobello a la parrilla con pesto, pepinillos, queso doble crema, aros de cebolla, aguacate y salsa de la casa.',37000,'Vegetariano',null,false);

-- Desgranado (🌽)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Desgranado','🌽',110,'Desgranado Bali al Parque','Granos de mazorca salteados al wok con pollo, lomo de res, tocineta, mermelada de cebolla, queso doble crema y costello.',40000,null,null,false);

-- Menu Infantil (🧒)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Menu Infantil','🧒',120,'Nuggets de Pollo','Nuggets con salsa Ubud, papitas a la francesa, jugo de caja y sorpresa.',27000,null,null,false),
('Menu Infantil','🧒',120,'Dada Ayam','Pechuga de pollo de 150 gr con papitas a la francesa, jugo de caja y sorpresa.',27000,null,null,false);

-- Postres (🍰)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Postres','🍰',130,'Torta de Wortel','Torta de zanahoria con especias aromaticas, pasitas y arandanos, crema de queso y Chantilly.',20000,null,null,false),
('Postres','🍰',130,'Torta de Cokelat','Ponque de cocoa 100% con sirope de licor, crema de Bariloche, chocolate oscuro 47%, arequipe crocante y ganache de chocolate blanco.',20000,null,null,false),
('Postres','🍰',130,'Leche Asada con Kopi','Postre cremoso que fusiona leche asada con cafe, huevos, leche condensada y licor sobre base de caramelo.',20000,null,null,false),
('Postres','🍰',130,'Buah Merah','Queso crema con vainilla y estallido de frescura de mora y fresa.',20000,null,null,false),
('Postres','🍰',130,'Kue Poppy','Torta suave de amapola con vainilla y almendras, uvas pasas y arandanos, cubierta con crema de queso y Chantilly.',20000,null,null,false);

-- Bebidas (☕) (consultar)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Bebidas','☕',140,'Cafes','Variedad de cafes preparados.',0,null,null,false),
('Bebidas','☕',140,'Infusiones','Seleccion de infusiones naturales.',0,null,null,false),
('Bebidas','☕',140,'Frappes','Frappes cremosos de diferentes sabores.',0,null,null,false),
('Bebidas','☕',140,'Sodas y Granizadas','Sodas artesanales y granizadas refrescantes.',0,null,null,false);

-- Cocteleria (🍹) (consultar)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Cocteleria','🍹',150,'Cocktails Granizados','Cocteles granizados tropicales.',0,null,null,false),
('Cocteleria','🍹',150,'Cocktails Clasicos','Mojito, Margarita, Pisco Sour y mas.',0,null,null,false),
('Cocteleria','🍹',150,'Cocktails de Autor','Creaciones exclusivas de la casa.',0,null,null,false),
('Cocteleria','🍹',150,'Gin Tonic','Seleccion de Gin Tonics premium.',0,null,null,false),
('Cocteleria','🍹',150,'Mocktails','Cocteles sin alcohol.',0,null,null,false),
('Cocteleria','🍹',150,'Shots','Variedad de shots.',0,null,null,false);

-- Cervezas (🍺) (consultar)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Cervezas','🍺',160,'Micheladas','Micheladas con diferentes estilos y sabores.',0,null,null,false),
('Cervezas','🍺',160,'Cervezas Nacionales','Seleccion de cervezas colombianas.',0,null,null,false),
('Cervezas','🍺',160,'Cervezas Importadas','Cervezas internacionales premium.',0,null,null,false);

-- Botellas y Vinos (🍷) (consultar)
insert into public.menu_items (category, category_icon, sort_order, name, description, price_cop, tag, spicy, is_hidden) values
('Botellas y Vinos','🍷',170,'Vodka, Ginebra, Tequila','Botellas de licores premium.',0,null,null,false),
('Botellas y Vinos','🍷',170,'Ron, Whisky, Aguardiente','Botellas nacionales e importadas.',0,null,null,false),
('Botellas y Vinos','🍷',170,'Vinos y Espumantes','Vino rosado, reserva, espumante y champagne.',0,null,null,false);

commit;

