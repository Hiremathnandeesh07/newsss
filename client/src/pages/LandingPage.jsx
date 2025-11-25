import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchClusters } from '../api/news';
import ClusterCard from '../components/ClusterCard';
import { Loader2 } from 'lucide-react';

const LandingPage = () => {
    const { category } = useParams();
    const [clusters, setClusters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadNews = async () => {
            setLoading(true);
            try {
                const data = await fetchClusters(category || 'general');
                setClusters(data.clusters);
                setError(null);
            } catch (err) {
                setError('Failed to load news. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadNews();
    }, [category]);

    const title = category ? category.charAt(0).toUpperCase() + category.slice(1) + ' News' : 'Top Stories';

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center text-red-600 mt-10">
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-6">
            <header className="mb-8 text-center">
                <h1 className="text-4xl font-extrabold text-gray-900 mb-2 tracking-tight">
                    {title}
                </h1>
                <p className="text-gray-500 text-lg">AI-Powered Consensus & Analysis</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {clusters.map((cluster) => (
                    <ClusterCard key={cluster.id} cluster={cluster} />
                ))}
            </div>
        </div>
    );
};

export default LandingPage;
