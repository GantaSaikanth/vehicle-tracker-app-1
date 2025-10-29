// src/VehicleMap.jsx (Snippet)
import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet'
import { Icon } from 'leaflet'
import L from 'leaflet'

import Controls from './components/Controls'

import "leaflet/dist/leaflet.css"
import "./VehicleMaps.css"

// Define the shape of the data
const INITIAL_CENTER = [17.385044, 78.486671];

function VehicleMaps() {
    const [routeData, setRouteData] = useState([]);
    const fullRouteCoords = routeData.map(p => [p.lat, p.lng]);

    useEffect(() => {
        const loadData = async () => {
            try {
                // Fetching from the public directory
                const response = await fetch('./dummy-route.json');
                const data = await response.json();

                // Transform data into Leaflet/React-Leaflet format: [lat, lng]
                setRouteData(data.route.map(p => ({
                    lat: p.latitude,
                    lng: p.longitude,
                    timestamp: p.timestamp
                })));

            } catch (error) {
                console.error("Error loading route data:", error);
            }
        };
        loadData();
    }, []); // Empty dependency array runs once on mount

    const locationImage = new Icon({
        iconUrl: require("./image/placeholder.png") ,
        iconSize: [24, 24]
    })

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (isPlaying && routeData.length > 0 && currentIndex < routeData.length - 1) {
            intervalRef.current = setInterval(() => {
                setCurrentIndex(prevIndex => prevIndex + 1);
            }, 2000); // Update every 2 seconds (2000ms)
        }

        // Cleanup function to clear the interval when component unmounts or state changes
        return () => clearInterval(intervalRef.current);
    }, [isPlaying, currentIndex, routeData]);

    const currentPosition = routeData[currentIndex] || routeData[0];

    // Handlers
    const togglePlay = () => setIsPlaying(!isPlaying);
    const resetSimulation = () => {
        setIsPlaying(false);
        setCurrentIndex(0);
    };

    const vehicleIcon = L.divIcon({
    className: 'text-2xl',
    html: '<span class="text-red-600">🚗</span>',
    iconSize: [30, 30]
});


    return (
        <div className='relative w-full h-screen'>
        
        <MapContainer center={INITIAL_CENTER} zoom={13} className="leaflet-container">
            <TileLayer
            attribution='&copy; <a href="[http://osm.org/copyright](http://osm.org/copyright)">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routeData.length > 0 && (
            <Polyline
                pathOptions={{ color: 'red', weight: 3, opacity: 0.5 }}
                positions={fullRouteCoords}
            />
        )}

        {fullRouteCoords.map(each => (
            <Marker key={each} position={each} icon={locationImage}>
            </Marker>
        ))}

        {routeData.length > 0 && (<>
        <Polyline
    pathOptions={{ color: 'red', weight: 5, opacity: 0.8 }}
    positions={routeData.slice(0, currentIndex + 1).map(p => [p.lat, p.lng])}
/>
<Marker
    position={[currentPosition.lat, currentPosition.lng]}
    icon={vehicleIcon}
/>
</>)}        

        </MapContainer>
        
        {routeData.length > 0 && <Controls resetSimulation={resetSimulation} currentIndex={currentIndex} currentPosition={currentPosition} routeData={routeData} isPlaying={isPlaying} togglePlay={togglePlay} />}

        </div>
    )
}

export default VehicleMaps