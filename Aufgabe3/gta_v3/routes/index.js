// File origin: VS1LAB A3

const express = require('express');
const router = express.Router();

const GeoTag = require('../models/geotag');
const GeoTagStore = require('../models/geotag-store');
const GeoTagExamples = require('../models/geotag-examples');

// Der Store lebt solange der Server läuft (In-Memory).
const store = new GeoTagStore();

// Beispieldaten einlesen. Annahme: GeoTagExamples.tagList liefert
// Einträge der Form [name, latitude, longitude, hashtag].
GeoTagExamples.tagList.forEach(([name, latitude, longitude, hashtag]) => {
  store.addGeoTag(new GeoTag(latitude, longitude, name, hashtag));
});

/**
 * Liest die Koordinaten aus dem Request-Body und prüft, ob sie gültige Zahlen sind.
 */
function readCoordinates(body) {
  const latitude = parseFloat(body.latitude);
  const longitude = parseFloat(body.longitude);
  return {
    latitude,
    longitude,
    valid: Number.isFinite(latitude) && Number.isFinite(longitude),
  };
}

/**
 * Route '/' für die Einstiegsseite.
 * Noch keine Koordinaten bekannt -> der Client ermittelt sie selbst.
 */
router.get('/', (req, res) => {
  res.render('index', { taglist: [] });
});

/**
 * Route '/tagging' (POST): speichert einen neuen GeoTag.
 * Body: latitude, longitude, name, hashtag
 * Antwort: Seite mit den GeoTags im Umkreis der Koordinaten.
 */
router.post('/tagging', (req, res) => {
  const { latitude, longitude, valid } = readCoordinates(req.body);
  if (!valid) {
    return res.redirect('/');
  }

  store.addGeoTag(new GeoTag(latitude, longitude, req.body.name, req.body.hashtag));

  res.render('index', {
    taglist: store.getNearbyGeoTags(latitude, longitude),
    latitude,
    longitude,
  });
});

/**
 * Route '/discovery' (POST): sucht GeoTags im Umkreis, optional mit Suchbegriff.
 * Body: latitude, longitude, searchterm
 */
router.post('/discovery', (req, res) => {
  const { latitude, longitude, valid } = readCoordinates(req.body);
  if (!valid) {
    return res.redirect('/');
  }

  res.render('index', {
    taglist: store.searchNearbyGeoTags(latitude, longitude, undefined, req.body.searchterm),
    latitude,
    longitude,
    searchterm: req.body.searchterm,
  });
});

module.exports = router;