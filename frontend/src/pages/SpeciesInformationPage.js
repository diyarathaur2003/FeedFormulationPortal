import React, {useEffect, useState} from 'react';
import {useParams, Link} from 'react-router-dom';
import {MapContainer, TileLayer, Marker, Popup} from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png')
});

const speciesDataList = [
  {
    id: 'AtlanticSalmon',
    commonName: 'Atlantic Salmon',
    scientificName: 'Salmo Salar',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Chordata',
      'Class: Actinopterygii',
      'Order: Salmoniformes',
      'Family: Salmonidae',
      'Genus: Salmo'
    ],
    habitat: 'Freshwater Rivers, The Ocean',
    diet: 'Fed high-protein pellets containing fishmeal, fish oils and vegetable oils tailored for growth stages.',
    funFacts: [
      'The name "Atlantic Salmon" comes from their native habitat along the Atlantic Ocean.',
      'Atlantic Salmon can live up to 13-16 years, reach lengths of up to 150cm and can weigh as much as 39kg or more.',
      'They are native to rivers flowing into the North Atlantic Ocean, found in North America, Europe and introduced in places like Australia.'
    ],
    miniMap: [
      {lat: 60, lng: -5, label: 'North Atlantic- Europe'},
      {lat: 45, lng: -60, label: 'North Atlantic- Canada'}
    ]
  },
  
  {
    id: 'Barramundi',
    commonName: 'Barramundi',
    scientificName: 'Lates Calcarifer',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Chordata',
      'Class: Actinopterygii',
      'Order: Perciformes',
      'Family: Latidae',
      'Genus: Lates'
    ],
    habitat: 'Rivers, Estuaries, Coastal Waters',
    diet: 'Fed floating pellets formulated to mimic natural diet, with balanced proteins, oils, vitamins and minerals.',
    funFacts: [
      'The name "Barramundi" originates from an Aboriginal Australian language meaning "large-scaled river fish".',
      'Barramundi can live over 20 years, grow up to 1.5m long and weigh up to 50kg.',
      'They are native to Northern Australia and also found in Southeast Asia and parts of India and Sri Lanka.'
    ],
    miniMap: [
      {lat: -12, lng: 130, label: 'Northern Australia'},
      {lat: 10, lng: 100, label: 'Southeast Asia'}
    ]
  },
  
  {
    id: 'AustralianHybridAbalone',
    commonName: 'Australian Hybrid Abalone',
    scientificName: 'Haliotis Laevigata x Haliotis Rubra',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Mollusca',
      'Class: Gastropoda',
      'Order: Vetigastropoda',
      'Family: Haliotidae',
      'Genus: Haliotis'
    ],
    habitat: 'Rocky Reefs',
    diet: 'Fed formulated diets based on macroalgae or algae-based pellets rich in protein.',
    funFacts: [
      'The name "Australian Hybrid Abalone" comes from breeding greenlip abalone and blacklip abalone together in Australia.',
      'Australian Hybrid Abalone can live up to 5 years, grow to around 20cm or larger in shell size and can weigh up to 2kg or more depending on the species involved in the hybrid.',
      'They are native to Australia and are also found in the waters of southern and western Australia where they are farmed in controlled aquaculture environments.'
    ],
    miniMap: [
      {lat: -35, lng: 138, label: 'Southern Australia'},
      {lat: -30, lng: 115, label: 'Western Australia'}
    ]
  },
  
  {
    id: 'GreenlipAbalone',
    commonName: 'Greenlip Abalone',
    scientificName: 'Haliotis Laevigata',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Mollusca',
      'Class: Gastropoda',
      'Order: Vetigastropoda',
      'Family: Haliotidae',
      'Genus: Haliotis'
    ],
    habitat: 'Rocky Reefs',
    diet: 'Fed high-protein algae-based pellets.',
    funFacts: [
      'The name "Greenlip Abalone" comes from the distinctive green coloration on the edge of its shell.',
      'Greenlip Abalone can live up to 30 years, grow shells up to 15-20cm in length and can weigh around 0.5 to 1.5kg when fully grown.',
      'They are native to the southern coast of Australia and is commercially farmed, especially in Western Australia.'
    ],
    miniMap: [
      {lat: -34, lng: 135, label: 'Southern Australia'},
      {lat: -30, lng: 115, label: 'Western Australia'}
    ]
  },
  
  {
    id: 'WhitelegShrimp',
    commonName: 'Whiteleg Shrimp',
    scientificName: 'Litopenaeus Vannamei',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Arthropoda',
      'Class: Malacostraca',
      'Order: Decapoda',
      'Family: Penaeidae',
      'Genus: Litopenaeus'
    ],
    habitat: 'Coastal, Estuarine Waters',
    diet: 'Fed commercial shrimp pellets containing proteins, lipids, vitamins and minerals suitable for omnivorous diet.',
    funFacts: [
      'The name "Whiteleg Shrimp" refers to their pale-colored legs contrasting with the rest of their body.',
      'Whiteleg Shrimp typically live 1-2 years, grow to about 20cm in length and weigh between 30 to 80g.',
      'They are native to the Pacific coast of Central and South America and are now farmed worldwide including in Asia and Australia.'
    ],
    miniMap: [
      {lat: 12, lng: -90, label: 'Central America'},
      {lat: -3, lng: -80, label: 'South America'}
    ]
  },
  
  {
    id: 'BlackTigerShrimp',
    commonName: 'Black Tiger Shrimp',
    scientificName: 'Penaeus Monodon',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Arthropoda',
      'Class: Malacostraca',
      'Order: Decapoda',
      'Family: Penaeidae',
      'Genus: Penaeus'
    ],
    habitat: 'Estuaries, Coastal Waters, Mangroves',
    diet: 'Fed protein-rich commercial pellets formulated for shrimp growth.',
    funFacts: [
      'The name "Black Tiger Shrimp" comes from the black stripes across their body resembling a tiger pattern.',
      'Black Tiger Shrimp can live up to 2 years, grow to around 30cm in length and weigh up to 85g.',
      'They are native to the Indo-Pacific region, including waters of India, Southeast Asia and northern Australia.'
    ],
    miniMap: [
      {lat: 15, lng: 80, label: 'India'},
      {lat: 5, lng: 100, label: 'Southeast Asia'}
    ]
  },
  
  {
    id: 'YellowtailKingfish',
    commonName: 'Yellowtail Kingfish',
    scientificName: 'Seriola Lalandi',
    classification: [
      'Kingdom: Animalia',
      'Phylum: Chordata',
      'Class: Actinopterygii',
      'Order: Carangiformes',
      'Family: Carangidae',
      'Genus: Seriola'
    ],
    habitat: 'Rocky Reefs, Offshore Waters',
    diet: 'Fed high-protein floating or sinking pellets containing fishmeal and fish oils designed for carnivorous diet.',
    funFacts: [
      'The name "Yellowtail Kingfish" refers to their bright yellow tail fin which distinguishes them from other kingfish species.',
      'Yellowtail Kingfish can live up to 30 years, grow to over 1.8m in length and weigh up to 40kg.',
      'They are native to coastal waters around southern Australia and New Zealand, often found near reefs and rocky areas.'
    ],
    miniMap: [
      {lat: -34, lng: 138, label: 'Southern Australia'},
      {lat: -40, lng: 174, label: 'New Zealand'}
    ]
  }
];

const SpeciesInformationPage = () => {
  const {speciesId} = useParams();
  const [speciesData, setSpeciesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const foundSpecies = speciesDataList.find(s => s.id === speciesId);

    if (foundSpecies) {
      setSpeciesData(foundSpecies);
      setLoading(false);
    } else {
      setError('Species Not Found!');
      setLoading(false);
    }
  }, [speciesId]);

  if (loading) return <div>Loading species information...</div>;
  if (error) return <div style={{color: 'red'}}>{error}</div>;
  if (!speciesData) return null;

  return (
    <div style={{maxWidth: '700px', margin: '2rem auto', padding: '1rem'}}>
      <Link to="/species" style={{textDecoration: 'none', color: '#007bff'}}>
        &larr; Back to Species List
      </Link>
      
      <h1 style={{marginTop: '1rem'}}>{speciesData.commonName}</h1>
      <p><strong>Scientific Name:</strong> {speciesData.scientificName}</p>
      
      <div>
        <strong>Classification:</strong>
        <ul>
          {speciesData.classification.map((classification, idx) => (
            <li key={idx}>{classification}</li>
          ))}
        </ul>
      </div>

      <p><strong>Habitat:</strong> {speciesData.habitat}</p>
      <p><strong>Diet:</strong> {speciesData.diet}</p>
      
      <div>
        <strong>Fun Facts:</strong>
        <ul>
          {speciesData.funFacts.map((fact, idx) => (
            <li key={idx}>{fact}</li>
          ))}
        </ul>
      </div>
      
      <div style={{marginTop: '2rem'}}>
        <strong>Natural Distribution:</strong>
          {speciesData.miniMap && speciesData.miniMap.length > 0 ? (
            <MapContainer
              center={[speciesData.miniMap[0].lat, speciesData.miniMap[0].lng]}
              zoom={3}
              scrollWheelZoom={false}
              style={{height: '300px', width: '100%', borderRadius: '12px', marginTop: '1rem'}}
            >
            <TileLayer
              url="https://cartodb-basemaps-a.global.ssl.fastly.net/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>'
            />
          {speciesData.miniMap.map((point, idx) => (
            <Marker key={idx} position={[point.lat, point.lng]}>
              <Popup>{point.label}</Popup>
            </Marker>
          ))}
          </MapContainer>
          ):(<p>No Distribution Data Available!</p>)
        }
      </div>
    </div>
  );
};

export default SpeciesInformationPage;
