import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';

// Define the API Base URL for local development
const API_BASE_URL = 'http://localhost:5000';

// --- Helper Components ---

// Component for a clean form field
const FormField = ({ label, name, type = 'text', value, onChange, options }) => (
    <div className="flex flex-col space-y-1">
        <label htmlFor={name} className="text-sm font-medium text-gray-700">
            {label}
        </label>
        {options ? (
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            >
                {options.map(opt => (
                    <option key={opt} value={opt}>
                        {opt}
                    </option>
                ))}
            </select>
        ) : (
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                className="p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
                step={type === 'number' ? '0.1' : undefined}
            />
        )}
    </div>
);

// Component for displaying prediction results
const ResultsDisplay = ({ placementResult, marksResult, activeTab }) => {
    const COLORS = ['#10B981', '#F59E0B', '#EF4444', '#3B82F6']; // Green, Yellow, Red, Blue

    if (activeTab === 'marks') {
        if (!marksResult) return <div className="text-gray-500 text-center py-8">Enter inputs and predict academic marks.</div>;

        return (
            <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="p-6 bg-white border border-gray-200 rounded-xl shadow-xl space-y-4"
            >
                <h3 className="text-2xl font-bold text-gray-800">Academic Marks Prediction</h3>
                <p className="text-lg text-gray-600">
                    Based on your demographic profile, your **Predicted Average Mark** is:
                </p>
                <div className="text-center py-4">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 100 }}
                        className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-blue-100 border-4 border-blue-500 text-blue-700 text-3xl font-extrabold"
                    >
                        {marksResult.predicted_marks}
                    </motion.div>
                </div>
                <p className="text-sm text-gray-500 mt-4">
                    *Note: This mark is an average of the three subjects (Math, Reading, Writing) scores.
                </p>
            </motion.div>
        );
    }

    // Placement Prediction Results (activeTab === 'placement')
    if (!placementResult) return <div className="text-gray-500 text-center py-8">Enter inputs and predict placement status.</div>;

    const probability = placementResult.probability || 0;
    const status = placementResult.status || 'Unknown';
    const clusterId = placementResult.cluster_id;

    const chartData = [
        { name: status, value: probability },
        { name: `Not ${status}`, value: 100 - probability },
    ];
    
    // Determine color and message based on status/probability
    const statusColor = status === 'Placed' ? 'bg-green-500' : 'bg-red-500';
    const statusText = status === 'Placed' ? 'text-green-700' : 'text-red-700';

    const clusterDescriptions = {
        0: 'Average Performers (Mixed Placement Chances)',
        1: 'High Achievers (Highest Placement Rate)',
        2: 'Lower Tier (Lowest Placement Rate)',
        3: 'Experienced Professionals (High Placement with WorkEx)',
    };


    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="p-6 bg-white border border-gray-200 rounded-xl shadow-xl space-y-6"
        >
            <h3 className="text-2xl font-bold text-gray-800 border-b pb-2">Placement Prediction Results</h3>
            
            <div className="flex flex-col md:flex-row gap-6">
                
                {/* Probability Visualization (Recharts) */}
                <div className="md:w-1/2 w-full flex flex-col items-center">
                    <h4 className="text-xl font-semibold mb-3">Placement Certainty</h4>
                    <div className="w-full h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                    startAngle={90}
                                    endAngle={-270}
                                >
                                    {chartData.map((entry, index) => (
                                        <Cell 
                                            key={`cell-${index}`} 
                                            fill={entry.name === 'Placed' ? COLORS[0] : COLORS[2]} 
                                        />
                                    ))}
                                </Pie>
                                <text 
                                    x="50%" y="50%" 
                                    textAnchor="middle" 
                                    dominantBaseline="middle" 
                                    className="text-3xl font-bold"
                                    fill="#374151"
                                >
                                    {probability.toFixed(0)}%
                                </text>
                                <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ paddingLeft: '20px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Status and Cluster */}
                <div className="md:w-1/2 w-full space-y-4">
                    <div className="p-4 rounded-xl border-2 border-dashed border-gray-300">
                        <p className="text-sm font-semibold text-gray-600">Predicted Placement Status:</p>
                        <span className={`text-4xl font-extrabold ${statusText}`}>
                            {status}
                        </span>
                        <div className="mt-2 h-2 rounded-full overflow-hidden bg-gray-200">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${probability}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className={`h-full ${statusColor}`}
                            />
                        </div>
                    </div>
                    
                    <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                        <p className="text-sm font-semibold text-yellow-800">Student Cluster ID: {clusterId}</p>
                        <p className="text-lg font-bold text-yellow-900">
                            {clusterDescriptions[clusterId] || 'Unknown Cluster Profile'}
                        </p>
                        <p className="text-xs text-yellow-700 mt-1">
                            This grouping suggests your profile aligns with students categorized as: **{clusterDescriptions[clusterId]}**.
                        </p>
                    </div>
                </div>
            </div>

            <p className="text-xs text-gray-400 mt-4">
                Note: Predictions are based on historical dataset models and should be used for guidance only.
            </p>
        </motion.div>
    );
};


// --- Main Application Component ---
const App = () => {
    // Combined state for all required inputs for both APIs
    const [formData, setFormData] = useState({
        // Placement Features (for /api/predict_placement)
        gender: 'M', ssc_p: 75.0, hsc_p: 80.0, 
        degree_p: 70.0, workex: 'No', specialisation: 'Mkt&Fin', 
        etest_p: 70.0, mba_p: 65.0, hsc_s: 'Science', degree_t: 'Sci&Tech', 

        // Marks Features (for /api/predict_marks)
        race_ethnicity: 'group B', parental_education: "bachelor's degree", 
        lunch: 'standard', test_prep: 'none'
    });

    const [placementResult, setPlacementResult] = useState(null);
    const [marksResult, setMarksResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('placement'); // 'placement' or 'marks'

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value,
        }));
    };

    const handlePrediction = async (endpoint, setter, payload) => {
        setLoading(true);
        setter(null);
        
        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`HTTP error! Status: ${response.status}. Message: ${errorData.message || 'Server error'}`);
            }

            const data = await response.json();
            setter(data);
            
        } catch (error) {
            console.error("Prediction failed:", error);
            // Simple error handling for UI
            setter({ error: true, message: error.message });
        } finally {
            setLoading(false);
        }
    };

    const handlePlacementSubmit = (e) => {
        e.preventDefault();
        const placementPayload = {
            gender: formData.gender, ssc_p: formData.ssc_p, hsc_p: formData.hsc_p, 
            hsc_s: formData.hsc_s, degree_p: formData.degree_p, degree_t: formData.degree_t, 
            workex: formData.workex, etest_p: formData.etest_p, 
            specialisation: formData.specialisation, mba_p: formData.mba_p
        };
        handlePrediction('/api/predict_placement', setPlacementResult, placementPayload);
    };

    const handleMarksSubmit = (e) => {
        e.preventDefault();
        const marksPayload = {
            gender: formData.gender, // Using gender from placement form as well
            race_ethnicity: formData.race_ethnicity, 
            parental_education: formData.parental_education, 
            lunch: formData.lunch, 
            test_prep: formData.test_prep
        };
        handlePrediction('/api/predict_marks', setMarksResult, marksPayload);
    };

    const getFormFields = () => {
        if (activeTab === 'placement') {
            return (
                <>
                    <FormField label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={['M', 'F']} />
                    <FormField label="10th Percentage (ssc_p)" name="ssc_p" type="number" value={formData.ssc_p} onChange={handleChange} />
                    <FormField label="12th Percentage (hsc_p)" name="hsc_p" type="number" value={formData.hsc_p} onChange={handleChange} />
                    <FormField label="12th Stream (hsc_s)" name="hsc_s" value={formData.hsc_s} onChange={handleChange} options={['Science', 'Commerce', 'Arts']} />
                    <FormField label="Degree Percentage (degree_p)" name="degree_p" type="number" value={formData.degree_p} onChange={handleChange} />
                    <FormField label="Degree Type (degree_t)" name="degree_t" value={formData.degree_t} onChange={handleChange} options={['Sci&Tech', 'Comm&Mgmt', 'Others']} />
                    <FormField label="Work Experience (workex)" name="workex" value={formData.workex} onChange={handleChange} options={['Yes', 'No']} />
                    <FormField label="Entrance Test Score (etest_p)" name="etest_p" type="number" value={formData.etest_p} onChange={handleChange} />
                    <FormField label="MBA Specialisation" name="specialisation" value={formData.specialisation} onChange={handleChange} options={['Mkt&Fin', 'Mkt&HR']} />
                    <FormField label="MBA Percentage (mba_p)" name="mba_p" type="number" value={formData.mba_p} onChange={handleChange} />
                </>
            );
        } else { // 'marks' tab
             return (
                <>
                    <FormField label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={['female', 'male']} />
                    <FormField label="Race/Ethnicity" name="race_ethnicity" value={formData.race_ethnicity} onChange={handleChange} options={['group A', 'group B', 'group C', 'group D', 'group E']} />
                    <FormField label="Parental Education" name="parental_education" value={formData.parental_education} onChange={handleChange} options={["some high school", "high school", "some college", "associate's degree", "bachelor's degree", "master's degree"]} />
                    <FormField label="Lunch Type" name="lunch" value={formData.lunch} onChange={handleChange} options={['standard', 'free/reduced']} />
                    <FormField label="Test Preparation" name="test_prep" value={formData.test_prep} onChange={handleChange} options={['none', 'completed']} />
                </>
            );
        }
    }


    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <header className="text-center mb-10">
                <h1 className="text-4xl font-extrabold text-blue-700">
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                        Student Success Predictor
                    </span>
                </h1>
                <p className="text-gray-500 mt-2">Predict Academic Marks, Placement Status, and Student Cluster Profile.</p>
            </header>

            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* --- Left Column: Input Form --- */}
                <motion.div 
                    initial={{ x: -50, opacity: 0 }} 
                    animate={{ x: 0, opacity: 1 }} 
                    transition={{ type: 'spring', stiffness: 100 }}
                    className="lg:col-span-1 bg-white p-6 rounded-xl shadow-2xl h-fit sticky top-8"
                >
                    <div className="flex mb-4 border-b">
                        <motion.button
                            onClick={() => setActiveTab('placement')}
                            className={`px-4 py-2 text-lg font-semibold transition-colors ${
                                activeTab === 'placement' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'
                            }`}
                            whileHover={{ scale: 1.05 }}
                        >
                            Job Placement
                        </motion.button>
                        <motion.button
                            onClick={() => setActiveTab('marks')}
                            className={`px-4 py-2 text-lg font-semibold transition-colors ${
                                activeTab === 'marks' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'
                            }`}
                            whileHover={{ scale: 1.05 }}
                        >
                            Academic Marks
                        </motion.button>
                    </div>

                    <h2 className="text-xl font-bold mb-5 text-gray-700">
                        Enter Your Details
                    </h2>
                    
                    <form onSubmit={activeTab === 'placement' ? handlePlacementSubmit : handleMarksSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {getFormFields()}
                        </div>
                        
                        <motion.button 
                            type="submit"
                            disabled={loading}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full py-3 mt-6 rounded-xl text-white text-lg font-bold transition duration-300 shadow-md ${
                                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                        >
                            {loading ? (
                                <span className="flex justify-center items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Predicting...
                                </span>
                            ) : (
                                `Predict ${activeTab === 'placement' ? 'Placement Status' : 'Marks Score'}`
                            )}
                        </motion.button>
                    </form>
                </motion.div>

                {/* --- Right Column: Results --- */}
                <motion.div 
                    initial={{ x: 50, opacity: 0 }} 
                    animate={{ x: 0, opacity: 1 }} 
                    transition={{ type: 'spring', stiffness: 100, delay: 0.1 }}
                    className="lg:col-span-2"
                >
                    <ResultsDisplay 
                        placementResult={placementResult} 
                        marksResult={marksResult} 
                        activeTab={activeTab}
                    />
                </motion.div>
            </div>
        </div>
    );
};

export default App;