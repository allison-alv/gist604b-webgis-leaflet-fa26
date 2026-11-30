// map.js
// Loads OSM data and displays restaurants, cycleways, and city boundary using Leaflet

// ============================================
// Step 1: Initialize the map
// ============================================

// Create a Leaflet map in the "map" div
// setView([lat, lon], zoom)
const map = L.map('map').setView([33.4484, -112.0740], 12);
const districtPane = map.createPane('districtPane');
districtPane.style.zIndex = '350';
const bikewaysPane = map.createPane('bikewaysPane');
bikewaysPane.style.zIndex = '420';
const pointsPane = map.createPane('pointsPane');
pointsPane.style.zIndex = '450';


// ============================================
// Step 2: Add a basemap
// ============================================

// Tile layer provides the visual background
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);


// ============================================
// Step 3: Add/Customize controls
// ============================================

// Move zoom buttons (default = topleft)
map.zoomControl.setPosition('topright');

// Add a scale bar
L.control.scale().addTo(map);


// ============================================
// Step 4: Create layer groups
// ============================================

// Layer groups allow toggling layers on/off
const lineLayer = L.layerGroup().addTo(map);
const pointLayer = L.layerGroup().addTo(map);
const polygonLayer = L.layerGroup().addTo(map);


// UI control to toggle layers
L.control.layers(null, {
  'Council Districts': polygonLayer,
  'Bikeways': lineLayer,
  'Libraries': pointLayer
}).addTo(map);



// ============================================
// Step 5: Load point data (Libraries)
// ============================================
fetch('data/Libraries.geojson')
  .then(res => res.json())
  .then(data => {L.geoJSON(data, {

      // Style points as circle markers
      pointToLayer: function(feature, latlng) {
        return L.circleMarker(latlng, {
          pane: 'pointsPane',
          radius: 10,
          fillColor: '#d90283',
          color: '#ffffff',
          weight: 1,
          fillOpacity: 0.75
        });
      },

      // Add popups
      onEachFeature: function(feature, layer) {
        const name = feature.properties.PlaceName || 'Library';
        const address = feature.properties.AddressFull || 'Address unavailable';
        layer.bindPopup(`<strong>${name}</strong><br> <strong>Address:</strong> ${address}`);
      }

    }).addTo(pointLayer);

  })
  .catch(err => console.error('Error loading libraries:', err));



// ============================================
// Step 6: Load line data (Bikeways)
// ============================================
fetch('data/STR_Bikeways.geojson')
  .then(res => res.json())
  .then(data => {L.geoJSON(data, {

      pane: 'bikewaysPane',

      // Style lines
      style: function(feature) {
        return {
          color: '#1b9e77',
          weight: 4,
          dashArray: '3, 6',
          lineCap: 'round'
        };
      },
      // Add popups
      onEachFeature: function(feature, layer) {
        layer.bindPopup(`<strong>Bikeway</strong>`);
      }
    }).addTo(lineLayer);

  })
  .catch(err => console.error('Error loading bikeways:', err));



// ============================================
// Step 7: Load polygon data (Boundary)
// ============================================

const districtColors = {
  '1': '#e41a1c',
  '2': '#377eb8',
  '3': '#4daf4a',
  '4': '#984ea3',
  '5': '#ff7f00',
  '6': '#a65628',
  '7': '#f781bf',
  '8': '#17becf'
};

fetch('data/Council_District.geojson')
  .then(res => res.json())
  .then(data => {

    // Add polygon and immediately fit to its bounds
map.fitBounds(
  L.geoJSON(data, {
  pane: 'districtPane',
    style: function(feature) {
      return {
        color: '#000000',
        weight: 2,
        fillColor: districtColors[feature.properties.DISTRICT] || '#999999',
        fillOpacity: 0.4
      };
    },
    onEachFeature: function(feature, layer) {
      const district = feature.properties.DISTRICT || 'Unknown';
      layer.bindPopup(`<strong>Council District:</strong> ${district}`);
    }
  })
  .addTo(polygonLayer)
  .getBounds()
  );
  })
  .catch(err => console.error('Error loading boundary:', err));