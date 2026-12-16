import React, { useEffect, useState } from "react";
import { APIProvider, Map, Marker, useMapsLibrary } from "@vis.gl/react-google-maps";
import { PropTypes } from "prop-types";

const mapStyles = {
  width: "100%",
  height: "100%"
};

// Looks up the merchant address and shows it on the map.
const MerchantMap = ({ merchant }) => {
  const geocoding = useMapsLibrary("geocoding");
  const [position, setPosition] = useState(null);
  const address = merchant && merchant.address
    ? merchant.address.address + merchant.address.city
    : "";

  useEffect(() => {
    if (!geocoding || !address) {
      return;
    }
    const geocoder = new geocoding.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === geocoding.GeocoderStatus.OK) {
        setPosition({
          lat: results[0].geometry.location.lat(),
          lng: results[0].geometry.location.lng()
        });
      }
    });
  }, [geocoding, address]);

  if (!position) {
    return null;
  }

  return (
    <Map defaultZoom={10} defaultCenter={position} style={mapStyles}>
      <Marker
        position={position}
        icon={{
          url: `${process.env.PUBLIC_URL + "/assets/img/icon-img/2.png"}`
        }}
        animation={window.google.maps.Animation.BOUNCE}
      />
    </Map>
  );
};

const LocationMap = ({ merchant }) => {
  return (
    <APIProvider apiKey={window._env_.APP_MAP_API_KEY}>
      <MerchantMap merchant={merchant} />
    </APIProvider>
  );
};

LocationMap.propTypes = {
  merchant: PropTypes.object
};

export default LocationMap;
