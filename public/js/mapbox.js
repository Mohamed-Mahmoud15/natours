export const displayMap = (locations) => {
  // creates the map, passing your access token to associate it with your Mapbox account, and setting the container, initial center, and zoom level
  const map = new mapboxgl.Map({
    accessToken:
      "pk.eyJ1IjoibW9oYW1lZDUxMDE1MjYiLCJhIjoiY214d3oyczcxMDIzbjMwc2dzbDkzY2l3eiJ9.1S3JQqCFd-fb1qmJK5Ei4g",
    container: "map", // container ID
    style: "mapbox://styles/mohamed5101526/c24wlr25k0ykasjfy2ig7e85a",
    scrollZoom: false,
  });

  const bounds = new mapboxgl.LngLatBounds();

  locations.forEach((loc) => {
    //create a marker
    const el = document.createElement("div");
    el.className = "marker";
    //add maker
    new mapboxgl.Marker({
      element: el,
      anchor: "bottom",
    })
      .setLngLat(loc.coordinates)
      .addTo(map);

    //add a popup
    new mapboxgl.Popup({
      offset: 30,
    })
      .setLngLat(loc.coordinates)
      .setHTML(`<p>Day ${loc.day}: ${loc.description}</p>`)
      .addTo(map);
    //Extend the map bounds to include the current location
    bounds.extend(loc.coordinates);
  });

  map.fitBounds(bounds, {
    padding: {
      top: 200,
      bottom: 150,
      left: 200,
      right: 100,
    },
  });
};
