import React, { useState, useEffect } from 'react';
import { propertyService } from '../services/propertyService';
import { PropertyStats, PropertyResponse } from '../types';
import { 
  Home, 
  DollarSign, 
  TrendingUp, 
  MapPin, 
  BarChart3, 
  Plus,
  Brain,
  Building2,
  Users,
  Star,
  Target,
  Zap
} from 'lucide-react';
import PropertyList from './PropertyList';
import PropertyForm from './PropertyForm';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const PropertyDashboard: React.FC = () => {
  const [stats, setStats] = useState<PropertyStats | null>(null);
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const canManage = hasRole('ROLE_MANAGER') || hasRole('ROLE_ADMIN');
  const [error, setError] = useState('');
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<PropertyResponse | null>(null);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await propertyService.getPropertyStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load property stats:', error);
      setError('Failed to load property statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleEditProperty = (property: PropertyResponse) => {
    setSelectedProperty(property);
    setShowPropertyForm(true);
  };

  const handleCloseForm = () => {
    setShowPropertyForm(false);
    setSelectedProperty(null);
    loadStats();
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading property insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="property-dashboard">
      {/* Header Section */}
      <div className="property-dashboard-header">
        <div className="property-dashboard-header-inner">
          <div className="property-dashboard-header-row">
            <div className="property-dashboard-brand">
              <div className="property-dashboard-brand-icon">
                <Building2 />
              </div>
              <div>
                <h1>Property Hub</h1>
                <p>Manage your real estate portfolio</p>
              </div>
            </div>
            { (hasRole('ROLE_MANAGER') || hasRole('ROLE_ADMIN')) && (
              <button
                onClick={() => navigate('/properties/new')}
                className="property-dashboard-add-button"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add Property
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="property-dashboard-content">
        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded flex items-center justify-between">
            <span>{error}</span>
            <button onClick={loadStats} className="ml-4 px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200">Retry</button>
          </div>
        )}

        {/* Stats Overview */}
        {stats && (
          <div className="property-stat-grid">
            <div className="property-stat-card">
              <div className="property-stat-icon property-stat-icon-sale">
                  <Home />
                </div>
                <div className="property-stat-copy">
                  <p>For Sale</p>
                  <strong>{stats.totalForSale}</strong>
                </div>
            </div>

            <div className="property-stat-card">
              <div className="property-stat-icon property-stat-icon-rent">
                  <Users />
                </div>
                <div className="property-stat-copy">
                  <p>For Rent</p>
                  <strong>{stats.totalForRent}</strong>
                </div>
            </div>

            <div className="property-stat-card">
              <div className="property-stat-icon property-stat-icon-sold">
                  <Star />
                </div>
                <div className="property-stat-copy">
                  <p>Sold</p>
                  <strong>{stats.totalSold}</strong>
                </div>
            </div>

            <div className="property-stat-card">
              <div className="property-stat-icon property-stat-icon-rented">
                  <BarChart3 />
                </div>
                <div className="property-stat-copy">
                  <p>Rented</p>
                  <strong>{stats.totalRented}</strong>
                </div>
            </div>
          </div>
        )}

        {/* Price Analysis */}
        {stats && (stats.averageSalePrice || stats.averageRentPrice) && (
          <div className="property-price-grid">
            <div className="property-price-card">
              <div className="property-price-heading">
                <div className="property-stat-icon property-stat-icon-sale">
                  <DollarSign />
                </div>
                <h3>Average Sale Price</h3>
              </div>
              <p className="property-price-value property-price-value-sale">
                {formatPrice(stats.averageSalePrice)}
              </p>
              <p className="property-price-caption">Based on {stats.totalForSale} properties for sale</p>
            </div>

            <div className="property-price-card">
              <div className="property-price-heading">
                <div className="property-stat-icon property-stat-icon-rent">
                  <Home />
                </div>
                <h3>Average Rent Price</h3>
              </div>
              <p className="property-price-value property-price-value-rent">
                {formatPrice(stats.averageRentPrice)}
              </p>
              <p className="property-price-caption">Based on {stats.totalForRent} properties for rent</p>
            </div>
          </div>
        )}

        {/* City Statistics */}
        {stats && stats.cityStatistics && stats.cityStatistics.length > 0 && (
          <div className="property-city-panel">
            <div className="property-section-heading">
              <div className="property-stat-icon property-stat-icon-city">
                <MapPin />
              </div>
              <h3>Properties by City</h3>
            </div>
            <div className="property-city-grid">
              {stats.cityStatistics.slice(0, 6).map(([city, count]) => (
                <div key={city} className="property-city-item">
                  <div>
                    <h4>{city}</h4>
                    <p>{count} properties</p>
                  </div>
                  <div className="property-city-icon">
                    <Building2 />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Features Section */}
        <div className="property-ai-panel">
          <div className="property-ai-heading">
            <div className="property-ai-heading-icon">
              <Brain />
            </div>
            <div>
              <h3>AI-Powered Intelligence</h3>
              <p>Advanced analytics and insights</p>
            </div>
          </div>
          <div className="property-ai-grid">
            <div className="property-ai-item">
              <div className="property-ai-item-heading">
                <div className="property-ai-item-icon">
                  <Target />
                </div>
                <h4>Property Analysis</h4>
              </div>
              <p>AI analyzes each property for market value and recommendations</p>
            </div>
            <div className="property-ai-item">
              <div className="property-ai-item-heading">
                <div className="property-ai-item-icon">
                  <TrendingUp />
                </div>
                <h4>Market Insights</h4>
              </div>
              <p>Real-time market analysis and trends for any city</p>
            </div>
            <div className="property-ai-item">
              <div className="property-ai-item-heading">
                <div className="property-ai-item-icon">
                  <Zap />
                </div>
                <h4>Lead Scoring</h4>
              </div>
              <p>AI automatically scores leads based on property interest</p>
            </div>
          </div>
        </div>

        {/* Properties List */}
        <div className="property-list-panel">
          <div className="property-list-panel-heading">
            <h3>All Properties</h3>
            { (hasRole('ROLE_MANAGER') || hasRole('ROLE_ADMIN')) && (
              <button
                onClick={() => navigate('/properties/new')}
                className="property-list-add-button"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Property
              </button>
            )}
          </div>
          <PropertyList
            onEdit={canManage ? (property) => handleEditProperty(property) : undefined}
            onDelete={hasRole('ROLE_ADMIN') ? async (property) => {
              try {
                await propertyService.deleteProperty(property.id);
                loadStats();
              } catch (e) {
                console.error('Failed to delete property', e);
                throw e;
              }
            } : undefined}
          />
        </div>

        {/* Property Form Modal */}
        {showPropertyForm && (
          <PropertyForm
            property={selectedProperty}
            onClose={handleCloseForm}
          />
        )}
      </div>
    </div>
  );
};

export default PropertyDashboard;