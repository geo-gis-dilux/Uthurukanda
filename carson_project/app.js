// 1. Cesium Ion Access Token
Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJhMGU1ZDY2NS01ZGRhLTQ1OWUtYTJhYy03NzQ5NDEwNDFiNjciLCJpZCI6NDM1MjAwLCJpc3MiOiJodHRwczovL2lvbi5jZXNpdW0uY29tIiwiYXVkIjoidW5kZWZpbmVkX2RlZmF1bHQiLCJpYXQiOjE3Nzk0NTgyNzV9.9lhPQJCn71O-rV40fQe6Cm9xLkFW9ZrDdl80v-zigP0";

// 2. Create Viewer with your DEM terrain
const viewer = new Cesium.Viewer("cesiumContainer", {
  terrainProvider: await Cesium.CesiumTerrainProvider.fromIonAssetId(4825590),
  animation: false,
  timeline: false,
  baseLayerPicker: true,
  sceneModePicker: true,
  geocoder: true,
  homeButton: true
});

// 3. Improve terrain view
viewer.scene.globe.depthTestAgainstTerrain = true;
viewer.scene.globe.enableLighting = true;

// 4. Load satellite imagery
const imageryProvider = await Cesium.IonImageryProvider.fromAssetId(4825592);
viewer.imageryLayers.addImageryProvider(imageryProvider);

// 5. Helper function for GeoJSON layers
async function loadGeoJSON(assetId, clamp = true) {
  try {
    const resource = await Cesium.IonResource.fromAssetId(assetId);

    const dataSource = await Cesium.GeoJsonDataSource.load(resource, {
      clampToGround: clamp
    });

    viewer.dataSources.add(dataSource);
    return dataSource;

  } catch (error) {
    console.error("Failed to load GeoJSON asset:", assetId, error);
  }
}

// 6. Load GIS layers
await loadGeoJSON(4825050, true); // Roads
await loadGeoJSON(4825023, true); // Landuse
await loadGeoJSON(4825055, true); // Buildings
await loadGeoJSON(4825058, true); // Boundary
await loadGeoJSON(4825060, true); // Streams

// 7. Load and style cable line
async function loadCableLine() {
  const dataSource = await loadGeoJSON(4825057, false);

  if (!dataSource) return;

  dataSource.entities.values.forEach(entity => {
    if (entity.polyline) {
      entity.polyline.width = 5;
      entity.polyline.material = new Cesium.PolylineOutlineMaterialProperty({
        color: Cesium.Color.YELLOW,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2
      });
    }
  });

  viewer.flyTo(dataSource);
}

await loadCableLine();