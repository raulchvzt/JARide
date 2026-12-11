// Crédito del autor del modelo 3D (lo pide su licencia Creative Commons)
export default function CreditoModelo({ modelo }) {
  return (
    <p style={{ fontSize: 11, color: '#6b7280', margin: '8px 0 0' }}>
      Modelo 3D:{' '}
      <a href={modelo.enlace} target="_blank" rel="noopener noreferrer" style={{ color: '#9ca3af' }}>
        {modelo.credito}
      </a>
    </p>
  );
}
