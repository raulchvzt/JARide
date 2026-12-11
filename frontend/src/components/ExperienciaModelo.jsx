import { lazy, Suspense, useState } from 'react';
import { buscarModelo3D } from '../data/modelos3d';
import CreditoModelo from './CreditoModelo';

const Car3DViewer = lazy(() => import('./Car3DViewer'));
const ModalAR = lazy(() => import('./ModalAR'));

const IconoCubo = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f1c98a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2 3 7v10l9 5 9-5V7z" />
    <path d="m3 7 9 5 9-5M12 12v10" />
  </svg>
);

const IconoAR = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
    <path d="m12 7-5 3v4l5 3 5-3v-4z" />
  </svg>
);

// Tarjeta "Míralo en 3D / en tu cochera". Solo aparece si el auto tiene modelo,
// y el modelo no se descarga hasta que el usuario toca un botón.
export default function ExperienciaModelo({ auto }) {
  const modelo = buscarModelo3D(auto);
  const [ver3D, setVer3D] = useState(false);
  const [verAR, setVerAR] = useState(false);

  if (!modelo) return null;

  const nombre = `${auto.marca} ${auto.modelo}`;

  return (
    <div style={{ marginBottom: 44 }}>
      <div style={{ border: '1px solid #3a3220', background: '#17140d', borderRadius: 16, padding: 18, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flex: '1 1 260px' }}>
          <div style={{ width: 46, height: 46, flexShrink: 0, borderRadius: 12, background: '#2a2418', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IconoCubo />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>Míralo en 3D o en tu cochera</div>
            <div style={{ fontSize: 13, color: '#9ca3af', marginTop: 3, lineHeight: 1.45 }}>
              Gíralo, cámbiale el color o ponlo a tamaño real con la cámara de tu celular.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: '1 1 260px', justifyContent: 'flex-end' }}>
          <button
            onClick={() => setVer3D(!ver3D)}
            aria-expanded={ver3D}
            style={{ flex: '1 1 120px', height: 48, background: '#141414', border: '1px solid #3a3220', borderRadius: 12, color: '#f1c98a', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
          >
            {ver3D ? 'Ocultar 3D' : 'Ver en 3D'}
          </button>
          <button
            onClick={() => setVerAR(true)}
            style={{ flex: '1 1 160px', height: 48, background: '#f1c98a', border: 'none', borderRadius: 12, color: '#1a1407', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <IconoAR /> Ver en tu espacio (AR)
          </button>
        </div>
      </div>

      {ver3D && (
        <div style={{ marginTop: 16 }}>
          <Suspense fallback={<div style={{ height: 400, borderRadius: 12, background: '#111' }} />}>
            <Car3DViewer modelUrl={modelo.src} colorInicial={modelo.colorInicial} />
          </Suspense>
          <CreditoModelo modelo={modelo} />
        </div>
      )}

      {verAR && (
        <Suspense fallback={null}>
          <ModalAR modelo={modelo} nombre={nombre} onCerrar={() => setVerAR(false)} />
        </Suspense>
      )}
    </div>
  );
}
