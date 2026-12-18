import { useEffect } from 'react';
import { Marker, useMap, useMapEvents } from 'react-leaflet';

export default function MapController({ guessPosition, setGuessPosition, canGuess, fitLocations }) {
    const map = useMap();

    useMapEvents({
        click(e) {
            if (canGuess && setGuessPosition) {
                setGuessPosition(e.latlng);
            }
        }
    });

    useEffect(() => {
        const container = map.getContainer();
        const resizeObserver = new ResizeObserver(() => {
            map.invalidateSize();
        });

        resizeObserver.observe(container);

        return () => {
            resizeObserver.disconnect();
        };
    }, [map]);

    useEffect(() => {
        if (fitLocations && fitLocations.length > 0) {
            map.fitBounds(fitLocations, { padding: [50, 50], maxZoom: 18 });
        }
    }, [map, fitLocations]);

    return guessPosition ? <Marker position={guessPosition} /> : null;
}