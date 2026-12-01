
import { MapPin, Search } from "lucide-react";

function SearchBar({
    city,
    setCity,
    onSearch,
    onLocate,
    loading,
}) {
    const handleSubmit = (event) => {
        event.preventDefault();

        if (!city.trim()) {
            return;
        }

        onSearch(city.trim());
    };

    return (
        <form className="search-bar" onSubmit={handleSubmit}>
            <Search size={21} />

            <input
                type="text"
                placeholder="Thôn/tổ dân phố, xã/phường, tỉnh/thành phố..."
                aria-label="Tìm địa điểm"
                value={city}
                onChange={(event) => {
                    setCity(event.target.value);
                }}
            />

            <button type="submit" disabled={loading}>
                {loading ? "Đang tìm..." : "Tìm kiếm"}
            </button>
            {onLocate && (
                <button
                    className="location-button"
                    type="button"
                    onClick={onLocate}
                    disabled={loading}
                >
                    <MapPin size={17} />
                    Vị trí của tôi
                </button>
            )}
        </form>
    );
}

export default SearchBar;
