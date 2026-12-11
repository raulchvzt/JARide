// Autos que tienen modelo 3D. La llave es "marca modelo" en minúsculas,
// tal como se guardan en la base de datos. Agregar un auto = agregar una entrada.
export const MODELOS_3D = {
  'ford f-150 raptor r': {
    src: '/models/ford-raptor/modelo.glb',
    credito: '2024 Ford F-150 Raptor R por Ddiaz Design · CC BY-NC-SA 4.0',
    enlace: 'https://sketchfab.com/3d-models/2024-ford-f-150-raptor-r-91aedf1119724f3396dcfe87686545c1',
  },
  'lamborghini aventador svj': {
    src: '/models/lamborghini-svj/modelo.glb',
    credito: '2020 Lamborghini Aventador SVJ Roadster por Ddiaz Design · CC BY 4.0',
    enlace: 'https://sketchfab.com/3d-models/2020-lamborghini-aventador-svj-roadster-2e4e4865188748058634b0e881aa5c68',
  },
  // El 2019 amarillo del catálogo usa el modelo 2019 (991.2)
  'porsche 911 gt3 rs': {
    src: '/models/porsche911/modelo.glb',
    colorInicial: '#f5c400',
    credito: '2019 Porsche 911 (991.2) GT3 RS Weissach Package por Ddiaz Design · CC BY-NC-SA 4.0',
    enlace: 'https://sketchfab.com/3d-models/2019-porsche-911-9912-gt3-rs-weissach-package-1ab438e7fc444fedb6f1ee255f21902a',
  },
  'porsche 911 gt3 rs weissach': {
    src: '/models/porsche-gt3/modelo.glb',
    credito: '2023 Porsche 911 GT3 RS 2.7 Carrera Tribute por Ddiaz Design · CC BY-NC-SA 4.0',
    enlace: 'https://sketchfab.com/3d-models/2023-porsche-911-gt3-rs-27-carrera-tribute-992-f17a982d5d8a4d97baef4b00b51a4e9a',
  },
};

export const buscarModelo3D = (auto) =>
  MODELOS_3D[`${auto?.marca || ''} ${auto?.modelo || ''}`.trim().toLowerCase()] || null;
