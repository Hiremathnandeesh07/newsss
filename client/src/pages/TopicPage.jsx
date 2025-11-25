import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getClusterById } from '../api/news';
import ClusterDetails from '../components/ClusterDetails';

const TopicPage = () => {
    const { id } = useParams();
    const [cluster, setCluster] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await getClusterById(id);
                setCluster(data);
            } catch (err) {
                setError('Failed to load topic details.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error || !cluster) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
                <p className="text-gray-600 mb-6">{error || 'Topic not found.'}</p>
                <Link to="/" className="text-blue-600 hover:underline">
                    &larr; Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Link to="/" className="inline-block mb-6 text-gray-500 hover:text-gray-900 transition-colors">
                &larr; Back to News
            </Link>
            <ClusterDetails cluster={cluster} />
        </div>
    );
};

export default TopicPage;
