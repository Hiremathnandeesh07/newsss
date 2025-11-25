import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SourceDifferences from './SourceDifferences';

const ClusterDetails = ({ cluster }) => {
    const navigate = useNavigate();
    const [showDifferences, setShowDifferences] = useState(false);

    return (
        <div className="max-w-4xl mx-auto p-6">
            <button onClick={() => navigate('/')} className="mb-4 text-blue-600 hover:underline flex items-center gap-1">
                &larr; Back to News
            </button>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">{cluster.topic}</h1>

            <div className="flex items-center gap-4 mb-6 text-sm text-gray-500">
                {cluster.date && (
                    <span>{new Date(cluster.date).toLocaleString()}</span>
                )}
                <span>•</span>
                <span>{cluster.count} sources</span>
            </div>

            {cluster.image && (
                <div className="mb-8 rounded-xl overflow-hidden shadow-sm">
                    <img src={cluster.image} alt={cluster.topic} className="w-full h-64 object-cover" />
                </div>
            )}

            {cluster.sentiment && (
                <div className="mb-6 flex items-center gap-2">
                    <span className="text-sm text-gray-500">Overall Sentiment:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${cluster.sentiment === 'POSITIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {cluster.sentiment}
                    </span>
                </div>
            )}

            <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 mb-8">
                <h2 className="text-xl font-semibold text-blue-900 mb-3">Consensus Summary</h2>
                <p className="text-gray-800 leading-relaxed">{cluster.generalSummary}</p>
            </div>

            <button
                onClick={() => setShowDifferences(!showDifferences)}
                className="w-full py-3 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors flex justify-center items-center gap-2"
            >
                {showDifferences ? 'Hide' : 'Show'} Source Differences & Unique Angles
            </button>

            {showDifferences && <SourceDifferences differences={cluster.extras} />}
        </div>
    );
};

export default ClusterDetails;
