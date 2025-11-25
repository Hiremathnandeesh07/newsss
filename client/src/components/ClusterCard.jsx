import React from 'react';
import { Link } from 'react-router-dom';
import { Newspaper } from 'lucide-react';

const ClusterCard = ({ cluster }) => {
    return (
        <Link to={`/cluster/${cluster.id}`} className="block h-full">
            <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 overflow-hidden h-full flex flex-col">
                {cluster.image && (
                    <div className="h-48 overflow-hidden">
                        <img
                            src={cluster.image}
                            alt={cluster.topic}
                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            onError={(e) => { e.target.style.display = 'none'; }}
                        />
                    </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                        <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                            {cluster.count} sources
                        </span>
                        {cluster.date && (
                            <span className="text-gray-400 text-xs">
                                {new Date(cluster.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                        )}
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 mb-3 line-clamp-2 leading-tight">
                        {cluster.topic}
                    </h3>

                    <div className="mt-auto space-y-2 pt-4 border-t border-gray-50">
                        {cluster.sources.map((source, index) => (
                            <div key={index} className="flex items-center text-sm text-gray-600">
                                <Newspaper className="w-3.5 h-3.5 mr-2 text-gray-400" />
                                <span className="font-medium text-gray-700 mr-1.5">{source.source}:</span>
                                <span className="truncate text-gray-500">{source.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ClusterCard;
