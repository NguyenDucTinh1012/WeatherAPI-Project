
import { Search } from "lucide-react";

function SearchBar({ city, setCity, onSearch, loading }) {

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
                placeholder="Nhập tên thành phố..."
                value={city}
                onChange={(event) => setCity(event.target.value)}
            />

            <button type="submit" disabled={loading}>
                {loading ? "Đang tìm..." : "Tìm kiếm"}
            </button>
        </form>
    );
}

export default SearchBar;
