import { createFileRoute, useHydrated, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Image,
  Layers,
  Palette,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import { z } from "zod";

import { filterPrintServices, formatRupiah, printServicesQueryOptions, type PrintService } from "@/lib/print-services";

const serviceIcons: Record<string, LucideIcon> = {
  copy: Copy,
  printer: Printer,
  palette: Palette,
  "book-open": BookOpen,
  layers: Layers,
  image: Image,
};

const categoryFilters = [
  { value: "all", label: "Semua layanan" },
  { value: "print", label: "Dokumen" },
  { value: "finishing", label: "Finishing" },
  { value: "large", label: "Format besar" },
] as const;

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    q: z.string().optional(),
    category: z.string().optional(),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(printServicesQueryOptions),
  head: () => ({
    meta: [
      { title: "PrintQueue — Cetak tanpa antre" },
      { name: "description", content: "Jelajahi layanan fotokopi dan percetakan PrintQueue. Harga transparan, pemesanan praktis." },
      { property: "og:title", content: "PrintQueue — Cetak tanpa antre" },
      { property: "og:description", content: "Jelajahi layanan fotokopi dan percetakan PrintQueue. Harga transparan, pemesanan praktis." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
  errorComponent: ServicesError,
});

function HomePage() {
  const { data: services } = useSuspenseQuery(printServicesQueryOptions);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hydrated = useHydrated();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const query = search.q ?? "";
  const category = search.category ?? "all";

  const visibleServices = useMemo(() => filterPrintServices(services, query, category), [category, query, services]);

  useEffect(() => {
    const handleSlashShortcut = (event: KeyboardEvent) => {
      const target = event.target;
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey ||
        target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      event.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener("keydown", handleSlashShortcut);
    return () => window.removeEventListener("keydown", handleSlashShortcut);
  }, []);

  const updateQuery = (value: string) => {
    void navigate({ search: (previous) => ({ ...previous, q: value }) });
  };

  const updateCategory = (value: string) => {
    void navigate({
      search: (previous) => ({ ...previous, category: value === "all" ? undefined : value }),
    });
  };

  return (
    <div className="storefront" data-client-ready={hydrated ? "true" : "false"}>
      <header className="site-header">
        <nav className="site-nav page-width" aria-label="Navigasi utama">
          <a className="wordmark" href="#atas" aria-label="PrintQueue, beranda">
            printqueue<span>.</span>
          </a>
          <div className="site-nav__links">
            <a href="#layanan">Layanan</a>
            <a href="#cara-kerja">Cara kerja</a>
            <a href="#pertanyaan">Pertanyaan</a>
          </div>
          <a className="nav-action" href="#layanan">
            Jelajahi layanan <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </header>

      <main id="atas">
        <section className="hero page-width" aria-labelledby="hero-title">
          <div className="hero__content">
            <div className="eyebrow"><span className="eyebrow__dot" /> STUDIO CETAK DIGITAL</div>
            <h1 id="hero-title">Dokumen rapi,<br /><span>tanpa antre.</span></h1>
            <p className="hero__description">
              Dari fotokopi cepat sampai poster berwarna—temukan layanan yang kamu butuhkan,
              lihat harganya di awal, lalu pesan dengan praktis.
            </p>
            <div className="hero__actions">
              <a className="button button--primary" href="#layanan">
                Lihat semua layanan <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="text-action" href="#cara-kerja">Cara memesan <ArrowDownRight size={16} aria-hidden="true" /></a>
            </div>
            <div className="hero__assurance">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Harga jelas sebelum mulai</span>
              <span className="assurance-dot" />
              <span>Pesanan tertata</span>
            </div>
          </div>

          <div className="hero-visual" aria-label="Ilustrasi dokumen yang siap dicetak">
            <div className="visual-orbit visual-orbit--one" />
            <div className="visual-orbit visual-orbit--two" />
            <div className="paper-stack paper-stack--back" />
            <div className="paper-stack paper-stack--middle" />
            <div className="print-preview">
              <div className="print-preview__topline"><span>PRINTQUEUE / 01</span><span className="preview-dot" /></div>
              <div className="preview-title">Hasil yang<br /><span>terlihat rapi.</span></div>
              <div className="preview-lines"><i /><i /><i /><i /></div>
              <div className="preview-footer"><span>DOKUMEN SIAP</span><span>2026</span></div>
            </div>
            <div className="quality-badge"><CheckCircle2 size={17} aria-hidden="true" /><span>Siap diproses</span></div>
            <div className="floating-note"><Sparkles size={14} aria-hidden="true" /><span>Semua jadi lebih simpel.</span></div>
            <div className="hero-visual__caption">CETAK MUDAH, HASIL MEYAKINKAN</div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Keunggulan PrintQueue">
          <div className="trust-strip__inner page-width">
            <div className="trust-item"><span className="trust-item__index">01</span><span>Pesan dari mana saja</span></div>
            <div className="trust-item"><span className="trust-item__index">02</span><span>Harga ditampilkan di awal</span></div>
            <div className="trust-item"><span className="trust-item__index">03</span><span>Status pesanan lebih jelas</span></div>
            <div className="trust-count"><span>{services.length.toString().padStart(2, "0")}</span><small>LAYANAN CETAK</small></div>
          </div>
        </section>

        <section className="services-section page-width" id="layanan" aria-labelledby="services-title">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="eyebrow__line" /> PILIH YANG KAMU BUTUHKAN</div>
              <h2 id="services-title">Layanan cetak<br /><span>untuk setiap ide.</span></h2>
            </div>
            <p className="section-heading__aside">Dokumen sehari-hari atau karya yang lebih besar—mulai dari layanan yang paling pas.</p>
          </div>

          <div className="service-controls">
            <div className="filter-list" role="group" aria-label="Filter jenis layanan">
              {categoryFilters.map((filter) => (
                <button
                  className={`filter-chip${category === filter.value ? " is-active" : ""}`}
                  key={filter.value}
                  type="button"
                  aria-pressed={category === filter.value}
                  onClick={() => updateCategory(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <label className="service-search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Cari layanan</span>
              <input
                type="text"
                role="searchbox"
                ref={searchInputRef}
                value={query}
                onChange={(event) => updateQuery(event.currentTarget.value)}
                placeholder="Cari layanan..."
              />
              <kbd>/</kbd>
            </label>
          </div>

          {visibleServices.length > 0 ? (
            <div className="service-grid">
              {visibleServices.map((service, index) => <ServiceCard key={service.id} service={service} index={index} />)}
            </div>
          ) : (
            <div className="empty-services">
              <Search size={22} aria-hidden="true" />
              <strong>Belum ada layanan yang cocok.</strong>
              <span>Coba kata kunci atau filter lainnya.</span>
              <button type="button" onClick={() => { updateQuery(""); updateCategory("all"); }}>Hapus pencarian</button>
            </div>
          )}

          <div className="catalog-note"><Check size={15} aria-hidden="true" /> Harga yang tertera adalah harga awal per satuan layanan.</div>
        </section>

        <section className="process-section" id="cara-kerja" aria-labelledby="process-title">
          <div className="page-width process-section__inner">
            <div className="process-copy">
              <div className="eyebrow eyebrow--light"><span className="eyebrow__line" /> SEDERHANA DARI AWAL</div>
              <h2 id="process-title">Lebih sedikit<br />antre. <span>Lebih banyak<br />yang selesai.</span></h2>
              <p>Pilih kebutuhan cetakmu, masukkan detailnya, lalu ikuti progres pesanan dalam satu tempat.</p>
              <a className="button button--light" href="#layanan">Temukan layanan <ArrowRight size={17} aria-hidden="true" /></a>
            </div>
            <div className="process-steps">
              <div className="process-step"><span className="process-step__number">01</span><div><h3>Pilih layanan</h3><p>Mulai dari jenis cetak yang sesuai dengan kebutuhanmu.</p></div><ArrowUpRight className="process-step__icon" size={19} aria-hidden="true" /></div>
              <div className="process-step"><span className="process-step__number">02</span><div><h3>Atur pesanan</h3><p>Masukkan jumlah dan detail untuk menghitung biaya.</p></div><ArrowUpRight className="process-step__icon" size={19} aria-hidden="true" /></div>
              <div className="process-step"><span className="process-step__number">03</span><div><h3>Pantau progres</h3><p>Lihat status pesanan tanpa perlu menebak-nebak.</p></div><ArrowUpRight className="process-step__icon" size={19} aria-hidden="true" /></div>
              <div className="process-card"><div className="process-card__icon"><CheckCircle2 size={19} aria-hidden="true" /></div><div><strong>Setiap pesanan, tercatat.</strong><span>Riwayat rapi dan mudah ditemukan kembali.</span></div><FileText className="process-card__paper" size={68} aria-hidden="true" /></div>
            </div>
          </div>
        </section>

        <section className="faq-section page-width" id="pertanyaan" aria-labelledby="faq-title">
          <div className="faq-section__heading">
            <div className="eyebrow"><span className="eyebrow__line" /> INFO SINGKAT</div>
            <h2 id="faq-title">Yang ingin<br /><span>kamu tahu.</span></h2>
          </div>
          <div className="faq-list">
            <details open>
              <summary>Bagaimana cara melihat perkiraan biaya?<span>+</span></summary>
              <p>Setiap layanan menampilkan harga awal per satuan. Rincian pesanan akan menyesuaikan jumlah dan pilihan yang kamu masukkan.</p>
            </details>
            <details>
              <summary>Bisakah saya melihat status pesanan?<span>+</span></summary>
              <p>Ya. Status pesanan dan riwayatnya dirancang agar mudah kamu pantau dari satu tempat.</p>
            </details>
            <details>
              <summary>Layanan apa yang tersedia?<span>+</span></summary>
              <p>PrintQueue menyediakan fotokopi, print hitam putih dan warna, jilid makalah, laminating, serta cetak poster.</p>
            </details>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-width site-footer__inner">
          <a className="wordmark wordmark--footer" href="#atas">printqueue<span>.</span></a>
          <span>Urusan cetak, lebih tertata.</span>
          <span className="footer-copyright">© 2026 PrintQueue</span>
        </div>
      </footer>
    </div>
  );
}

function ServiceCard({ service, index }: { service: PrintService; index: number }) {
  const Icon = serviceIcons[service.icon_key] ?? FileText;
  return (
    <article className="service-card" style={{ animationDelay: `${index * 55}ms` }}>
      <div className="service-card__topline">
        <span className="service-card__icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
        <span className="service-card__arrow"><ArrowUpRight size={17} aria-hidden="true" /></span>
      </div>
      <div className="service-card__copy">
        <span className="service-card__unit">{service.unit.toLocaleUpperCase("id-ID")}</span>
        <h3>{service.name}</h3>
        <p>{service.description}</p>
      </div>
      <div className="service-card__price"><span>MULAI DARI</span><strong>{formatRupiah(service.unit_price)}</strong><small>/ {service.unit}</small></div>
    </article>
  );
}

function ServicesError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="service-error">
      <div className="service-error__mark"><Printer size={25} aria-hidden="true" /></div>
      <h1>Katalog belum bisa dibuka.</h1>
      <p>Periksa koneksi, lalu coba muat layanan lagi.</p>
      <button className="button button--primary" type="button" onClick={() => { router.invalidate(); reset(); }}>Coba lagi <ArrowRight size={16} /></button>
    </main>
  );
}
