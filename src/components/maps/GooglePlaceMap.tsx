'use client';

import React, { useEffect, useRef, useState } from 'react';
import { importLibrary, setOptions } from '@googlemaps/js-api-loader';
import { COMPANY_DETAILS } from '@/config/company';
import { Navigation, Search, ExternalLink } from 'lucide-react';

export interface PlaceSelectionResult {
    id?: string;
    name?: string;
    address?: string;
    lat?: number;
    lng?: number;
}

interface GooglePlaceMapProps {
    className?: string;
    placeId?: string;
    center?: { lat: number; lng: number };
    zoom?: number;
    showSearch?: boolean;
    onPlaceSelected?: (result: PlaceSelectionResult) => void;
}

export default function GooglePlaceMap({
    className = '',
    placeId = COMPANY_DETAILS.location.placeId,
    center = { lat: COMPANY_DETAILS.location.lat, lng: COMPANY_DETAILS.location.lng },
    zoom = 16,
    showSearch = true,
    onPlaceSelected,
}: GooglePlaceMapProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const onPlaceSelectedRef = useRef(onPlaceSelected);
    onPlaceSelectedRef.current = onPlaceSelected;

    const [hasApiKey, setHasApiKey] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState<PlaceSelectionResult>({
        id: placeId,
        name: COMPANY_DETAILS.name,
        address: COMPANY_DETAILS.location.address,
        lat: center.lat,
        lng: center.lng,
    });

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
    const centerLat = center.lat;
    const centerLng = center.lng;

    useEffect(() => {
        if (!apiKey) {
            setHasApiKey(false);
            return;
        }

        setHasApiKey(true);
        setOptions({ key: apiKey, v: 'weekly' });

        Promise.all([
            importLibrary('maps') as Promise<google.maps.MapsLibrary>,
            importLibrary('marker') as Promise<google.maps.MarkerLibrary>,
            importLibrary('places') as Promise<google.maps.PlacesLibrary>,
        ])
            .then(async ([{ Map, InfoWindow }, { AdvancedMarkerElement }, placesLib]) => {
                if (!mapContainerRef.current) return;

                const map = new Map(mapContainerRef.current, {
                    center: { lat: centerLat, lng: centerLng },
                    zoom,
                    mapId: 'MOTOFIT_CYBER_MAP_V1',
                    clickableIcons: false,
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: true,
                    styles: [
                        { elementType: 'geometry', stylers: [{ color: '#0d0d0d' }] },
                        { elementType: 'labels.text.stroke', stylers: [{ color: '#000000' }] },
                        { elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
                        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1f1f1f' }] },
                        { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#2d2d2d' }] },
                        { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#ff5e1a' }] },
                        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#051622' }] },
                    ],
                });

                const createInfoWindowContent = (data: PlaceSelectionResult) => {
                    const name = (data.name || COMPANY_DETAILS.name).replace(/</g, '&lt;');
                    const addr = (data.address || COMPANY_DETAILS.location.address).replace(/</g, '&lt;');
                    const id = (data.id || placeId).replace(/</g, '&lt;');
                    return `
                        <div style="background:#0a0a0a;color:#fff;padding:12px 14px;border-radius:10px;font-family:sans-serif;max-width:280px;border:1px solid #ff5e1a;">
                            <div style="font-weight:700;font-size:14px;color:#ff5e1a;margin-bottom:4px;">${name}</div>
                            <div style="font-size:12px;color:#d1d5db;line-height:1.4;margin-bottom:6px;">${addr}</div>
                            <div style="font-size:10px;color:#00d1ff;font-family:monospace;">Place ID: ${id}</div>
                        </div>
                    `;
                };

                const infoWindow = new InfoWindow({
                    content: createInfoWindowContent({
                        id: placeId,
                        name: COMPANY_DETAILS.name,
                        address: COMPANY_DETAILS.location.address,
                    }),
                });

                const marker = new AdvancedMarkerElement({
                    map,
                    position: { lat: centerLat, lng: centerLng },
                    title: COMPANY_DETAILS.name,
                    gmpClickable: true,
                });

                marker.addListener('gmp-click', () => {
                    infoWindow.open({ map, anchor: marker });
                });

                if (searchInputRef.current && placesLib.Autocomplete) {
                    const autocomplete = new placesLib.Autocomplete(searchInputRef.current, {
                        fields: ['place_id', 'name', 'formatted_address', 'geometry'],
                        componentRestrictions: { country: 'in' },
                    });
                    autocomplete.bindTo('bounds', map);
                    autocomplete.addListener('place_changed', () => {
                        const place = autocomplete.getPlace();
                        if (!place.geometry || !place.geometry.location) return;

                        if (place.geometry.viewport) map.fitBounds(place.geometry.viewport);
                        else {
                            map.setCenter(place.geometry.location);
                            map.setZoom(17);
                        }

                        const newLoc = {
                            lat: place.geometry.location.lat(),
                            lng: place.geometry.location.lng(),
                        };
                        marker.position = newLoc;

                        const result: PlaceSelectionResult = {
                            id: place.place_id,
                            name: place.name || 'Selected Location',
                            address: place.formatted_address || '',
                            lat: newLoc.lat,
                            lng: newLoc.lng,
                        };
                        setSelectedPlace(result);
                        infoWindow.setContent(createInfoWindowContent(result));
                        infoWindow.open({ map, anchor: marker });
                        onPlaceSelectedRef.current?.(result);
                    });
                }
            })
            .catch((err) => {
                console.warn('[GooglePlaceMap] Map load fallback:', err);
                setHasApiKey(false);
            });
    }, [apiKey, placeId, zoom, centerLat, centerLng]);

    return (
        <div className={`relative w-full rounded-2xl overflow-hidden border border-[#222] bg-[#080808] ${className}`}>
            {showSearch && hasApiKey && (
                <div className="absolute top-3 left-3 right-3 z-10 flex gap-2">
                    <div className="relative flex-1 group">
                        <label htmlFor="place-search-input" className="sr-only">
                            Search pickup address in Ahmedabad
                        </label>
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#ff5e1a] transition-colors" size={16} />
                        <input
                            id="place-search-input"
                            ref={searchInputRef}
                            type="text"
                            aria-label="Search location or pickup address in Ahmedabad"
                            placeholder="Search pickup address in Ahmedabad"
                            className="w-full bg-[#0d0d0d]/95 backdrop-blur-md border border-[#333] rounded-xl py-2.5 pl-10 pr-4 text-xs font-mono text-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5e1a] focus-visible:border-[#ff5e1a]"
                            defaultValue=""
                        />
                    </div>
                </div>
            )}

            {hasApiKey ? (
                <div ref={mapContainerRef} className="w-full h-full min-h-[380px]" />
            ) : (
                <div className="relative w-full h-full min-h-[420px] flex flex-col">
                    <iframe
                        title="MotoFit 2 Workshop Location on Google Maps"
                        src="https://maps.google.com/maps?q=MotoFit%202%20Bike%20Service%20Centre%2C%20Shop%20No%209%2C%20Kirtan%20Complex%2C%20Nigam%20Nagar%2C%20Chandkheda%2C%20Ahmedabad&t=&z=16&ie=UTF8&iwloc=&output=embed"
                        className="w-full flex-1 min-h-[360px] border-0 filter contrast-125 brightness-90 hover:filter-none transition-[filter] duration-300"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                    />

                    <div className="p-4 bg-[#0a0a0a] border-t border-[#222] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-[#ff5e1a] shrink-0" aria-hidden="true" />
                            <span className="text-[#00d1ff] truncate">Place ID: {selectedPlace.id || placeId}</span>
                        </div>
                        <a
                            href={COMPANY_DETAILS.location.mapsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-[#ff5e1a] text-black font-bold text-xs hover:bg-[#ff7a42] transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <Navigation size={14} />
                            <span>Get Directions</span>
                            <ExternalLink size={12} />
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}
