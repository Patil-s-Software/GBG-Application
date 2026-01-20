import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../services/authService'; // Direct service call

const RegisterForm = () => {
    const navigate = useNavigate();
    
    // State for form fields
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Handle input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle Form Submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Basic Validation
        if (formData.password !== formData.confirmPassword) {
            return setError("Passwords do not match");
        }
        if (formData.password.length < 6) {
            return setError("Password must be at least 6 characters");
        }

        try {
            setLoading(true);
            // Call the API
            // We send only the fields the backend expects
            await register({
                full_name: formData.fullName, // Make sure this matches your Java Entity field mapping
                email: formData.email,
                password: formData.password
            });

            // On success, redirect to login page
            navigate('/login');
            
        } catch (err) {
            // Handle duplicate email or server errors
            const msg = err.response?.data?.message || "Registration failed. Try again.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="px-8 py-6 mt-4 text-left bg-white shadow-lg rounded-lg w-96">
                <h3 className="text-2xl font-bold text-center text-blue-600">Join GBG</h3>
                <p className="text-center text-gray-500 text-sm mb-4">Manage shared expenses easily</p>
                
                <form onSubmit={handleSubmit}>
                    
                    {/* Full Name */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium">Full Name</label>
                        <input 
                            type="text" 
                            name="fullName"
                            placeholder="Alice Smith"
                            className="w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-600"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Email */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium">Email</label>
                        <input 
                            type="email" 
                            name="email"
                            placeholder="alice@example.com"
                            className="w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-600"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium">Password</label>
                        <input 
                            type="password" 
                            name="password"
                            placeholder="******"
                            className="w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-600"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {/* Confirm Password */}
                    <div className="mt-4">
                        <label className="block text-sm font-medium">Confirm Password</label>
                        <input 
                            type="password" 
                            name="confirmPassword"
                            placeholder="******"
                            className="w-full px-4 py-2 mt-2 border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-600"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    
                    {/* Error Message */}
                    {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}

                    {/* Submit Button */}
                    <div className="mt-6">
                        <button 
                            disabled={loading}
                            className={`w-full px-6 py-2 text-white rounded-lg ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-900'}`}
                        >
                            {loading ? 'Creating Account...' : 'Register'}
                        </button>
                    </div>
                    
                    {/* Link to Login */}
                    <div className="mt-4 text-sm text-center">
                        Already have an account? <Link to="/login" className="text-blue-600 hover:underline">Log in</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegisterForm;