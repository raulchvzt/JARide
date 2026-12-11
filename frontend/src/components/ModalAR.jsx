import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import CreditoModelo from './CreditoModelo';

// <model-viewer> se carga desde /vendor solo la primera vez que alguien abre la AR.
// Usamos la versión empaquetada (trae su propio three.js) para no chocar con la del proyecto.
let promesaModelViewer = null;
function cargarModelViewer() {
  if (window.customElements?.get('model-viewer')) return Promise.resolve();
  if (!promesaModelViewer) {
    promesaModelViewer = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = '/vendor/model-viewer.min.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    }).then(() => window.customElements.whenDefined('model-viewer'));
    promesaModelViewer.catch(() => { promesaModelViewer = null; });
  }
  return promesaModelViewer;
}

const esPantallaTactil = () => window.matchMedia?.('(pointer: coarse)').matches;

const pasoEstilo = { width: 24, height: 24, flexShrink: 0, borderRadius: '50%', background: '#2a2418', color: '#f1c98a', fontWeight: 700, fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' };

export default function ModalAR({ modelo, nombre, onCerrar }) {
  const visorRef = useRef(null);
  const [listo, setListo] = useState(false);
  const [cargado, setCargado] = useState(false);
  const [puedeAR, setPuedeAR] = useState(false);
  const [error, setError] = useState('');

  // Cargar la librería
  useEffect(() => {
    let activo = true;
    cargarModelViewer()
      .then(() => activo && setListo(true))
      .catch(() => activo && setError('No se pudo cargar el visor. Revisa tu conexión e inténtalo de nuevo.'));
    return () => { activo = false; };
  }, []);

  // Escuchar cuando el modelo termina de cargar
  useEffect(() => {
    const visor = visorRef.current;
    if (!listo || !visor) return;
    const alCargar = () => { setCargado(true); setPuedeAR(Boolean(visor.canActivateAR)); };
    const alFallar = () => setError('No se pudo cargar el modelo 3D.');
    visor.addEventListener('load', alCargar);
    visor.addEventListener('error', alFallar);
    return () => {
      visor.removeEventListener('load', alCargar);
      visor.removeEventListener('error', alFallar);
    };
  }, [listo]);

  // Cerrar con Escape y bloquear el scroll de fondo
  useEffect(() => {
    const tecla = (e) => { if (e.key === 'Escape') onCerrar(); };
    window.addEventListener('keydown', tecla);
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = overflowPrevio;
    };
  }, [onCerrar]);

  const abrirAR = () => visorRef.current?.activateAR?.();
  const tactil = esPantallaTactil();

  return (
    <div
      onClick={onCerrar}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Ver ${nombre} en tu espacio`}
        onClick={(e) => e.stopPropagation()}
        style={{ position: 'relative', width: '100%', maxWidth: 880, maxHeight: '92vh', overflowY: 'auto', background: '#111113', border: '1px solid #27272a', borderRadius: 20, display: 'flex', flexWrap: 'wrap' }}
      >
        <button
          onClick={onCerrar}
          aria-label="Cerrar"
          style={{ position: 'absolute', right: 14, top: 14, zIndex: 2, width: 44, height: 44, borderRadius: '50%', background: '#1c1c1f', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' }}
        >
          ✕
        </button>

        {/* Vista previa 3D */}
        <div style={{ flex: '1 1 380px', minHeight: 340, background: 'radial-gradient(circle at 50% 60%, #22252b, #141518)', position: 'relative' }}>
          {listo && (
            <model-viewer
              ref={visorRef}
              src={modelo.src}
              alt={`Modelo 3D del ${nombre}`}
              ar=""
              ar-modes="webxr scene-viewer quick-look"
              ar-scale="fixed"
              camera-controls=""
              auto-rotate=""
              shadow-intensity="1"
              style={{ width: '100%', height: '100%', minHeight: 340, display: 'block', background: 'transparent' }}
            >
              {/* Ocultamos el botón propio de model-viewer: usamos el nuestro */}
              <span slot="ar-button" style={{ display: 'none' }} />
            </model-viewer>
          )}
          {!cargado && !error && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', fontSize: 13, pointerEvents: 'none' }}>
              Cargando modelo 3D...
            </div>
          )}
          {error && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f87171', fontSize: 14, padding: 24, textAlign: 'center' }}>
              {error}
            </div>
          )}
        </div>

        {/* Panel derecho */}
        <div style={{ flex: '1 1 300px', padding: 28, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ paddingRight: 40 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, lineHeight: 1.2 }}>Míralo en tu espacio</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: '#9ca3af', lineHeight: 1.5 }}>
              Pon el {nombre} a tamaño real con la cámara de tu celular.
            </p>
          </div>

          {puedeAR ? (
            <>
              <button
                onClick={abrirAR}
                style={{ height: 52, background: '#f1c98a', color: '#1a1407', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}
              >
                Abrir cámara
              </button>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={pasoEstilo}>1</span>Apunta la cámara al piso</li>
                <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={pasoEstilo}>2</span>Mueve el celular despacio hasta que aparezca el auto</li>
                <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={pasoEstilo}>3</span>Arrástralo para moverlo y gíralo con dos dedos</li>
              </ol>
            </>
          ) : tactil ? (
            <p style={{ margin: 0, fontSize: 14, color: '#d1d5db', lineHeight: 1.6 }}>
              {cargado
                ? 'Tu navegador no permite realidad aumentada. Ábrelo en Chrome (Android) o Safari (iPhone).'
                : 'Preparando la realidad aumentada...'}
            </p>
          ) : (
            <>
              <div style={{ alignSelf: 'center', background: '#fff', borderRadius: 14, padding: 14, lineHeight: 0 }}>
                <QRCodeSVG value={window.location.href} size={156} level="M" aria-label="Código QR para abrir este auto en el celular" />
              </div>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
                <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={pasoEstilo}>1</span>Escanea el código con tu celular</li>
                <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={pasoEstilo}>2</span>Toca “Ver en tu espacio (AR)”</li>
                <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={pasoEstilo}>3</span>Apunta al piso y coloca el auto</li>
              </ol>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>Funciona en Android con ARCore y en iPhone con Safari.</span>
            </>
          )}

          <div style={{ marginTop: 'auto' }}>
            <CreditoModelo modelo={modelo} />
          </div>
        </div>
      </div>
    </div>
  );
}
