import { useState } from 'preact/hooks';
import { defaultBrand, type Brand, type Carousel } from '../model/defaults';
import { SlideCanvas } from './SlideCanvas';
import { useAssets } from './useAssets';
import { IconCopy, IconGear, IconPlus, IconTrash } from './icons';

interface Props {
  brand: Brand;
  list: Carousel[];
  onNew(): void;
  onDemo(): void;
  onOpen(id: string): void;
  onDuplicate(id: string): void;
  onDelete(id: string): void;
  onSettings(): void;
}

export function Home(p: Props) {
  return (
    <div class="page home">
      <header class="topbar">
        <div class="brandmark"><span class="logo" aria-hidden="true" />Mock</div>
        <button class="btn ghost icon" onClick={p.onSettings} aria-label="Ajustes"><IconGear /></button>
      </header>
      <main class="home-main">
        {p.brand.handle === defaultBrand().handle && (
          <div class="setup">
            <div>
              <strong>Configura tu marca</strong>
              <p class="muted small">Tu @usuario y el nombre de la serie salen en todas las slides. Ahora dice "{p.brand.handle}".</p>
            </div>
            <button class="btn primary" onClick={p.onSettings}>Configurar mi marca</button>
          </div>
        )}
        <section class="home-hero">
          <button class="eyebrow linkish" onClick={p.onSettings} title="Editar marca">{p.brand.seriesName} · {p.brand.handle}</button>
          <h1>Tus recomendaciones</h1>
          <div class="row">
            <button class="btn primary" onClick={p.onNew}><IconPlus /> Nuevo carrusel</button>
            {!p.list.length && <button class="btn" onClick={p.onDemo}>Probar con un ejemplo</button>}
          </div>
        </section>
        {p.list.length ? (
          <ul class="grid">
            {p.list.map((c) => <Card key={c.id} {...p} c={c} />)}
          </ul>
        ) : (
          <div class="empty">
            <p><strong>Aún no hay carruseles.</strong></p>
            <p>Busca la app, sube de 1 a 5 capturas de tu iPhone y escribe los textos. El primero será el Nº {String(p.brand.nextNumber).padStart(3, '0')}.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function Card({ c, brand, onOpen, onDuplicate, onDelete }: { c: Carousel } & Props) {
  const assets = useAssets(c, { coverOnly: true });
  const [confirm, setConfirm] = useState(false);
  const date = new Date(c.updatedAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  return (
    <li class="card">
      <button class="card-thumb" onClick={() => onOpen(c.id)} aria-label={`Abrir ${c.app.name || 'carrusel'}`}>
        {!assets.loading && <SlideCanvas c={c} brand={brand} index={0} assets={assets} scale={0.25} />}
      </button>
      <div class="card-meta">
        <div>
          <div class="card-title">{c.app.name || 'Sin nombre'}</div>
          <div class="muted small">Nº {String(c.number).padStart(3, '0')} · {c.slides.length} slides · {date}</div>
        </div>
        <div class="row tight">
          <button class="btn ghost icon" onClick={() => onDuplicate(c.id)} aria-label="Duplicar"><IconCopy size={18} /></button>
          {confirm ? (
            <button class="btn danger small" onClick={() => onDelete(c.id)}>Borrar</button>
          ) : (
            <button class="btn ghost icon" onClick={() => setConfirm(true)} aria-label="Borrar"><IconTrash size={18} /></button>
          )}
        </div>
      </div>
    </li>
  );
}
