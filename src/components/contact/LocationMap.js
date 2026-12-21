import React, { useEffect, useState } from "react";
import { APIProvider, Map, Marker, useMapsLibrary } from "@vis.gl/react-google-maps";
import { PropTypes } from "prop-types";

const mapStyles = {
  width: "100%",
  height: "100%"
};

// Geocodes the merchant address, then shows a map centred on it.
const GeocodedMap = ({ merchant }) => {
  const geocodingLib = useMapsLibrary("geocoding");
  const [position, setPosition] = useState(null);

  useEffect(() => {
    if (!geocodingLib) return;
    const geocoder = new geocodingLib.Geocoder();
    const address = merchant.address.address + merchant.address.city;
    geocoder.geocode({ address }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const location = results[0].geometry.location;
        setPosition({ lat: location.lat(), lng: location.lng() });
      }
    });
  }, [geocodingLib, merchant]);

  if (!position) return null;
  return (
    <div style={mapStyles}>
      <Map style={mapStyles} defaultZoom={10} defaultCenter={position}>
        <Marker
          position={position}
          icon={{
            url: `${process.env.PUBLIC_URL + "/assets/img/icon-img/2.png"}`
          }}
          animation={window.google.maps.Animation.BOUNCE}
        />
      </Map>
    </div>
  );
};

const FooterMap = ({ merchant }) => {
  const apiKey = window._env_.APP_MAP_API_KEY;
  // without a key the Maps script is not loaded at all
  if (!apiKey) return null;
  return (
    <div>
      <APIProvider apiKey={apiKey}>
        <GeocodedMap merchant={merchant} />
      </APIProvider>
    </div>
  );
};

FooterMap.propTypes = {
  merchant: PropTypes.object
};

export default FooterMap;
