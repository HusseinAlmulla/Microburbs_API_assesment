let allProperties = []; // Store all properties for filtering
let currentSort = 'price-desc';
let currentFilters = {};

const search = async () => {
    const suburb = document.getElementById('suburb').value;
    const type = document.getElementById('propertyType').value;
    if (!suburb) return alert('Enter suburb name');

    const btn = document.getElementById('searchBtn');
    btn.disabled = true;
    btn.textContent = 'Searching...';

    try {
        const params = new URLSearchParams({suburb, property_type: type});
        const response = await fetch(`/api/search?${params}`);
        
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        allProperties = data.data?.results || [];
        
        // Apply initial sorting and display
        applySortingAndFilters();
        
    } catch (error) {
        alert(`Search failed: ${error.message}`);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Search Properties';
    }
};

function applySortingAndFilters() {
    let filteredProperties = [...allProperties];
    
    // Apply filters
    if (currentFilters.minPrice) {
        filteredProperties = filteredProperties.filter(p => p.price >= currentFilters.minPrice);
    }
    if (currentFilters.maxPrice) {
        filteredProperties = filteredProperties.filter(p => p.price <= currentFilters.maxPrice);
    }
    if (currentFilters.minBedrooms) {
        filteredProperties = filteredProperties.filter(p => p.attributes?.bedrooms >= currentFilters.minBedrooms);
    }
    if (currentFilters.minBathrooms) {
        filteredProperties = filteredProperties.filter(p => p.attributes?.bathrooms >= currentFilters.minBathrooms);
    }
    if (currentFilters.propertyType) {
        filteredProperties = filteredProperties.filter(p => 
            p.property_type?.toLowerCase() === currentFilters.propertyType.toLowerCase()
        );
    }
    
    // Apply sorting
    filteredProperties.sort((a, b) => {
        switch(currentSort) {
            case 'price-asc':
                return (a.price || 0) - (b.price || 0);
            case 'price-desc':
                return (b.price || 0) - (a.price || 0);
            case 'bedrooms-desc':
                return (b.attributes?.bedrooms || 0) - (a.attributes?.bedrooms || 0);
            case 'bedrooms-asc':
                return (a.attributes?.bedrooms || 0) - (b.attributes?.bedrooms || 0);
            case 'bathrooms-desc':
                return (b.attributes?.bathrooms || 0) - (a.attributes?.bathrooms || 0);
            case 'bathrooms-asc':
                return (a.attributes?.bathrooms || 0) - (b.attributes?.bathrooms || 0);
            default:
                return 0;
        }
    });
    
    displayProperties(filteredProperties);
}

function displayProperties(properties) {
    document.getElementById('propertiesCount').textContent = `${properties.length} properties`;
    
    document.getElementById('propertiesGrid').innerHTML = properties.map(p => `
        <div class="property-card" onclick="viewPropertyDetails(${JSON.stringify(p).replace(/"/g, '&quot;')})">
            <h3>${p.address?.street}, ${p.address?.sal}</h3>
            <div class="price">$${p.price?.toLocaleString() || 'N/A'}</div>
            <div>${p.attributes?.bedrooms || '-'} beds • ${p.attributes?.bathrooms || '-'} baths • ${p.attributes?.garage_spaces || '0'} cars</div>
            <div class="property-type">${p.property_type} • ${p.listing_date || 'N/A'}</div>
        </div>
    `).join('') || '<div>No properties found</div>';
}

// Sorting functions
function sortByPriceDesc() { currentSort = 'price-desc'; applySortingAndFilters(); }
function sortByPriceAsc() { currentSort = 'price-asc'; applySortingAndFilters(); }
function sortByBedroomsDesc() { currentSort = 'bedrooms-desc'; applySortingAndFilters(); }
function sortByBedroomsAsc() { currentSort = 'bedrooms-asc'; applySortingAndFilters(); }
function sortByBathroomsDesc() { currentSort = 'bathrooms-desc'; applySortingAndFilters(); }
function sortByBathroomsAsc() { currentSort = 'bathrooms-asc'; applySortingAndFilters(); }

// Filter functions
function applyFilters() {
    currentFilters = {
        minPrice: document.getElementById('minPrice')?.value ? parseInt(document.getElementById('minPrice').value) : null,
        maxPrice: document.getElementById('maxPrice')?.value ? parseInt(document.getElementById('maxPrice').value) : null,
        minBedrooms: document.getElementById('minBedrooms')?.value ? parseInt(document.getElementById('minBedrooms').value) : null,
        minBathrooms: document.getElementById('minBathrooms')?.value ? parseInt(document.getElementById('minBathrooms').value) : null,
    };
    applySortingAndFilters();
}

function clearFilters() {
    document.getElementById('minPrice').value = '';
    document.getElementById('maxPrice').value = '';
    document.getElementById('minBedrooms').value = '';
    document.getElementById('minBathrooms').value = '';
    currentFilters = {};
    applySortingAndFilters();
}

function viewPropertyDetails(property) {
    const propertyData = encodeURIComponent(JSON.stringify(property));
    window.location.href = `/property/details?data=${propertyData}`;
}

// Event listeners
document.getElementById('searchBtn').onclick = search;
document.getElementById('suburb').onkeypress = e => e.key === 'Enter' && search();

document.querySelectorAll('.example-tag').forEach(tag => {
    tag.onclick = () => {
        document.getElementById('suburb').value = tag.dataset.suburb;
        document.getElementById('propertyType').value = tag.dataset.type;
        search();
    };
});