import React from 'react';

const SourceDifferences = ({ differences }) => {
    if (!differences || differences.length === 0) return null;

    return (
        <div className="mt-6">
            <h3 className="text-xl font-semibold mb-3 text-gray-800">Source Differences & Unique Angles</h3>
            <div className="space-y-4">
                {differences.map((diff, index) => (
                    <div key={index} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-blue-600">{diff.source}</span>
                                {diff.credibility && (
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${diff.credibility >= 80 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {diff.credibility >= 80 ? 'High Trust' : 'Medium Trust'}
                                    </span>
                                )}
                            </div>
                            {diff.sentiment && (
                                <span className={`text-xs font-medium ${diff.sentiment.label === 'POSITIVE' ? 'text-green-600' : 'text-red-600'}`}>
                                    {diff.sentiment.label} ({Math.round(diff.sentiment.score * 100)}%)
                                </span>
                            )}
                        </div>
                        <ul className="list-disc list-inside text-gray-700 text-sm space-y-1">
                            {diff.unique.map((point, i) => (
                                <li key={i}>{point}</li>
                            ))}
                        </ul>
                        <a href={diff.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline mt-2 block">
                            Read Original
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SourceDifferences;
