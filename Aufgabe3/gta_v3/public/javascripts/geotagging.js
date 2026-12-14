// File origin: VS1LAB A2 (angepasst in A3)

/* eslint-disable no-unused-vars */

// This script is executed when the browser loads index.ejs.
// LocationHelper und MapManager kommen aus location-helper.js und map-manager.js.
console.log("The geoTagging script is going to start...");

/**
 * A function to retrieve the current location and update the page.
 * It is called once the page has been fully loaded.
 * Die GeoLocation API wird nur aufgerufen, wenn in den Formularfeldern
 * noch keine Koordinaten stehen (beim allerersten Seitenaufruf).
 */
function updateLocation() {
    const latitudeInput = document.getElementById("latitude");
    const longitudeInput = document.getElementById("longitude");

    let latitude = latitudeInput.value;
    let longitude = longitudeInput.value;

    const showMap = (latitude, longitude) => {
        const mapElement = document.getElementById("map");

        // Platzhalter (Bild und Text) entfernen
        document.getElementById("mapView")?.remove();
        document.querySelector("#map span")?.remove();

        // GeoTags aus dem data-tags-Attribut lesen (JSON-String -> Array)
        let taglist = [];
        try {
            taglist = JSON.parse(mapElement.dataset.tags || "[]");
        } catch (error) {
            console.error("data-tags konnte nicht gelesen werden:", error);
        }

        const mapManager = new MapManager();
        mapManager.initMap(latitude, longitude);
        mapManager.updateMarkers(latitude, longitude, taglist);
    };

    // Koordinaten kamen schon vom Server -> keine GeoLocation-Abfrage nÃ¶tig
    if (latitude && longitude) {
        showMap(latitude, longitude);
        return;
    }

    LocationHelper.findLocation((location) => {
        latitude = location.latitude;
        longitude = location.longitude;

        latitudeInput.value = latitude;
        longitudeInput.value = longitude;

        // IDs wie im HTML: discovery-latitude / discovery-longitude
        document.getElementById("discovery-latitude").value = latitude;
        document.getElementById("discovery-longitude").value = longitude;

        showMap(latitude, longitude);
    });
}

// Wait for the page to fully load its DOM content, then call updateLocation
document.addEventListener("DOMContentLoaded", () => {
    updateLocation();
});