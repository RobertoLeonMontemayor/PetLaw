import React, { useEffect, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Home, AlertTriangle, PawPrint, Heart } from 'lucide-react';
import { cn } from '@/src/lib/utils';

// Fix for default marker icons in Leaflet + React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const createCustomIcon = (color: string, IconComponent: any) => {
  const iconHtml = renderToStaticMarkup(
    <div className="relative flex items-center justify-center">
      <div className={cn("absolute w-10 h-10 opacity-20 rounded-full animate-pulse", color)}></div>
      <div className={cn("relative w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white", color)}>
        <IconComponent size={16} />
      </div>
      <div className={cn("absolute -bottom-1 w-2 h-2 rotate-45 border-r-2 border-b-2 border-white shadow-sm", color)}></div>
    </div>
  );

  return L.divIcon({
    html: iconHtml,
    className: 'custom-marker-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
};

const shelterIcon = createCustomIcon('bg-blue-600', Home);
const reportIcon = createCustomIcon('bg-red-600', AlertTriangle);
const lostIcon = createCustomIcon('bg-orange-600', PawPrint);
const foundIcon = createCustomIcon('bg-green-600', Heart);

interface Location {
  id: string;
  nombre?: string;
  tipo_incidente?: string;
  latitud: number;
  longitud: number;
  tipo: 'refugio' | 'reporte' | 'perdido' | 'encontrado';
  direccion?: string;
  estatus?: string;
  contacto?: string;
  ubicacion?: string;
}

export default function InteractiveMap() {
  const [locations, setLocations] = useState<Location[]>([]);
  const center: [number, number] = [27.476295, -99.513218]; // Nuevo Laredo

  useEffect(() => {
    const unsubs: (() => void)[] = [];

    // Helper to update state correctly
    const updateLocations = (newItems: Location[], type: Location['tipo'] | 'sos') => {
      setLocations(prev => {
        const filtered = type === 'sos' 
          ? prev.filter(l => l.tipo !== 'perdido' && l.tipo !== 'encontrado')
          : prev.filter(l => l.tipo !== type);
        return [...filtered, ...newItems];
      });
    };

    // Listen for shelters
    unsubs.push(onSnapshot(collection(db, 'refugios'), (snap) => {
      const shelters = snap.docs
        .filter(doc => doc.data().latitud && doc.data().longitud)
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          tipo: 'refugio' as const
        })) as Location[];
      updateLocations(shelters, 'refugio');
    }));

    // Listen for reports
    unsubs.push(onSnapshot(collection(db, 'reportes'), (snap) => {
      const reports = snap.docs
        .filter(doc => doc.data().latitud && doc.data().longitud)
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          tipo: 'reporte' as const
        })) as Location[];
      updateLocations(reports, 'reporte');
    }));

    // Listen for lost/found pets
    unsubs.push(onSnapshot(collection(db, 'perdidos'), (snap) => {
      const perdidos = snap.docs
        .filter(doc => doc.data().latitud && doc.data().longitud)
        .map(doc => ({
          id: doc.id,
          ...doc.data(),
          tipo: (doc.data().tipo === 'Perdido' ? 'perdido' : 'encontrado') as any
        })) as Location[];
      updateLocations(perdidos, 'sos');
    }));

    return () => unsubs.forEach(unsub => unsub());
  }, []);

  const getIcon = (tipo: Location['tipo']) => {
    switch (tipo) {
      case 'refugio': return shelterIcon;
      case 'reporte': return reportIcon;
      case 'perdido': return lostIcon;
      case 'encontrado': return foundIcon;
      default: return reportIcon;
    }
  };

  return (
    <div className="h-[600px] w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white dark:border-gray-800 relative">
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {locations.map((loc) => (
          <Marker
            key={loc.id}
            position={[loc.latitud, loc.longitud]}
            icon={getIcon(loc.tipo)}
          >
            <Popup>
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-lg flex items-center gap-2 dark:text-gray-900">
                  {loc.tipo === 'refugio' && <Home size={16} className="text-blue-600" />}
                  {loc.tipo === 'reporte' && <AlertTriangle size={16} className="text-red-600" />}
                  {(loc.tipo === 'perdido' || loc.tipo === 'encontrado') && <PawPrint size={16} className="text-orange-600" />}
                  {loc.nombre || loc.tipo_incidente || (loc.tipo === 'perdido' ? 'Mascota Perdida' : 'Mascota Encontrada')}
                </h3>
                
                <p className="text-sm text-gray-600 mt-1">
                  {loc.direccion || loc.ubicacion || `Estatus: ${loc.estatus}`}
                </p>

                {loc.contacto && (
                  <p className="text-xs font-bold text-red-600 mt-2">
                    Contacto: {loc.contacto}
                  </p>
                )}

                {loc.tipo === 'reporte' && (
                  <div className={cn(
                    "mt-2 text-xs font-semibold px-2 py-1 rounded-full inline-block",
                    loc.estatus === 'Pendiente' ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
                  )}>
                    {loc.estatus}
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="absolute bottom-6 left-6 z-[1000] bg-white/90 dark:bg-gray-900/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-800 space-y-3">
        <div className="flex items-center gap-3 text-sm font-medium dark:text-white">
          <div className="w-8 h-8 bg-blue-600 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white">
            <Home size={14} />
          </div>
          <span>Refugios / Protectoras</span>
        </div>
        <div className="flex items-center gap-3 text-sm font-medium dark:text-white">
          <div className="w-8 h-8 bg-red-600 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white">
            <AlertTriangle size={14} />
          </div>
          <span>Reportes de Maltrato</span>
        </div>
        <div className="flex items-center gap-3 text-sm font-medium dark:text-white">
          <div className="w-8 h-8 bg-orange-600 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white">
            <PawPrint size={14} />
          </div>
          <span>Mascotas Perdidas</span>
        </div>
        <div className="flex items-center gap-3 text-sm font-medium dark:text-white">
          <div className="w-8 h-8 bg-green-600 rounded-full border-2 border-white shadow-sm flex items-center justify-center text-white">
            <Heart size={14} />
          </div>
          <span>Mascotas Encontradas</span>
        </div>
      </div>
    </div>
  );
}
