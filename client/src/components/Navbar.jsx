import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    const currentCategory = location.pathname.split('/')[2] || 'general';

    const categories = [
        { name: 'Top Stories', path: '/' },
        { name: 'Politics', path: '/category/politics' },
        { name: 'Technology', path: '/category/technology' },
        { name: 'Sports', path: '/category/sports' },
        { name: 'Health', path: '/category/health' },
        { name: 'Science', path: '/category/science' },
        { name: 'Business', path: '/category/business' },
        { name: 'Entertainment', path: '/category/entertainment' },
    ];

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-4">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="text-xl font-bold text-blue-600 mr-8">
                            Consensus News
                        </Link>
                        <div className="hidden md:flex space-x-4">
                            {categories.map((cat) => (
                                <Link
                                    key={cat.name}
                                    to={cat.path}
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${(cat.path === '/' && location.pathname === '/') || location.pathname === cat.path
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                                        }`}
                                >
                                    {cat.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
