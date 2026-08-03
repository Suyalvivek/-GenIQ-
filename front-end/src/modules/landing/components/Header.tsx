import { useState } from 'react';
import {
  Edit3,
  ArrowRight,
  Menu,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 shadow-sm">
      <div className="container flex h-20 items-center justify-between px-4">
        <Link to="/" className="flex items-center group cursor-pointer py-1">
          <img
            src="/logo_light.png"
            alt="TestEngine Logo"
            className="h-14 md:h-18 w-auto dark:hidden object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <img
            src="/logo_dark.png"
            alt="TestEngine Dark Logo"
            className="h-14 md:h-18 w-auto hidden dark:block object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <nav className="hidden md:flex items-center space-x-8">
          <a href="#features" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
            Features
          </a>
          <a href="#about" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
            About
          </a>
          <a href="#contact" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
            Contact
          </a>
        </nav>

        <div className="hidden md:flex items-center space-x-4">
          <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
            Sign In
          </Link>
          <Link to="/register" className="inline-flex items-center justify-center rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 h-10 px-6 py-2 shadow-md">
            Get Started
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </div>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {isMenuOpen && (
        <div className="md:hidden border-t bg-white/95 backdrop-blur">
          <div className="container py-4 px-4 space-y-4">
            <a href="#features" className="block text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
              Features
            </a>
            <a href="#about" className="block text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
              About
            </a>
            <a href="#contact" className="block text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
              Contact
            </a>
            <div className="pt-4 space-y-3 border-t">
              <Link to="/login" className="block text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors duration-200">
                Sign In
              </Link>
              <Link to="/register" className="inline-flex items-center justify-center rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 w-full h-10 px-6 py-2 shadow-md">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;