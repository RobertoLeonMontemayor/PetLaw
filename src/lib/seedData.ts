import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

const INITIAL_REFUGIOS = [
  {
    nombre: 'Asociación Protectora De Animales De Nuevo Laredo, A.C.',
    direccion: 'Lago de Catemaco 5356, Río Bravo, 88274 Nuevo Laredo, Tamps.',
    telefono: '867-712-1033',
    latitud: 27.4645,
    longitud: -99.5421,
    paypal_link: 'https://paypal.me/protectoranld',
    acepta_voluntarios: true,
    acepta_donaciones: true,
    usuario_id: 'seed'
  },
  {
    nombre: 'Laredo Animal Protective Society',
    direccion: '2500 Gonzalez St, Laredo, TX 78040, Estados Unidos',
    telefono: '+1 956-724-8364',
    latitud: 27.5152,
    longitud: -99.4958,
    paypal_link: 'https://www.petadoptlaredo.org/donate',
    acepta_voluntarios: true,
    acepta_donaciones: true,
    usuario_id: 'seed'
  },
  {
    nombre: 'Petco Nuevo Laredo',
    direccion: 'Av. Reforma 4400, Campestre, 88280 Nuevo Laredo, Tamps.',
    telefono: '867-714-4400',
    latitud: 27.4682,
    longitud: -99.5123,
    paypal_link: 'https://www.petco.com/shop/en/petcostore/c/donations',
    acepta_voluntarios: false,
    acepta_donaciones: true,
    usuario_id: 'seed'
  },
  {
    nombre: 'Veterinaria Viveros',
    direccion: 'C. 20 de Noviembre 2501, Viveros, 88240 Nuevo Laredo, Tamps.',
    telefono: '867-712-4545',
    latitud: 27.4856,
    longitud: -99.5034,
    paypal_link: '',
    acepta_voluntarios: true,
    acepta_donaciones: false,
    usuario_id: 'seed'
  },
  {
    nombre: 'Clínica y Farmacia Veterinaria Reforma',
    direccion: 'Av. Reforma 5601, Infonavit Fundadores, 88275 Nuevo Laredo, Tamps.',
    telefono: '867-715-5601',
    latitud: 27.4521,
    longitud: -99.5156,
    paypal_link: '',
    acepta_voluntarios: false,
    acepta_donaciones: false,
    usuario_id: 'seed'
  }
];

const INITIAL_ARTICULOS = [
  {
    titulo: "¿Cómo denunciar maltrato animal en Nuevo Laredo?",
    categoria: "Legal",
    contenido: "Para realizar una denuncia formal en Nuevo Laredo, puedes acudir a la Dirección de Medio Ambiente o Propaem. Es vital contar con evidencia fotográfica o en video, la dirección exacta del suceso y, de ser posible, el nombre del infractor. En PetLaw, tu reporte en el mapa ayuda a visibilizar la zona, pero la denuncia legal es el paso definitivo para la justicia.",
    imagen: "https://picsum.photos/seed/legal/800/600",
    autor: "Equipo PetLaw",
    fecha: new Date()
  },
  {
    titulo: "Cuidados básicos para cachorros rescatados",
    categoria: "Cuidado",
    contenido: "Si acabas de rescatar a un cachorro, lo primero es una revisión veterinaria. Mantén al animal en un lugar cálido, evita bañarlo de inmediato si está muy débil y ofrécele agua fresca. La alimentación debe ser gradual y específica para su edad. Recuerda que la paciencia es clave en su proceso de adaptación.",
    imagen: "https://picsum.photos/seed/puppy/800/600",
    autor: "Dra. García",
    fecha: new Date()
  },
  {
    titulo: "La importancia de la esterilización",
    categoria: "Salud",
    contenido: "Esterilizar no solo previene la sobrepoblación, sino que reduce el riesgo de enfermedades graves como tumores y problemas de comportamiento. En Nuevo Laredo existen campañas constantes que facilitan este procedimiento a bajo costo o de forma gratuita.",
    imagen: "https://picsum.photos/seed/health/800/600",
    autor: "Refugio Huellitas",
    fecha: new Date()
  }
];

const INITIAL_CAMPANAS = [
  {
    titulo: "Gran Campaña de Vacunación Antirrábica",
    tipo: "Vacunación",
    descripcion: "Campaña gratuita para perros y gatos. Requisito: llevar a su mascota con correa o en transportadora.",
    fecha: new Date(Date.now() + 86400000 * 7), // En 7 días
    ubicacion: "Plaza Hidalgo, Centro",
    organizador: "Gobierno Municipal",
    costo: "Gratis"
  },
  {
    titulo: "Jornada de Esterilización a Bajo Costo",
    tipo: "Esterilización",
    descripcion: "Cupo limitado. Registro previo necesario. Incluye medicamentos post-operatorios.",
    fecha: new Date(Date.now() + 86400000 * 14), // En 14 días
    ubicacion: "Centro Comunitario Viveros",
    organizador: "Asociación Protectora NLD",
    costo: "$350 MXN"
  }
];

const INITIAL_REPORTES = [
  {
    tipo_incidente: 'Maltrato',
    calle: 'Av. Reforma 123',
    colonia: 'Centro',
    estado_animal: 'Perro encadenado bajo el sol sin agua.',
    latitud: 27.4862,
    longitud: -99.5123,
    estatus: 'Pendiente',
    fecha_reporte: new Date(),
    usuario_id: 'seed'
  },
  {
    tipo_incidente: 'Herido/Muerto',
    calle: 'Calle 20 de Noviembre',
    colonia: 'Viveros',
    estado_animal: 'Gatito atropellado en la orilla de la calle.',
    latitud: 27.4856,
    longitud: -99.5034,
    estatus: 'En Revisión',
    fecha_reporte: new Date(),
    usuario_id: 'seed'
  },
  {
    tipo_incidente: 'Perdido/Abandonado',
    calle: 'Av. Guerrero 4500',
    colonia: 'Juárez',
    estado_animal: 'Cachorro abandonado en una caja de cartón.',
    latitud: 27.4912,
    longitud: -99.5156,
    estatus: 'Pendiente',
    fecha_reporte: new Date(),
    usuario_id: 'seed'
  },
  {
    tipo_incidente: 'Maltrato',
    calle: 'Calle Venezuela 2200',
    colonia: 'San Rafael',
    estado_animal: 'Caballo de carga en muy malas condiciones físicas.',
    latitud: 27.4789,
    longitud: -99.5234,
    estatus: 'Atendido',
    fecha_reporte: new Date(),
    usuario_id: 'seed'
  }
];

const INITIAL_PERDIDOS = [
  {
    tipo: 'Perdido',
    nombre: 'Max',
    especie: 'Perro',
    descripcion: 'Golden Retriever con collar azul, muy amigable.',
    ubicacion: 'Col. Campestre',
    contacto: '867-123-4567',
    latitud: 27.4682,
    longitud: -99.5123,
    fecha: new Date(),
    usuario_id: 'seed'
  },
  {
    tipo: 'Encontrado',
    nombre: 'Blanquita',
    especie: 'Gato',
    descripcion: 'Gato blanco con manchas negras, muy dócil, parece de casa.',
    ubicacion: 'Col. Madero',
    contacto: '867-987-6543',
    latitud: 27.4752,
    longitud: -99.5012,
    fecha: new Date(),
    usuario_id: 'seed'
  },
  {
    tipo: 'Perdido',
    nombre: 'Luna',
    especie: 'Perro',
    descripcion: 'Husky siberiano ojos azules, se escapó por la mañana.',
    ubicacion: 'Col. Viveros',
    contacto: '867-555-0199',
    latitud: 27.4845,
    longitud: -99.5056,
    fecha: new Date(),
    usuario_id: 'seed'
  },
  {
    tipo: 'Encontrado',
    nombre: 'Milo',
    especie: 'Perro',
    descripcion: 'Pug color arena, encontrado cerca del parque.',
    ubicacion: 'Col. Jardín',
    contacto: '867-444-0288',
    latitud: 27.4712,
    longitud: -99.5189,
    fecha: new Date(),
    usuario_id: 'seed'
  }
];

export async function seedData(force = false) {
  // Helper to clear ONLY seed documents
  const clearSeedDocuments = async (name: string) => {
    const snap = await getDocs(collection(db, name));
    for (const d of snap.docs) {
      // Only delete if it belongs to 'seed' or doesn't have a usuario_id (for old refugios)
      if (d.data().usuario_id === 'seed' || !d.data().usuario_id) {
        await deleteDoc(doc(db, name, d.id));
      }
    }
  };

  // Seed Refugios
  const refugiosSnap = await getDocs(collection(db, 'refugios'));
  if (refugiosSnap.empty || force) {
    if (force) await clearSeedDocuments('refugios');
    for (const item of INITIAL_REFUGIOS) {
      await addDoc(collection(db, 'refugios'), item);
    }
  }

  // Seed Reportes
  const reportesSnap = await getDocs(collection(db, 'reportes'));
  if (reportesSnap.empty || force) {
    if (force) await clearSeedDocuments('reportes');
    for (const item of INITIAL_REPORTES) {
      await addDoc(collection(db, 'reportes'), item);
    }
  }

  // Seed Perdidos
  const perdidosSnap = await getDocs(collection(db, 'perdidos'));
  if (perdidosSnap.empty || force) {
    if (force) await clearSeedDocuments('perdidos');
    for (const item of INITIAL_PERDIDOS) {
      await addDoc(collection(db, 'perdidos'), item);
    }
  }

  // Seed Articulos
  const articulosSnap = await getDocs(collection(db, 'articulos'));
  if (articulosSnap.empty) {
    for (const item of INITIAL_ARTICULOS) {
      await addDoc(collection(db, 'articulos'), item);
    }
  }

  // Seed Campanas
  const campanasSnap = await getDocs(collection(db, 'campanas'));
  if (campanasSnap.empty) {
    for (const item of INITIAL_CAMPANAS) {
      await addDoc(collection(db, 'campanas'), item);
    }
  }
}
