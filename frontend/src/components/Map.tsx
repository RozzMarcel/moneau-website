import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Search } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapProps {
  address: string;
  onLocationSelect?: (lat: number, lng: number) => void;
  projectId?: string;
}

function Map({ address, onLocationSelect, projectId }: MapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchAddress, setSearchAddress] = useState(address);
  const mapId = `map-${projectId || 'default'}`;

  useEffect(() => {
    setSearchAddress(address);
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    }
    initializeMap();
  }, [projectId]);

  const initializeMap = () => {
    if (!mapRef.current) {
      // Fix Leaflet default markers
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });

      mapRef.current = L.map(mapId).setView([43.7384, 7.4246], 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapRef.current);

      if (address) {
        geocodeAddress(address);
      }
    }
  };

  const geocodeAddress = async (addressToGeocode: string) => {
    if (!addressToGeocode || !mapRef.current) return;

    setIsLoading(true);
    setError(null);

    try {
      const cleanAddress = addressToGeocode.trim();
      
      // Monaco-specific address preprocessing
      const monacoKeywords = ['monaco', 'monte carlo', 'fontvieille', 'la condamine', 'monaco-ville'];
      const hasMonacoKeyword = monacoKeywords.some(keyword => 
        cleanAddress.toLowerCase().includes(keyword.toLowerCase())
      );
      
      // If no Monaco keyword is present, append Monaco
      const searchAddress = hasMonacoKeyword ? cleanAddress : `${cleanAddress}, Monaco`;
      
      // Enhanced Monaco geocoding with multiple strategies - prioritize exact matches
      const geocodeUrls = [
        // Primary: Monaco-specific search with country code and exact match priority
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchAddress)}&countrycodes=mc&limit=3&addressdetails=1&bounded=1&viewbox=7.409,43.745,7.439,43.725`,
        // Secondary: Try with specific Monaco districts
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanAddress + ', Monaco-Ville, Monaco')}&countrycodes=mc&limit=3&addressdetails=1`,
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanAddress + ', Monte Carlo, Monaco')}&countrycodes=mc&limit=3&addressdetails=1`,
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanAddress + ', Fontvieille, Monaco')}&countrycodes=mc&limit=3&addressdetails=1`,
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cleanAddress + ', La Condamine, Monaco')}&countrycodes=mc&limit=3&addressdetails=1`,
        // Tertiary: Broader Monaco search
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchAddress)}&limit=5&addressdetails=1`,
        // Final fallback: Monaco center
        `https://nominatim.openstreetmap.org/search?format=json&q=Monaco&countrycodes=mc&limit=1&addressdetails=1`
      ];

      let bestResult = null;
      let bestScore = 0;
      
      // Try each geocoding strategy
      for (const url of geocodeUrls) {
        try {
          const response = await fetch(url);
          const results = await response.json();
          
          if (results && results.length > 0) {
            // Score and filter Monaco results
            const scoredResults = results.map(result => {
              let score = 0;
              const displayName = result.display_name?.toLowerCase() || '';
              const address = result.address || {};
              
              // Prioritize Monaco country
              if (address.country_code === 'mc' || address.country === 'Monaco') score += 100;
              
              // Bonus for exact address matches
              if (displayName.includes(cleanAddress.toLowerCase())) score += 50;
              
              // Bonus for Monaco districts
              if (displayName.includes('monaco-ville')) score += 30;
              if (displayName.includes('monte carlo')) score += 30;
              if (displayName.includes('fontvieille')) score += 25;
              if (displayName.includes('la condamine')) score += 25;
              
              // Penalty for non-Monaco results
              if (!displayName.includes('monaco')) score -= 50;
              
              return { ...result, score };
            });
            
            const monacoResults = scoredResults.filter(result => 
              result.display_name?.toLowerCase().includes('monaco') ||
              result.address?.country_code === 'mc' ||
              result.address?.country === 'Monaco' ||
              result.score > 50
            );
            
            // Sort by score and take the best
            monacoResults.sort((a, b) => (b.score || 0) - (a.score || 0));
            
            if (monacoResults.length > 0 && (monacoResults[0].score || 0) > bestScore) {
              bestResult = monacoResults[0];
              bestScore = monacoResults[0].score || 0;
              break;
            }
          }
        } catch (fetchError) {
          console.warn('Geocoding attempt failed:', fetchError);
          continue;
        }
      }

      if (bestResult) {
        const { lat, lon } = bestResult;
        const latNum = parseFloat(lat);
        const lonNum = parseFloat(lon);

        if (isNaN(latNum) || isNaN(lonNum)) {
          throw new Error('Invalid coordinates received');
        }

        // Use higher zoom for Monaco addresses since it's a small country
        mapRef.current.setView([latNum, lonNum], 18);

        // Remove existing markers
        if (markerRef.current) {
          markerRef.current.remove();
        }
        if (circleRef.current) {
          circleRef.current.remove();
        }

        // Add new marker and circle
        markerRef.current = L.marker([latNum, lonNum])
          .addTo(mapRef.current)
          .bindPopup(bestResult.display_name || addressToGeocode);
          
        circleRef.current = L.circle([latNum, lonNum], {
          color: '#996D45',
          fillColor: '#996D45',
          fillOpacity: 0.1,
          radius: 50 // Smaller radius for Monaco's dense urban environment
        }).addTo(mapRef.current);

        if (onLocationSelect) {
          onLocationSelect(latNum, lonNum);
        }

        setError(null);
      } else {
        setError('Address not found in Monaco. Try:\n• Full street address with number\n• Building name (e.g., "Casino de Monte-Carlo")\n• District + street (e.g., "Avenue des Beaux-Arts, Monaco-Ville")\n• Famous locations (e.g., "Place du Casino", "Port Hercule")');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Error finding location. Please check your internet connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (address !== searchAddress) {
      setSearchAddress(address);
      geocodeAddress(address);
    }
  }, [address]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    geocodeAddress(searchAddress);
  };

  return (
    <div className="bg-gray-900 p-6">
      <h2 className="text-xl font-bold mb-6 flex items-center text-white">
        <Navigation className="h-5 w-5 mr-2 text-monaco-bronze" />
        Project Location
      </h2>
      
      <div className="space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchAddress}
              onChange={(e) => setSearchAddress(e.target.value)}
              placeholder="Try: Place du Casino, Monaco or Avenue des Beaux-Arts, Monaco"
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border-gray-700 text-white rounded-lg focus:ring-2 focus:ring-monaco-bronze focus:border-monaco-bronze placeholder-gray-500"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-500" />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 bg-monaco-bronze text-white rounded-lg hover:bg-monaco-bronze-light transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="flex items-center space-x-2 text-gray-400">
          <MapPin className="h-5 w-5" />
          <span>{address || 'No address specified'}</span>
        </div>
        
        {error && (
          <div className="text-red-400 text-sm whitespace-pre-line bg-red-500/10 p-3 rounded-lg border border-red-500/20">
            {error}
          </div>
        )}

        <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-gray-800">
          {isLoading && (
            <div className="absolute inset-0 bg-gray-900/80 flex items-center justify-center z-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-monaco-bronze"></div>
            </div>
          )}
          <div id={mapId} className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}

export default Map;