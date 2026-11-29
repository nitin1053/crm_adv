import React, { useState, useEffect, useCallback } from 'react';
import { propertyService } from '../services/propertyService';
import { PropertyResponse, PropertyFilters, PropertyType, PropertyStatus } from '../types';
import { Search, Filter, MapPin, Bed, Bath, Square, Eye, Edit, Trash2, Brain, Heart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

type PropertyListProps = {
  onView?: (property: PropertyResponse) => void;
  onEdit?: (property: PropertyResponse) => void;
  onDelete?: (property: PropertyResponse) => Promise<void> | void;
};

const PropertyList: React.FC<PropertyListProps> = ({ onView, onEdit, onDelete }) => {
  const [properties, setProperties] = useState<PropertyResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<PropertyFilters>({
    page: 0,
    size: 12,
    sortBy: 'createdAt',
    sortDir: 'desc'
  });

  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Load favorites from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem('favoriteProperties');
      if (raw) setFavoriteIds(JSON.parse(raw));
    } catch {}
  }, []);

  const toggleFavorite = (id: number) => {
    setFavoriteIds(prev => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter(x => x !== id) : [...prev, id];
      try { localStorage.setItem('favoriteProperties', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  // Initialize filters/search from URL on first load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q') || '';
    const page = parseInt(params.get('page') || '0', 10);
    const size = parseInt(params.get('size') || '12', 10);
    const ptRaw = params.get('propertyType') || undefined;
    const stRaw = params.get('status') || undefined;
    const validPT = Object.values(PropertyType) as string[];
    const validST = Object.values(PropertyStatus) as string[];
    const propertyType = ptRaw && validPT.includes(ptRaw) ? (ptRaw as PropertyType) : undefined;
    const status = stRaw && validST.includes(stRaw) ? (stRaw as PropertyStatus) : undefined;
    const city = params.get('city') || undefined;
    const stateParam = params.get('state') || undefined;
    const minPrice = params.get('minPrice') ? Number(params.get('minPrice')) : undefined;
    const maxPrice = params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined;
    const minBedrooms = params.get('minBedrooms') ? Number(params.get('minBedrooms')) : undefined;
    const minBathrooms = params.get('minBathrooms') ? Number(params.get('minBathrooms')) : undefined;

    setSearchTerm(q);
    setFilters(prev => ({
      ...prev,
      page: isNaN(page) ? 0 : page,
      size: isNaN(size) ? 12 : size,
      propertyType,
      status,
      city,
      state: stateParam,
      minPrice,
      maxPrice,
      minBedrooms,
      minBathrooms
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep URL in sync with filters and search term
  useEffect(() => {
    const qs = new URLSearchParams();
    if (searchTerm) qs.set('q', searchTerm);
    if (filters.page !== undefined) qs.set('page', String(filters.page));
    if (filters.size !== undefined) qs.set('size', String(filters.size));
    if (filters.propertyType) qs.set('propertyType', filters.propertyType);
    if (filters.status) qs.set('status', filters.status);
    if (filters.city) qs.set('city', filters.city);
    if (filters.state) qs.set('state', filters.state);
    if (filters.minPrice !== undefined) qs.set('minPrice', String(filters.minPrice));
    if (filters.maxPrice !== undefined) qs.set('maxPrice', String(filters.maxPrice));
    if (filters.minBedrooms !== undefined) qs.set('minBedrooms', String(filters.minBedrooms));
    if (filters.minBathrooms !== undefined) qs.set('minBathrooms', String(filters.minBathrooms));

    navigate({ pathname: location.pathname, search: `?${qs.toString()}` }, { replace: true });
  }, [filters, searchTerm, navigate, location.pathname]);

  const loadProperties = useCallback(async () => {
    try {
      setLoading(true);
      const data = await propertyService.getProperties(filters);
      setProperties(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setError('');
    } catch (err: any) {
      setError('Failed to load properties');
      console.error('Error loading properties:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const handleSearch = async () => {
    if (searchTerm.trim()) {
      try {
        setLoading(true);
        setFilters(prev => ({ ...prev, page: 0 }));
        const data = await propertyService.searchProperties(searchTerm, 0, filters.size || 12);
        setProperties(data.content);
        setTotalPages(data.totalPages);
        setTotalElements(data.totalElements);
        setError('');
      } catch (err: any) {
        setError('Search failed');
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    } else {
      loadProperties();
    }
  };

  const handleFilterChange = (key: keyof PropertyFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 0 // Reset to first page when filters change
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleClearFilters = () => {
    setFilters({ page: 0, size: 12, sortBy: 'createdAt', sortDir: 'desc' });
    setSearchTerm('');
  };

  const getPageNumbers = () => {
    const total = totalPages;
    const current = filters.page || 0;
    const range: (number | string)[] = [];
    const delta = 2;
    const left = Math.max(0, current - delta);
    const right = Math.min(total - 1, current + delta);

    for (let i = 0; i < total; i++) {
      if (i === 0 || i === total - 1 || (i >= left && i <= right)) {
        range.push(i);
      }
    }

    const pages: (number | string)[] = [];
    let prev: number | undefined;
    for (const p of range) {
      if (typeof prev === 'number') {
        if ((p as number) - prev === 2) {
          pages.push(prev + 1);
        } else if ((p as number) - prev > 2) {
          pages.push('...');
        }
      }
      pages.push(p);
      prev = p as number;
    }

    return pages;
  };

  const formatPrice = (price: number | string | undefined) => {
    if (price === undefined || price === null) return 'N/A';
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    if (isNaN(numPrice)) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numPrice);
  };

  const formatPropertyType = (type: PropertyType) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const formatStatus = (status: PropertyStatus) => {
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getStatusColor = (status: PropertyStatus) => {
    switch (status) {
      case PropertyStatus.FOR_SALE:
        return 'bg-green-100 text-green-800';
      case PropertyStatus.FOR_RENT:
        return 'bg-blue-100 text-blue-800';
      case PropertyStatus.SOLD:
        return 'bg-gray-100 text-gray-800';
      case PropertyStatus.RENTED:
        return 'bg-purple-100 text-purple-800';
      case PropertyStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800';
      case PropertyStatus.OFF_MARKET:
        return 'bg-red-100 text-red-800';
      case PropertyStatus.COMING_SOON:
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const displayedProperties = favoritesOnly ? properties.filter(p => favoriteIds.includes(p.id)) : properties;

  if (loading && properties.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="property-list">
      <div className="property-list-heading">
        <div>
          <p className="property-eyebrow">Inventory</p>
          <h2>Properties</h2>
          <p className="property-list-subtitle">Browse, compare, and manage your real estate portfolio.</p>
        </div>
        <div className="property-result-count">
          <strong>{favoritesOnly ? displayedProperties.length : totalElements}</strong>
          <span>{favoritesOnly ? 'saved on this page' : 'total listings'}</span>
        </div>
      </div>
      <div>
        
        {/* Search and Filter Controls */}
        <div className="property-toolbar">
          <div className="property-search-row">
            <div className="property-search-input">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search properties..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="property-input"
              />
            </div>
            <button
              onClick={handleSearch}
              className="property-button property-button-primary"
            >
              Search
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`property-button property-button-secondary ${showFilters ? 'is-active' : ''}`}
            >
              <Filter size={16} />
              Filters
            </button>
            <button
              onClick={handleClearFilters}
              className="property-button property-button-ghost"
            >
              Clear
            </button>
            <button
              onClick={() => setFavoritesOnly(v => !v)}
              className={`property-button property-button-ghost ${favoritesOnly ? 'is-favorite-filter' : ''}`}
              aria-pressed={favoritesOnly}
            >
              <Heart size={16} />
              {favoritesOnly ? 'Saved only' : 'Favorites'}
            </button>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="property-filter-panel">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property Type</label>
                <select
                  value={filters.propertyType || ''}
                  onChange={(e) => handleFilterChange('propertyType', e.target.value ? (e.target.value as PropertyType) : undefined)}
                  className="property-input"
                >
                  <option value="">All Types</option>
                  {Object.values(PropertyType)
                    .filter((v) => typeof v === 'string')
                    .map(type => (
                      <option key={type as string} value={type as string}>{formatPropertyType(type as PropertyType)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value ? (e.target.value as PropertyStatus) : undefined)}
                  className="property-input"
                >
                  <option value="">All Status</option>
                  {Object.values(PropertyStatus)
                    .filter((v) => typeof v === 'string')
                    .map(status => (
                      <option key={status as string} value={status as string}>{formatStatus(status as PropertyStatus)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
                <input
                  type="number"
                  placeholder="Min Price"
                  value={filters.minPrice || ''}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
                  className="property-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
                <input
                  type="number"
                  placeholder="Max Price"
                  value={filters.maxPrice || ''}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
                  className="property-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Bedrooms</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Min Bedrooms"
                  value={filters.minBedrooms || ''}
                  onChange={(e) => handleFilterChange('minBedrooms', e.target.value ? Number(e.target.value) : undefined)}
                  className="property-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Bathrooms</label>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  placeholder="Min Bathrooms"
                  value={filters.minBathrooms || ''}
                  onChange={(e) => handleFilterChange('minBathrooms', e.target.value ? Number(e.target.value) : undefined)}
                  className="property-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  placeholder="City"
                  value={filters.city || ''}
                  onChange={(e) => handleFilterChange('city', e.target.value || undefined)}
                  className="property-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  placeholder="State"
                  value={filters.state || ''}
                  onChange={(e) => handleFilterChange('state', e.target.value || undefined)}
                  className="property-input"
                />
              </div>
            </div>
          )}
        </div>

        {/* Results Summary */}
        <div className="property-results-meta">
          Showing {favoritesOnly ? displayedProperties.length : properties.length} of {totalElements} properties
        </div>
      </div>

      {error && (
        <div className="property-error">
          <span>{error}</span>
          <button onClick={loadProperties} className="ml-4 px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200">Retry</button>
        </div>
      )}

      {/* Properties Grid */}
      <div className="property-grid">
        {displayedProperties.map((property) => (
          <article key={property.id} className="property-card">
            {/* Property Image */}
            <div
              className="property-card-image"
              onClick={() => (onView ? onView(property) : navigate(`/properties/${property.id}`))}
            >
              {property.imageUrl ? (
                <img
                  src={property.imageUrl}
                  alt={property.title || "Property image"}
                  className="property-card-image-content"
                />
              ) : (
                <div className="property-image-placeholder">
                  <Square size={48} />
                </div>
              )}
              
              {/* Status Badge */}
              <div className="absolute top-2 left-2">
                <span className={`property-status ${getStatusColor(property.status)}`}>
                  {formatStatus(property.status)}
                </span>
              </div>

              {/* AI Lead Score */}
              {property.aiLeadScore && property.aiLeadScore >= 70 && (
                <div className="absolute top-2 right-2">
                  <span className="property-ai-badge">
                    <Brain size={12} />
                    {property.aiLeadScore}
                  </span>
                </div>
              )}

              {/* Favorite Toggle */}
              <button
                onClick={(e) => { e.stopPropagation(); toggleFavorite(property.id); }}
                aria-label="Toggle favorite"
                className={`property-favorite ${favoriteIds.includes(property.id) ? 'is-saved' : ''}`}
                title="Favorite"
              >
                <Heart size={16} className={favoriteIds.includes(property.id) ? 'text-red-600' : 'text-gray-300'} />
              </button>
            </div>

            {/* Property Details */}
            <div className="property-card-body">
              <h3
                className="property-card-title"
                onClick={() => (onView ? onView(property) : navigate(`/properties/${property.id}`))}
              >
                {property.title}
              </h3>
              
              <div className="property-card-location">
                <MapPin size={14} className="mr-1" />
                <span>{property.city}, {property.state}</span>
              </div>

              <div className="property-card-facts">
                <div>
                  <Bed size={14} className="mr-1" />
                  <span className="mr-3">{property.bedrooms}</span>
                  <Bath size={14} className="mr-1" />
                  <span className="mr-3">{property.bathrooms}</span>
                  <Square size={14} className="mr-1" />
                  <span>{property.squareFeet ? property.squareFeet.toLocaleString() : '—'} sq ft</span>
                </div>
              </div>

              <div className="property-card-price-row">
                <div className="property-card-price">
                  {formatPrice(property.price)}
                </div>
                <div className="property-card-type">
                  {formatPropertyType(property.propertyType)}
                </div>
              </div>

              {/* AI Insights */}
              {property.aiEstimatedValue && (
                <div className="property-ai-value">
                  <div>AI estimated value</div>
                  <strong>{formatPrice(property.aiEstimatedValue)}</strong>
                </div>
              )}

              {/* Action Buttons */}
              <div className="property-card-actions">
                <button
                  onClick={() => (onView ? onView(property) : navigate(`/properties/${property.id}`))}
                  aria-label="View property"
                  className="property-button property-button-primary property-view-button"
                >
                  <Eye size={14} />
                  View
                </button>
                <button
                  onClick={() => onEdit?.(property)}
                  aria-label="Edit property"
                  title="Edit"
                  className="property-icon-button"
                >
                  <Edit size={14} />
                </button>
                <button
                  onClick={async () => {
                    if (!onDelete) return;
                    const ok = window.confirm('Delete this property? This action cannot be undone.');
                    if (!ok) return;
                    try {
                      await onDelete(property);
                      await loadProperties();
                    } catch (e) {
                      setError('Failed to delete property');
                    }
                  }}
                  aria-label="Delete property"
                  title="Delete"
                  className="property-icon-button property-delete-button"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="property-pagination">
          <div className="property-pagination-controls">
            <button
              onClick={() => handlePageChange((filters.page || 0) - 1)}
              disabled={(filters.page || 0) === 0}
              className="property-page-button"
            >
              Previous
            </button>

            {getPageNumbers().map((item, idx) => {
              if (item === '...') {
                return (
                  <span key={`ellipsis-${idx}`} className="property-page-ellipsis">...</span>
                );
              }
              const page = item as number;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`property-page-button ${
                    (filters.page || 0) === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {page + 1}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange((filters.page || 0) + 1)}
              disabled={(filters.page || 0) >= totalPages - 1}
              className="property-page-button"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {displayedProperties.length === 0 && !loading && (
        <div className="property-empty-state">
          <Square size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
          <p className="text-gray-500">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
};

export default PropertyList;
