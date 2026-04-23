import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { formatPrice } from '@/lib/menu-data';
import { getServiceClient } from '@/lib/supabase';
import Image from 'next/image';

type ApiMenuCategory = {
  name: string;
  icon: string;
  items: Array<{
    id: string;
    name: string;
    description: string;
    price: number;
    tag?: string;
    spicy?: number;
    imageUrl?: string;
  }>;
};

async function getMenu(): Promise<ApiMenuCategory[]> {
  try {
    const service = getServiceClient();
    const { data, error } = await service
      .from('menu_items')
      .select('id, category, category_icon, sort_order, name, description, price_cop, tag, spicy, image_url, is_hidden')
      .order('category', { ascending: true })
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true });

    if (error || !data) return [];

    const visible = data.filter((x: any) => !x.is_hidden);
    const map = new Map<string, ApiMenuCategory>();
    visible.forEach((row: any) => {
      if (!map.has(row.category)) {
        map.set(row.category, { name: row.category, icon: row.category_icon || '🍽️', items: [] });
      }
      map.get(row.category)!.items.push({
        id: row.id,
        name: row.name,
        description: row.description,
        price: row.price_cop,
        tag: row.tag || undefined,
        spicy: row.spicy || undefined,
        imageUrl: row.image_url || undefined,
      });
    });

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  } catch {
    return [];
  }
}

export default async function MenuPage() {
  const categories = await getMenu();
  return (
    <>
      <Header />
      <main className="flex-1 ui-container max-w-4xl py-8">
        <div className="text-center mb-10">
          <p className="text-[var(--accent-gold)] tracking-[0.2em] text-sm uppercase mb-2">Nuestro</p>
          <h2 className="ui-title">Menú</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Cocina tropical con pescados, mariscos y sabores que evocan naturaleza
          </p>
        </div>

        <div className="space-y-10">
          {categories.map(category => (
            <section key={category.name} className="ui-card p-4 sm:p-5">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{category.icon}</span>
                <h3 className="text-xl font-bold text-[var(--accent-green)]">{category.name}</h3>
                <div className="flex-1 h-px bg-[var(--border-color)]" />
              </div>

              <div className="grid gap-2">
                {category.items.map(item => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 p-3 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors group"
                  >
                    {item.imageUrl && (
                      <div className="relative w-24 h-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-color)]">
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="96px"
                          unoptimized
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                          {item.name}
                        </p>
                        {item.spicy && (
                          <span className="text-xs">{'🔥'.repeat(item.spicy)}</span>
                        )}
                        {item.tag && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-medium">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">{item.description}</p>
                    </div>
                    <p className="text-[var(--accent-gold)] font-bold shrink-0">
                      {formatPrice(item.price)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {categories.length === 0 && (
          <div className="mt-10 ui-alert-warning text-center">
            <p className="text-sm text-[var(--text-secondary)]">
              El menú está en proceso de actualización. Intenta de nuevo en unos minutos.
            </p>
          </div>
        )}

        <div className="mt-12 ui-alert-warning text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            <span className="text-[var(--accent-amber)] font-semibold">Nota:</span> Los precios pueden variar.
            Consulta con tu mesero para conocer las promociones del dia.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
