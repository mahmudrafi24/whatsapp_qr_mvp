import { useState, useEffect, useCallback } from 'react';
import { getRestaurants } from '../services/restaurant.service';

export function useRestaurant() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurantState] = useState(null);
  const [loading, setLoading] = useState(true);

  const setSelectedRestaurant = useCallback((restaurant) => {
    setSelectedRestaurantState(restaurant);
    if (restaurant) {
      localStorage.setItem('selectedRestaurantId', restaurant._id);
    } else {
      localStorage.removeItem('selectedRestaurantId');
    }
  }, []);

  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getRestaurants();
      const list = data.restaurants || data || [];
      setRestaurants(list);

      if (list.length > 0) {
        const savedId = localStorage.getItem('selectedRestaurantId');
        const saved = list.find((r) => r._id === savedId);
        setSelectedRestaurant(saved || list[0]);
      } else {
        setSelectedRestaurant(null);
      }
    } catch (error) {
      console.error('Failed to fetch restaurants:', error);
      setRestaurants([]);
      setSelectedRestaurant(null);
    } finally {
      setLoading(false);
    }
  }, [setSelectedRestaurant]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  return {
    restaurants,
    selectedRestaurant,
    setSelectedRestaurant,
    loading,
    refetch: fetchRestaurants,
  };
}
