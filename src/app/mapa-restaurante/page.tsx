import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function MapaRestaurantePage() {
  return (
    <>
      <Header />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-8 w-full">
        <div className="text-center mb-8">
          <p className="text-[var(--accent-gold)] tracking-[0.2em] text-sm uppercase mb-2">Conoce</p>
          <h2 className="text-3xl font-bold text-[var(--text-primary)]">Nuestras Zonas</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-2">
            Plano del restaurante
          </p>
        </div>

        <div className="border border-[var(--border-color)] rounded-xl bg-[var(--bg-secondary)] overflow-hidden">
          <div className="text-center py-2 border-b border-[var(--border-color)] bg-[var(--bg-card)]">
            <p className="text-xs text-[var(--accent-gold)] tracking-widest uppercase font-semibold">
              Bali al Parque — Plano General
            </p>
          </div>

          <div className="p-4 overflow-x-auto">
            <svg viewBox="0 0 960 440" className="w-full" style={{ minWidth: '640px' }}>
              <defs>
                <filter id="glow-gold">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Restaurant outer boundary - traced from croquis */}
              <path
                d="M 55,130 C 40,120 30,105 30,85 L 35,60 C 45,35 75,20 120,15
                   L 200,10 C 240,8 300,5 380,8 L 550,12 C 600,12 640,10 680,15
                   L 750,22 C 780,28 810,40 830,60 L 848,90 C 860,115 865,140 862,170
                   L 855,200 C 852,220 850,240 845,260 L 838,290 C 832,320 818,350 795,370
                   L 760,395 C 730,412 695,420 660,425 L 580,430 C 530,432 480,433 430,432
                   L 350,428 C 300,425 250,420 210,410 L 160,395 C 130,385 105,370 85,345
                   L 65,310 C 50,285 42,255 38,225 L 35,190 C 34,170 38,150 45,135 Z"
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="1.5"
                opacity="0.5"
              />

              {/* BALI logo + compass rose - top left */}
              <g transform="translate(80, 48)">
                <text x="0" y="-18" textAnchor="middle" fill="var(--accent-gold)" className="text-[13px] font-black tracking-[0.3em]" opacity="0.7">BALI</text>
                <circle cx="0" cy="8" r="16" fill="none" stroke="var(--accent-gold)" strokeWidth="0.8" opacity="0.5" />
                <line x1="0" y1="-7" x2="0" y2="23" stroke="var(--accent-gold)" strokeWidth="0.8" opacity="0.5" />
                <line x1="-15" y1="8" x2="15" y2="8" stroke="var(--accent-gold)" strokeWidth="0.8" opacity="0.5" />
                <polygon points="0,-7 -3,0 3,0" fill="var(--accent-gold)" opacity="0.6" />
                <text x="0" y="-9" textAnchor="middle" fill="var(--accent-gold)" className="text-[7px]" opacity="0.6">N</text>
                <text x="19" y="11" textAnchor="middle" fill="var(--accent-gold)" className="text-[7px]" opacity="0.5">E</text>
                <text x="0" y="30" textAnchor="middle" fill="var(--accent-gold)" className="text-[7px]" opacity="0.5">S</text>
                <text x="-19" y="11" textAnchor="middle" fill="var(--accent-gold)" className="text-[7px]" opacity="0.5">O</text>
              </g>

              {/* ===== SUGGARNASA - far left, small area ===== */}
              <g>
                <rect x="38" y="130" width="65" height="95" rx="4" fill="#c0392b" fillOpacity="0.08" stroke="#c0392b" strokeWidth="1.5" />
                {/* Tables inside */}
                {[0,1].map(row => [0,1].map(col => (
                  <rect key={`sg${row}${col}`} x={48 + col * 22} y={148 + row * 28} width="14" height="10" rx="1.5" fill="none" stroke="#c0392b" strokeWidth="0.8" opacity="0.5" />
                )))}
                <text x="70" y="175" textAnchor="middle" fill="#c0392b" className="text-[8px] font-bold" opacity="0.8">SUGGAR-</text>
                <text x="70" y="185" textAnchor="middle" fill="#c0392b" className="text-[8px] font-bold" opacity="0.8">NASA</text>
              </g>

              {/* ===== DEMPASAR (TEMPASAR) - left center ===== */}
              <g>
                <path
                  d="M 115,195 L 250,180 L 270,195 L 275,310 L 255,330 L 120,335 L 100,315 Z"
                  fill="#e67e22" fillOpacity="0.08" stroke="#e67e22" strokeWidth="1.5"
                />
                {/* Tables inside - 8 tables arranged */}
                {[0,1,2,3].map(i => (
                  <rect key={`dp1${i}`} x={135 + i * 30} y={215} width="18" height="12" rx="2" fill="none" stroke="#e67e22" strokeWidth="0.7" opacity="0.4" />
                ))}
                {[0,1,2,3].map(i => (
                  <rect key={`dp2${i}`} x={135 + i * 30} y={260} width="18" height="12" rx="2" fill="none" stroke="#e67e22" strokeWidth="0.7" opacity="0.4" />
                ))}
                <text x="190" y="248" textAnchor="middle" fill="#e67e22" className="text-[11px] font-bold">DEMPASAR</text>
                <text x="190" y="300" textAnchor="middle" fill="var(--text-muted)" className="text-[8px]">8 mesas combinables</text>
                <text x="190" y="312" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">Max 35p | Todos los dias</text>
              </g>

              {/* ===== ZONA 2 - top, spanning wide ===== */}
              <g>
                <path
                  d="M 180,80 L 220,45 L 580,30 C 610,30 635,38 650,55 L 655,85 L 645,135 L 290,145 L 200,135 L 175,110 Z"
                  fill="#3498db" fillOpacity="0.08" stroke="#3498db" strokeWidth="1.5"
                />
                {/* Tables */}
                {[0,1,2,3,4,5].map(i => (
                  <rect key={`z2t${i}`} x={260 + i * 55} y={72} width="30" height="16" rx="2" fill="none" stroke="#3498db" strokeWidth="0.7" opacity="0.4" />
                ))}
                <text x="420" y="65" textAnchor="middle" fill="#3498db" className="text-[13px] font-bold">ZONA 2</text>
                <text x="420" y="110" textAnchor="middle" fill="var(--text-muted)" className="text-[8px]">6 mesas, 4-12 pers. | Todos los dias</text>
              </g>

              {/* ===== FUENTE - center, circular with spiral ===== */}
              <g>
                <circle cx="470" cy="225" r="80" fill="#1abc9c" fillOpacity="0.05" stroke="#1abc9c" strokeWidth="1.5" />
                {/* Inner spiral/circle */}
                <circle cx="470" cy="225" r="38" fill="var(--bg-card)" stroke="#1abc9c" strokeWidth="1" opacity="0.4" />
                <circle cx="470" cy="225" r="22" fill="none" stroke="#1abc9c" strokeWidth="0.6" opacity="0.3" />
                {/* Spiral hint */}
                <path
                  d="M 470,203 C 485,203 492,215 492,225 C 492,240 480,248 470,248 C 455,248 448,238 448,225 C 448,210 462,204 470,203"
                  fill="none" stroke="#1abc9c" strokeWidth="0.8" opacity="0.3"
                />
                {/* 11 tables around the circle */}
                {Array.from({ length: 11 }).map((_, i) => {
                  const angle = (i * 360 / 11 - 90) * Math.PI / 180;
                  const cx = 470 + 62 * Math.cos(angle);
                  const cy = 225 + 62 * Math.sin(angle);
                  return <circle key={`ft${i}`} cx={cx} cy={cy} r="6" fill="#1abc9c" fillOpacity="0.15" stroke="#1abc9c" strokeWidth="0.8" />;
                })}
                <text x="470" y="222" textAnchor="middle" fill="#1abc9c" className="text-[12px] font-bold">FUENTE</text>
                <text x="470" y="236" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">11 mesas, 3p c/u</text>
              </g>

              {/* ===== VIP - between fuente and dempasar ===== */}
              <g>
                <rect x="295" y="270" width="70" height="55" rx="4" fill="#d4a853" fillOpacity="0.1" stroke="#d4a853" strokeWidth="1.5" />
                <rect x="305" y="282" width="14" height="10" rx="1.5" fill="none" stroke="#d4a853" strokeWidth="0.7" opacity="0.4" />
                <rect x="325" y="282" width="14" height="10" rx="1.5" fill="none" stroke="#d4a853" strokeWidth="0.7" opacity="0.4" />
                <rect x="345" y="282" width="14" height="10" rx="1.5" fill="none" stroke="#d4a853" strokeWidth="0.7" opacity="0.4" />
                <text x="330" y="310" textAnchor="middle" fill="#d4a853" className="text-[10px] font-bold">VIP</text>
                <text x="330" y="320" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">3 mesas, 6p | Jue-Dom</text>
              </g>

              {/* ===== TARIMA - below dempasar ===== */}
              <g>
                <rect x="125" y="340" width="90" height="45" rx="4" fill="#f39c12" fillOpacity="0.08" stroke="#f39c12" strokeWidth="1.5" />
                <rect x="143" y="350" width="50" height="16" rx="2" fill="none" stroke="#f39c12" strokeWidth="0.7" opacity="0.4" />
                <text x="170" y="380" textAnchor="middle" fill="#f39c12" className="text-[10px] font-bold">TARIMA</text>
              </g>

              {/* ===== BAR - below fuente, center ===== */}
              <g>
                <path
                  d="M 395,320 L 560,315 L 575,330 L 575,385 L 558,400 L 395,405 L 378,390 L 378,335 Z"
                  fill="#e74c3c" fillOpacity="0.08" stroke="#e74c3c" strokeWidth="1.5"
                />
                {/* Bar counter shape */}
                <path
                  d="M 420,340 L 550,340 L 550,350 L 420,350 Z"
                  fill="#e74c3c" fillOpacity="0.1" stroke="#e74c3c" strokeWidth="0.6" opacity="0.4"
                />
                {/* Tables below counter */}
                {[0,1,2,3].map(i => (
                  <rect key={`bar${i}`} x={415 + i * 35} y={360} width="22" height="14" rx="2" fill="none" stroke="#e74c3c" strokeWidth="0.7" opacity="0.4" />
                ))}
                <text x="478" y="365" textAnchor="middle" fill="#e74c3c" className="text-[12px] font-bold">BAR</text>
                <text x="478" y="395" textAnchor="middle" fill="var(--text-muted)" className="text-[8px]">Mesas + tablones, max 30p</text>
              </g>

              {/* ===== TEMPLO - top right ===== */}
              <g>
                <path
                  d="M 700,30 L 760,28 L 775,40 L 778,85 L 765,100 L 700,102 L 690,90 L 688,42 Z"
                  fill="#8e44ad" fillOpacity="0.08" stroke="#8e44ad" strokeWidth="1.5"
                />
                {[0,1].map(row => [0,1].map(col => (
                  <rect key={`tp${row}${col}`} x={703 + col * 30} y={48 + row * 22} width="18" height="12" rx="1.5" fill="none" stroke="#8e44ad" strokeWidth="0.7" opacity="0.4" />
                )))}
                <text x="733" y="65" textAnchor="middle" fill="#8e44ad" className="text-[10px] font-bold">TEMPLO</text>
                <text x="733" y="95" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">4 mesas, 2-4p | Jue-Dom</text>
              </g>

              {/* ===== ZONA 1 - right side, large ===== */}
              <g>
                <rect x="680" y="115" width="155" height="145" rx="5" fill="#2ecc71" fillOpacity="0.08" stroke="#2ecc71" strokeWidth="1.5" />
                {/* 10 tables in 2 rows of 5 */}
                {[0,1,2,3,4].map(i => (
                  <rect key={`z1a${i}`} x={695 + i * 26} y={155} width="18" height="12" rx="1.5" fill="none" stroke="#2ecc71" strokeWidth="0.7" opacity="0.4" />
                ))}
                {[0,1,2,3,4].map(i => (
                  <rect key={`z1b${i}`} x={695 + i * 26} y={175} width="18" height="12" rx="1.5" fill="none" stroke="#2ecc71" strokeWidth="0.7" opacity="0.4" />
                ))}
                <text x="757" y="145" textAnchor="middle" fill="#2ecc71" className="text-[13px] font-bold">ZONA 1</text>
                <text x="757" y="210" textAnchor="middle" fill="var(--text-muted)" className="text-[8px]">10 mesas, 2-8 pers.</text>
                <text x="757" y="222" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">Todos los dias</text>
              </g>

              {/* ===== ZONA 4 - far right bottom ===== */}
              <g>
                <rect x="730" y="285" width="110" height="90" rx="5" fill="#9b59b6" fillOpacity="0.08" stroke="#9b59b6" strokeWidth="1.5" />
                {/* 5 tables */}
                {[0,1,2].map(i => (
                  <rect key={`z4a${i}`} x={745 + i * 28} y={305} width="18" height="12" rx="1.5" fill="none" stroke="#9b59b6" strokeWidth="0.7" opacity="0.4" />
                ))}
                {[0,1].map(i => (
                  <rect key={`z4b${i}`} x={759 + i * 28} y={325} width="18" height="12" rx="1.5" fill="none" stroke="#9b59b6" strokeWidth="0.7" opacity="0.4" />
                ))}
                <text x="785" y="360" textAnchor="middle" fill="#9b59b6" className="text-[12px] font-bold">ZONA 4</text>
                <text x="785" y="372" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">5 mesas, 4-5p | Todos los dias</text>
              </g>

              {/* ===== PANTALLA - bottom center, oval ===== */}
              <g>
                <ellipse cx="480" cy="425" rx="75" ry="22" fill="#2c3e50" fillOpacity="0.12" stroke="#7f8c8d" strokeWidth="1.5" />
                <text x="480" y="423" textAnchor="middle" fill="#95a5a6" className="text-[10px] font-bold">PANTALLA</text>
                <text x="480" y="436" textAnchor="middle" fill="var(--text-muted)" className="text-[7px]">20 pers. | Jue-Dom</text>
              </g>

              {/* Entrance label - bottom */}
              <text x="480" y="438" textAnchor="middle" fill="var(--text-muted)" className="text-[0px]" opacity="0">.</text>

              {/* Connecting paths / walkways (subtle) */}
              <path d="M 103,225 L 115,225" stroke="var(--text-muted)" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 2" />
              <path d="M 270,260 L 295,280" stroke="var(--text-muted)" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 2" />
              <path d="M 365,290 L 390,225" stroke="var(--text-muted)" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 2" />
              <path d="M 550,225 L 680,190" stroke="var(--text-muted)" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 2" />
              <path d="M 550,260 L 575,330" stroke="var(--text-muted)" strokeWidth="0.5" opacity="0.3" strokeDasharray="3 2" />
            </svg>
          </div>
        </div>

        {/* Zone info cards */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {[
            { name: 'Zona 1', color: '#2ecc71', desc: '10 mesas, 2-8p', days: 'Todos los dias' },
            { name: 'Zona 2', color: '#3498db', desc: '6 mesas, 4-12p', days: 'Todos los dias' },
            { name: 'Dempasar', color: '#e67e22', desc: '8 mesas, combinables', days: 'Todos los dias' },
            { name: 'Zona 4', color: '#9b59b6', desc: '5 mesas, 4-5p', days: 'Todos los dias' },
            { name: 'Bar', color: '#e74c3c', desc: 'Mesas + tablones', days: 'Todos los dias' },
            { name: 'Fuente', color: '#1abc9c', desc: '11 mesas circulares', days: 'Todos los dias' },
            { name: 'VIP', color: '#d4a853', desc: '3 mesas, 6p c/u', days: 'Jue - Dom' },
            { name: 'Templo', color: '#8e44ad', desc: '4 mesas, 2-4p', days: 'Jue - Dom' },
            { name: 'Tarima', color: '#f39c12', desc: '1 mesa, 12p', days: 'Todos los dias' },
            { name: 'Pantalla', color: '#7f8c8d', desc: '1 mesa, 20p', days: 'Jue - Dom' },
            { name: 'Suggarnasa', color: '#c0392b', desc: '4 mesas, 2p', days: 'Jue - Dom' },
          ].map(zone => (
            <div
              key={zone.name}
              className="p-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]"
              style={{ borderColor: zone.color + '40' }}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: zone.color }} />
                <p className="text-sm font-semibold" style={{ color: zone.color }}>{zone.name}</p>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">{zone.desc}</p>
              <p className="text-[10px] text-[var(--text-muted)] mt-1">{zone.days}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/reservar"
            className="inline-block px-8 py-3 bg-[var(--accent-gold)] text-[var(--bg-primary)] rounded-xl font-bold hover:bg-[var(--accent-gold-light)] transition-all"
          >
            Reservar Ahora
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
