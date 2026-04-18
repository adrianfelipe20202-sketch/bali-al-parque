import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { MENU_CATEGORIES, formatPrice } from '@/lib/menu-data';

export default function MenuPage() {
  return (
    <>
      <Header />
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8 w-full">
        <div className="text-center mb-10">
          <p className="text-[var(--accent-gold)] tracking-[0.2em] text-sm uppercase mb-2">Nuestro</p>
          <h2 className="text-4xl font-bold text-[var(--text-primary)]">Menu</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Fusion indonesa con sabores colombianos
          </p>
        </div>

        <div className="space-y-10">
          {MENU_CATEGORIES.map(category => (
            <section key={category.name}>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{category.icon}</span>
                <h3 className="text-xl font-bold text-[var(--accent-gold)]">{category.name}</h3>
                <div className="flex-1 h-px bg-[var(--border-color)]" />
              </div>

              <div className="grid gap-2">
                {category.items.map(item => (
                  <div
                    key={item.name}
                    className="flex items-start justify-between gap-4 p-3 rounded-lg hover:bg-[var(--bg-card)] transition-colors group"
                  >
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

        <div className="mt-12 p-6 rounded-xl border border-[var(--accent-amber)]/20 bg-[var(--accent-amber)]/5 text-center">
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
