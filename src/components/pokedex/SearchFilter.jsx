import { capitalize } from '../../utils/pokemonUtils';

const SearchFilter = ({ search, selectedType, onSearchChange, onTypeChange, types }) => {
  return (
    <div className="pixel-border bg-white p-4 rounded-xl mb-6">
      <div className="md:flex items-center justify-between space-y-4 md:space-y-0">
        {/* Search input */}
        <div className="relative w-full md:w-1/2">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          </div>
          <input
            type="text"
            className="pokemon-input pl-10 w-full"
            placeholder="Search by name or ID..."
            value={search}
            onChange={onSearchChange}
          />
        </div>
        
        {/* Type filter */}
        <div className="relative w-full md:w-1/3">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          </div>
          <select
            className="pokemon-input pl-10 w-full appearance-none cursor-pointer"
            value={selectedType}
            onChange={onTypeChange}
          >
            <option value="">All Types</option>
            {types.map((type) => (
              <option key={type} value={type}>
                {capitalize(type)}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <div className="border-l-8 border-l-transparent border-t-8 border-t-gray-800 border-r-8 border-r-transparent"></div>
          </div>
        </div>
      </div>
      
      {/* Active filters display */}
      {(search || selectedType) && (
        <div className="mt-4 flex items-center text-sm">
          <span className="mr-2">Active filters:</span>
          <div className="flex flex-wrap gap-2">
            {search && (
              <span className="bg-gray-200 px-2 py-1 rounded-lg flex items-center">
                Search: {search}
                <button
                  className="ml-1 text-gray-600 hover:text-gray-800"
                  onClick={() => onSearchChange({ target: { value: '' } })}
                >
                  ×
                </button>
              </span>
            )}
            {selectedType && (
              <span
                className={`px-2 py-1 rounded-lg flex items-center text-white type-${selectedType}`}
              >
                Type: {capitalize(selectedType)}
                <button
                  className="ml-1 text-white hover:text-gray-200"
                  onClick={() => onTypeChange({ target: { value: '' } })}
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchFilter;