import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import { useAuth } from '@clerk/clerk-react';
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { fetchFeedById, updateFeedService, fetchAllFeeds } from '../services/feedService';
import { fetchAllIngredients, getIngredientByUserId } from '../services/ingredientService';
import { FeedForm } from '../components/FeedForm';
import { useUserRole } from '../utils/UserRole';

const EditFeed = () => {
    const { feedId } = useParams();
    const { getToken } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useRef(null);
    const { role } = useUserRole();
    
    const [loading, setLoading] = useState(true);
    const [initialFeedData, setInitialFeedData] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [existingFeedNames, setExistingFeedNames] = useState([]);
    const [saveLoading, setSaveLoading] = useState(false);
    
    const showToast = ({ severity, summary, detail }) => {
        toast.current?.show({ severity, summary, detail, life: 3000 });
    };
    
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const token = await getToken();
                
                if (!token) {
                    showToast({
                        severity: 'error',
                        summary: 'Error',
                        detail: 'Authentication required'
                    });
                    navigate('/sign-in');
                    return;
                }
                
                // Check if we have feed data in location state first
                if (location.state?.selectedFeeds?.[0]) {
                    setInitialFeedData(location.state.selectedFeeds[0]);
                } else {
                    // Fallback to API call if no state
                    const feedResponse = await fetchFeedById(token, feedId);
                    if (!feedResponse.data?.length) {
                        throw new Error('Feed not found');
                    }
                    setInitialFeedData(feedResponse.data[0]);
                }
                
                // Load ingredients
                let ingredientsResponse;
                if (role === 'admin') {
                    ingredientsResponse = await fetchAllIngredients(token);
                } else {
                    ingredientsResponse = await getIngredientByUserId(token);
                }
                setIngredients(ingredientsResponse.data);
                
                // Load existing feednames (for validation)
                const feedsResponse = await fetchAllFeeds(token);
                setExistingFeedNames(feedsResponse.data.map(feed => feed.feed_name));
                
            } catch (error) {
                console.error('Error loading data:', error);
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: error.response?.data?.message || error.message || 'Failed to load data'
                });
                if (error.response?.status === 403) {
                    navigate('/sign-in');
                }
            } finally {
                setLoading(false);
            }
        };
        
        loadData();
    }, [feedId, getToken, navigate, role, location.state.selectedFeeds]);
    
    const handleUpdateFeed = async (feedData) => {
        try {
            setSaveLoading(true);
            const token = await getToken();
            
            if (!token) {
                showToast({
                    severity: 'error',
                    summary: 'Error',
                    detail: 'Authentication required'
                });
                navigate('/sign-in');
                return;
            }
            
            const response = await updateFeedService(feedId, feedData, token);
            
            showToast({
                severity: 'success',
                summary: 'Success',
                detail: response.message || 'Feed updated successfully'
            });
            
            setTimeout(() => navigate('/view-feeds'), 1500);
        } catch (error) {
            console.error('Error updating feed:', error);
            showToast({
                severity: 'error',
                summary: 'Error',
                detail: error.response?.data?.message || error.message || 'Failed to update feed'
            });
        } finally {
            setSaveLoading(false);
        }
    };
    
    if (loading) {
        return (
            <div className="flex justify-content-center align-items-center" style={{ height: '300px' }}>
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }}></i>
            <span className="ml-2">Loading feed data...</span>
            </div>
        );
    }
    
    if (!initialFeedData) {
        return (
            <div className="p-4">
            <div className="p-4 border-round-lg bg-red-100 text-red-800">
            <i className="pi pi-exclamation-triangle mr-2"></i>
            Feed not found
            </div>
            <Button 
            label="Back to Feeds" 
            className="p-button-text"
            onClick={() => navigate('/view-feeds')}
            />
            </div>
        );
    }
    
    return (
        <div className="px-5 py-3">
        <Toast ref={toast} position="top-right" />
        <div className="flex justify-content-between align-items-center mx-2 mb-4">
        <h2 className="text-4xl md:text-4xl font-bold">
        Edit Feed: {initialFeedData.feed_name}
        </h2>
        </div>
        
        {loading ? (
            <div className="flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
            <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem' }}></i>
            <span className="ml-2">Loading Feed Form...</span>
            </div>
        ) : (
            <FeedForm 
            initialFeedData={initialFeedData}
            ingredients={ingredients}
            existingFeedNames={existingFeedNames.filter(name => name !== initialFeedData.feed_name)}
            setFeedNameExists={() => {}}
            saveLoading={saveLoading}
            onSave={handleUpdateFeed}
            setFormulationResult={() => {}}
            selectedUnit="p.kg"
            onMessage={showToast}
            setDownloadCSVData={() => {}}
            isEditMode={true}
            />
        )}
        </div>
    );
};

export default EditFeed;
