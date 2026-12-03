import { useEffect, useRef, useState } from 'preact/hooks';
import { newCarousel, newSlide, type Brand, type Carousel } from '../model/defaults';
import * as db from '../storage/db';
import { Home } from './Home';
import { NewFlow, type NewResult } from './NewFlow';
import { Editor } from './Editor';
import { Settings } from './Settings';
import { canvasToBlob, sampleIcon, sampleScreenshot } from '../demo/sample';

type View = { name: 'home' } | { name: 'new' } | { name: 'editor'; id: string };

export function App() {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [list, setList] = useState<Carousel[]>([]);
  const [view, setView] = useState<View>({ name: 'home' });
  const [settings, setSettings] = useState(false);
  const saveTimer = useRef<number | undefined>(undefined);
  const pending = useRef<Carousel | null>(null);

  useEffect(() => {
    Promise.all([db.loadBrand(), db.listCarousels()]).then(([b, l]) => { setBrand(b); setList(l); });
    // al cambiar de app o cerrar, guardar ya lo pendiente (en iOS no hay aviso previo)
    const save = () => {
      clearTimeout(saveTimer.current);
      if (pending.current) { db.saveCarousel(pending.current, false); pending.current = null; }
    };
    const onVisibility = () => { if (document.visibilityState === 'hidden') save(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', save);
    return () => { document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('pagehide', save); };
  }, []);

  const updateBrand = (b: Brand) => { setBrand(b); db.saveBrand(b); };

  const upsert = (c: Carousel) => setList((l) => [c, ...l.filter((x) => x.id !== c.id)].sort((a, b) => b.updatedAt - a.updatedAt));

  /** Cambia el carrusel en memoria y guarda con un pequeño retraso */
  const change = (c: Carousel) => {
    const next = { ...c, updatedAt: Date.now() };
    upsert(next);
    clearTimeout(saveTimer.current);
    pending.current = next;
    saveTimer.current = window.setTimeout(() => { db.saveCarousel(next, false); pending.current = null; }, 350);
  };

  const create = async (r: NewResult, tweak?: (c: Carousel) => void) => {
    if (!brand) return;
    const last = list[0];
    const { carousel, brand: nb } = newCarousel(brand, last);
    carousel.app = r.app;
    carousel.slides = r.screenshotIds.map((id) => newSlide(id));
    if (!carousel.slides.length) carousel.slides = [newSlide()];
    tweak?.(carousel);
    const saved = await db.saveCarousel(carousel);
    updateBrand(nb);
    upsert(saved);
    setView({ name: 'editor', id: saved.id });
  };

  const createDemo = async () => {
    const ids = [await db.putBlob(await canvasToBlob(sampleScreenshot())), await db.putBlob(await canvasToBlob(sampleScreenshot()))];
    const iconId = await db.putBlob(await canvasToBlob(sampleIcon()));
    await create({
      app: { name: 'Tiempo', developer: 'Ejemplo', category: 'Productividad', price: 'Gratis', rating: 4.8, minIOS: '17.0', iconId, source: 'manual' },
      screenshotIds: ids,
    }, (c) => {
      c.slides[0].title = 'El planner que por fin uso todos los días.';
      c.slides[1].title = 'Arrastras tareas directo a tu día.';
      c.slides[1].annotations = [{ x: 700, y: 860, label: 'Bloques de color por tipo de tarea' }];
    });
  };

  const remove = async (id: string) => {
    await db.deleteCarousel(id);
    setList((l) => l.filter((c) => c.id !== id));
    setView({ name: 'home' });
  };

  const duplicate = async (id: string) => {
    if (!brand) return;
    await db.saveCarousel(list.find((c) => c.id === id)!, false);
    const { carousel, brand: nb } = await db.duplicateCarousel(id, brand);
    setBrand(nb);
    upsert(carousel);
  };

  if (!brand) return <div class="boot">Cargando…</div>;

  const current = view.name === 'editor' ? list.find((c) => c.id === view.id) : undefined;

  return (
    <>
      {view.name === 'home' && (
        <Home brand={brand} list={list} onNew={() => setView({ name: 'new' })} onDemo={createDemo} onOpen={(id) => setView({ name: 'editor', id })}
          onDuplicate={duplicate} onDelete={remove} onSettings={() => setSettings(true)} />
      )}
      {view.name === 'new' && <NewFlow brand={brand} onCancel={() => setView({ name: 'home' })} onDone={create} />}
      {view.name === 'editor' && current && (
        <Editor c={current} brand={brand} list={list} onChange={change} onBrand={updateBrand} onBack={() => setView({ name: 'home' })} onDelete={() => remove(current.id)} onSettings={() => setSettings(true)} />
      )}
      {settings && <Settings brand={brand} onSave={(b) => { updateBrand(b); setSettings(false); }} onClose={() => setSettings(false)} />}
    </>
  );
}
