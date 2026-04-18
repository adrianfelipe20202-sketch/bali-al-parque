export interface MenuItem {
  name: string;
  description: string;
  price: number;
  priceAlt?: { label: string; price: number }[];
  spicy?: number;
  tag?: string;
}

export interface MenuCategory {
  name: string;
  icon: string;
  items: MenuItem[];
}

export const MENU_CATEGORIES: MenuCategory[] = [
  {
    name: 'Entradas',
    icon: '🥢',
    items: [
      { name: 'Ceviche de Chicharron', description: 'Chicharron ahumado bañado en leche de tigre, cebolla morada, pimenton, concasse de tomate, flor de aguacate, cilantro, madurito y salsa de aji rocoto.', price: 39000, spicy: 1 },
      { name: 'Coctel Batur', description: 'Camarones bañados en salsa golf especial con maracuya, ron, especias indonesias, cebolla roja y cilantro, con chips de platano.', price: 34000, spicy: 2 },
      { name: 'Tiradito de Salmon', description: 'Fetas de salmon ahumado con finas laminas de aguacate, mango, salsa de aji amarillo y salsa fusion de soya, aceite de sesamo y limon.', price: 48000, spicy: 1 },
      { name: 'Gurita a la Parrilla', description: 'Pulpo marinado al vacio con aceite de oliva y especias, pasado por parrilla, con cascos de papa sobre espejo de romesco al estilo Bali.', price: 54000, spicy: 1 },
      { name: 'Pisang Babi', description: 'Esferas de platano maduro rellenas de queso costeño y jalea de mora, coronadas con hilachas de bondiola ahumada y toppings.', price: 27000, tag: '3 und.' },
      { name: 'Porky Mini Sandwich', description: 'Sandwich rellenos de bondiola ahumada, ensalada Ubud y pan tipo brioche.', price: 30000, tag: '4 und.' },
      { name: 'Satay de Pollo', description: 'Plato originario de Java, brochetas con equilibrio de especias acompañadas de salsa de tamarindo y mani.', price: 28000, tag: '3 und.' },
      { name: 'Satay de Cerdo', description: 'Brochetas de cerdo con especias indonesias, salsa de tamarindo y mani.', price: 30000, tag: '3 und.' },
      { name: 'Satay de Camarones', description: 'Brochetas de camarones con especias indonesias, salsa de tamarindo y mani.', price: 45000, tag: '4 und.' },
    ],
  },
  {
    name: 'Ceviches',
    icon: '🐟',
    items: [
      { name: 'Ceviche Fusion Bali', description: 'Pescado blanco y camaron marinados en mix de citricos con limonaria, leche de tigre, cebolla morada, aji dulce, cilantro, maiz chulpi y chips de platano.', price: 48000 },
      { name: 'Ceviche de Mango y Champiñon', description: 'Champiñones salteados, mango tommy, salsa roja de la casa, cebolla morada, maiz tierno, cilantro, sal de alga nori y chips de platano.', price: 30000 },
      { name: 'Ceviche de Salmon', description: 'Dados de salmon macerados en licor de naranja y citricos, cebolla morada, aguacate, mazorca baby, piña, mango y chips de platano.', price: 52000, tag: '200 gr' },
    ],
  },
  {
    name: 'Ensaladas',
    icon: '🥗',
    items: [
      { name: 'Ensalada Komodo', description: 'Pechuga a la parrilla con especias indonesias sobre mezclum de lechugas y vegetales al wok, dados de piña, marañones, aderezada con salsa Bali de maracuya.', price: 42000 },
      { name: 'Ensalada Bali', description: 'Fetas de salmon curado con especias asiaticas, palmitos crocantes, mango, mazorca baby, tomates cherry, frutos secos y mix de hortalizas.', price: 55000 },
    ],
  },
  {
    name: 'Pastas (Mie Goreng)',
    icon: '🍝',
    items: [
      { name: 'Mie Goreng de Vegetales', description: 'Vegetales al wok con pasta, especias indonesias, leche de coco y marañones.', price: 36000 },
      { name: 'Mie Goreng Shrimp', description: 'Camarones al wok con zucchini, ajo, jengibre y limonaria, flambeados con ron, bisque de langosta, crema de coco, pesto y tomates cherry.', price: 56000 },
      { name: 'Iga Koki', description: 'Costilla de cerdo ahumada glaseada con salsa BBQ de maracuya y chipotle, acompañada de mie goreng de vegetales.', price: 50000 },
    ],
  },
  {
    name: 'Recomendado del Chef',
    icon: '👨‍🍳',
    items: [
      { name: 'Costillitas de Cerdo', description: 'Costillas ahumadas con especias indonesias, glaseadas con BBQ de maracuya y chipotle, con papitas criollas y vegetales al wok.', price: 60000 },
      { name: 'Lomo Saltado al Estilo Bali', description: 'Lomito fino de res salteado con cebolla roja y tomates cherry en salsa al estilo Bali, con cascos de papa zarandeada. Nivel de picante al gusto.', price: 62000 },
      { name: 'Kulit Wijjen', description: '300 gr de medallones de cerdo macerados con shoyu y citricos, asados con costra de sesamo, sobre cama de vegetales y salsa Bumbu, con papas criollas.', price: 49000 },
    ],
  },
  {
    name: 'De Mar',
    icon: '🦐',
    items: [
      { name: 'Salmon Bali', description: 'Filete de salmon de 250 gr al sarten sobre cama de vegetales al wok con salsa de aji amarillo y pesto, con esferas de maduro relleno. Escoge: vegetales o pasta en pesto cremoso.', price: 68000 },
      { name: 'Pulpo a la Parrilla', description: 'Pulpo parrillado con especias indonesias, sobre papa amarilla en salsa de aji amarillo con ensalada parrillera.', price: 120000 },
    ],
  },
  {
    name: 'Platos Fuertes',
    icon: '🍛',
    items: [
      { name: 'Kulit Baby', description: 'Chicharron carnudo rociado con salsa de la casa, sobre vegetales al wok y papita criolla.', price: 49000 },
      { name: 'Sumatra del Mar', description: 'Arroz frito con pulpo, mejillon, calamar, camaron, palmitos de mar y langostino, con aceite de achiote y chile ancho, vegetales y especias indonesias.', price: 72000 },
      { name: 'Arroz Bali', description: 'Nasi goreng con bondiola ahumada, dados de pechuga, lomo, chorizo, zanahoria, pimenton, cebolla roja y maiz, coronado con chicharrones.', price: 50000 },
      { name: 'Mother Bali', description: 'Nasi goreng vegetariano con especias, mezclum de vegetales frescos, semillas de sesamo, tortilla de huevo y germinados.', price: 32000, tag: 'Vegetariano' },
      { name: 'Alitas Bumbu', description: 'Alitas ahumadas y parrilladas con salsa Bumbu, acompañadas de cascos de papa zarandeada.', price: 39900, spicy: 3 },
    ],
  },
  {
    name: 'Parrilla Nacional',
    icon: '🥩',
    items: [
      { name: 'Churrasco', description: '350 gr de churrasco con chimichurri casero. Escoge carbohidrato y ensalada.', price: 70000, tag: '350 gr' },
      { name: 'Baby Beef', description: '350 gr de tierno baby beef con chimichurri casero. Escoge carbohidrato y ensalada.', price: 75000, tag: '350 gr' },
      { name: 'Punta de Anca', description: '400 gr de jugosa punta de anca con chimichurri casero. Escoge carbohidrato y ensalada.', price: 82000, tag: '400 gr' },
      { name: 'Pechuga a la Parrilla', description: '400 gr de pechuga a la parrilla con chimichurri y pico de gallo. Escoge carbohidrato y ensalada.', price: 46000, tag: '400 gr' },
    ],
  },
  {
    name: 'Parrilla Importada',
    icon: '🔥',
    items: [
      { name: 'Picanha', description: '400 gr. Corte posterior de la res con buen marmoleo y grasa perfecta para un sabor inigualable. Escoge carbohidrato y ensalada.', price: 120000, tag: '400 gr' },
      { name: 'New York', description: '300 gr. Corte del lomo bajo con grasa subcutanea, sabor intenso y poca resistencia a la mordida. Escoge carbohidrato y ensalada.', price: 102000, tag: '300 gr' },
      { name: 'Ribeye', description: '400 gr. Jugoso corte del lomo superior, caracterizado por su intenso sabor y ternez. Escoge carbohidrato y ensalada.', price: 130000, tag: '400 gr' },
    ],
  },
  {
    name: 'Hamburguesas',
    icon: '🍔',
    items: [
      { name: 'Burger Sencilla', description: '160 gr de carne ahumada, queso doble crema, tomate confitado, cebolla roja, hortalizas frescas y salsa tartara.', price: 28000 },
      { name: 'Ayam Burger', description: '160 gr de carne + 150 gr de pechuga a la parrilla, queso doble crema, tomate confitado, cebolla roja y salsa tartara.', price: 36000 },
      { name: 'Burger Ubud', description: '160 gr de carne, chicharron ahumado, queso amarillo, cebolla caramelizada, aguacate y salsa tartara.', price: 44000 },
      { name: 'Burger Hot Bali', description: '160 gr de carne, costilla glaseada en BBQ de maracuya y chipotle, aros de cebolla y queso amarillo.', price: 45000 },
      { name: 'Burger Komodo', description: '160 gr de carne, filetes de pechuga parrillada en salsa de queso doble crema, chorizo en melao de maracuya.', price: 42000 },
      { name: 'Burger El Buda', description: 'Doble carne 320 gr, bondiola ahumada, chorizo, queso doble crema, queso amarillo, aros de cebolla y vegetales.', price: 50000 },
      { name: 'Burger Sayuran', description: '160 gr de carne ahumada, bondiola desmechada, vegetales al wok en salsa bumbu, queso amarillo y jalapeños apanados.', price: 46000, tag: 'Nuevo' },
      { name: 'Veggie Bali', description: 'Champiñon portobello a la parrilla con pesto, pepinillos, queso doble crema, aros de cebolla, aguacate y salsa de la casa.', price: 37000, tag: 'Vegetariano' },
    ],
  },
  {
    name: 'Desgranado',
    icon: '🌽',
    items: [
      { name: 'Desgranado Bali al Parque', description: 'Granos de mazorca salteados al wok con pollo, lomo de res, tocineta, mermelada de cebolla, queso doble crema y costello.', price: 40000 },
    ],
  },
  {
    name: 'Menu Infantil',
    icon: '🧒',
    items: [
      { name: 'Nuggets de Pollo', description: 'Nuggets con salsa Ubud, papitas a la francesa, jugo de caja y sorpresa.', price: 27000 },
      { name: 'Dada Ayam', description: 'Pechuga de pollo de 150 gr con papitas a la francesa, jugo de caja y sorpresa.', price: 27000 },
    ],
  },
  {
    name: 'Postres',
    icon: '🍰',
    items: [
      { name: 'Torta de Wortel', description: 'Torta de zanahoria con especias aromaticas, pasitas y arandanos, crema de queso y Chantilly.', price: 20000 },
      { name: 'Torta de Cokelat', description: 'Ponque de cocoa 100% con sirope de licor, crema de Bariloche, chocolate oscuro 47%, arequipe crocante y ganache de chocolate blanco.', price: 20000 },
      { name: 'Leche Asada con Kopi', description: 'Postre cremoso que fusiona leche asada con cafe, huevos, leche condensada y licor sobre base de caramelo.', price: 20000 },
      { name: 'Buah Merah', description: 'Queso crema con vainilla y estallido de frescura de mora y fresa.', price: 20000 },
      { name: 'Kue Poppy', description: 'Torta suave de amapola con vainilla y almendras, uvas pasas y arandanos, cubierta con crema de queso y Chantilly.', price: 20000 },
    ],
  },
  {
    name: 'Bebidas',
    icon: '☕',
    items: [
      { name: 'Cafes', description: 'Variedad de cafes preparados.', price: 0 },
      { name: 'Infusiones', description: 'Seleccion de infusiones naturales.', price: 0 },
      { name: 'Frappes', description: 'Frappes cremosos de diferentes sabores.', price: 0 },
      { name: 'Sodas y Granizadas', description: 'Sodas artesanales y granizadas refrescantes.', price: 0 },
    ],
  },
  {
    name: 'Cocteleria',
    icon: '🍹',
    items: [
      { name: 'Cocktails Granizados', description: 'Cocteles granizados tropicales.', price: 0 },
      { name: 'Cocktails Clasicos', description: 'Mojito, Margarita, Pisco Sour y mas.', price: 0 },
      { name: 'Cocktails de Autor', description: 'Creaciones exclusivas de la casa.', price: 0 },
      { name: 'Gin Tonic', description: 'Seleccion de Gin Tonics premium.', price: 0 },
      { name: 'Mocktails', description: 'Cocteles sin alcohol.', price: 0 },
      { name: 'Shots', description: 'Variedad de shots.', price: 0 },
    ],
  },
  {
    name: 'Cervezas',
    icon: '🍺',
    items: [
      { name: 'Micheladas', description: 'Micheladas con diferentes estilos y sabores.', price: 0 },
      { name: 'Cervezas Nacionales', description: 'Seleccion de cervezas colombianas.', price: 0 },
      { name: 'Cervezas Importadas', description: 'Cervezas internacionales premium.', price: 0 },
    ],
  },
  {
    name: 'Botellas y Vinos',
    icon: '🍷',
    items: [
      { name: 'Vodka, Ginebra, Tequila', description: 'Botellas de licores premium.', price: 0 },
      { name: 'Ron, Whisky, Aguardiente', description: 'Botellas nacionales e importadas.', price: 0 },
      { name: 'Vinos y Espumantes', description: 'Vino rosado, reserva, espumante y champagne.', price: 0 },
    ],
  },
];

export function formatPrice(price: number): string {
  if (price === 0) return 'Consultar';
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
  }).format(price);
}
