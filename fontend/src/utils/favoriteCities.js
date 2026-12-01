const FAVORITES_STORAGE_KEY = "weather-favorite-cities";

function normalizeFavorite(city) {
  if (typeof city === "string") {
    const name = city.trim();
    return name
      ? {
          name,
          address: "",
          country: "",
          latitude: null,
          longitude: null,
          source: "",
        }
      : null;
  }

  if (!city || typeof city.name !== "string" || !city.name.trim()) {
    return null;
  }

  return {
    name: city.name.trim(),
    address: typeof city.address === "string" ? city.address : "",
    country: typeof city.country === "string" ? city.country : "",
    latitude: Number.isFinite(city.latitude) ? city.latitude : null,
    longitude: Number.isFinite(city.longitude) ? city.longitude : null,
    source: typeof city.source === "string" ? city.source : "",
  };
}

function sameFavorite(left, right) {
  const leftHasCoordinates =
    Number.isFinite(left.latitude) && Number.isFinite(left.longitude);
  const rightHasCoordinates =
    Number.isFinite(right.latitude) && Number.isFinite(right.longitude);

  if (leftHasCoordinates && rightHasCoordinates) {
    return (
      Math.abs(left.latitude - right.latitude) < 0.00001
      && Math.abs(left.longitude - right.longitude) < 0.00001
    );
  }

  return left.name.toLocaleLowerCase() === right.name.toLocaleLowerCase();
}

export function getFavoriteCities() {
  const savedCities = localStorage.getItem(FAVORITES_STORAGE_KEY);

  if (!savedCities) {
    return [];
  }

  const parsedCities = JSON.parse(savedCities);

  if (!Array.isArray(parsedCities)) {
    return [];
  }

  return parsedCities.reduce((favorites, city) => {
    const normalized = normalizeFavorite(city);
    if (normalized && !favorites.some((favorite) => sameFavorite(favorite, normalized))) {
      favorites.push(normalized);
    }

    return favorites;
  }, []);
}

export function toggleFavoriteCity(city, currentCities) {
  const normalizedCity = normalizeFavorite(city);
  if (!normalizedCity) {
    return currentCities;
  }

  const isSaved = currentCities.some((favorite) => {
    const normalizedFavorite = normalizeFavorite(favorite);
    return normalizedFavorite
      ? sameFavorite(normalizedFavorite, normalizedCity)
      : false;
  });
  const updatedCities = isSaved
    ? currentCities.filter(
        (favorite) => {
          const normalizedFavorite = normalizeFavorite(favorite);
          return normalizedFavorite
            ? !sameFavorite(normalizedFavorite, normalizedCity)
            : false;
        },
      )
    : [normalizedCity, ...currentCities];

  localStorage.setItem(
    FAVORITES_STORAGE_KEY,
    JSON.stringify(updatedCities),
  );

  return updatedCities;
}

export function isFavoriteCity(favorites, city) {
  const normalizedCity = normalizeFavorite(city);
  return normalizedCity && favorites.some((favorite) => {
    const normalizedFavorite = normalizeFavorite(favorite);
    return normalizedFavorite
      ? sameFavorite(normalizedFavorite, normalizedCity)
      : false;
  });
}

export function favoriteCityKey(city) {
  const favorite = normalizeFavorite(city);
  if (!favorite) {
    return "";
  }

  if (Number.isFinite(favorite.latitude) && Number.isFinite(favorite.longitude)) {
    return `${favorite.latitude.toFixed(5)},${favorite.longitude.toFixed(5)}`;
  }

  return favorite.name.toLocaleLowerCase();
}
