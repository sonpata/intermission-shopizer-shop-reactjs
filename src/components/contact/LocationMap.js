import React, { useEffect, useState } from "react";
import { PropTypes } from "prop-types";
import { APIProvider, Map, Marker, useMapsLibrary } from "@vis.gl/react-google-maps";

const mapStyles = {
  width: "100%",
  height: "100%"
};

// Geocodes the merchant address and shows it with a bouncing marker.
const MerchantMap = ({ merchant }) => {
  const geocoding = useMapsLibrary("geocoding");
  const [position, setPosition] = useState(null);

  useEffect(() => {
    if (!geocoding || !merchant || !merchant.address) return;
    const address = merchant.address.address + merchant.address.city;
    new geocoding.Geocoder().geocode({ address }, (results, status) => {
      if (status === "OK" && results.length > 0) {
        setPosition(results[0].geometry.location.toJSON());
      }
    });
  }, [geocoding, merchant]);

  if (!position) {
    return <div />;
  }
  return (
    <Map style={mapStyles} defaultZoom={10} defaultCenter={position}>
      <Marker
        position={position}
        icon={{ url: process.env.PUBLIC_URL + "/assets/img/icon-img/2.png" }}
        animation={window.google.maps.Animation.BOUNCE}
      />
    </Map>
  );
};

const LocationMap = ({ merchant }) => (
  <APIProvider apiKey={window._env_.APP_MAP_API_KEY}>
    <MerchantMap merchant={merchant} />
  </APIProvider>
);

LocationMap.propTypes = {
  merchant: PropTypes.object
};

export default LocationMap;
