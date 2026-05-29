import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import axiosInstance from '../api/axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function SubmitPitch() {
    const [summary, setSummary] = useState('');
    const [descriptor, setDescriptor] = useState('');
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [existingPitch, setExistingPitch] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchPitchStatus();
    }, []);

    const fetchPitchStatus = async () => {
        try {
            const response = await axiosInstance.get('/pitch/status');
            if (response.data) {
                setExistingPitch(response.data);
            }
        } catch (err) {
            // If 404, it means no pitch found, which is fine
            if (err.response && err.response.status !== 404) {
                console.error('Error fetching pitch status:', err);
            }
        }
    };

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!summary || !file) {
            toast.error("Summary and Pitch Deck are required.");
            return;
        }

        const formData = new FormData();
        formData.append('summary', summary);
        formData.append('descriptor', descriptor);
        formData.append('deck', file);

        setLoading(true);
        try {
            await axiosInstance.post('/pitch/submit', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('Pitch submitted successfully!');
            fetchPitchStatus(); // Refresh status
        } catch (err) {
            console.error('Submission error:', err);
            toast.error(err.response?.data?.message || 'Failed to submit pitch.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            <Navbar />
            <main className="flex flex-col items-center justify-center flex-grow p-6 pt-24">
                <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
                    Submit Your Pitch
                </h1>

                {existingPitch ? (
                    <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg text-center">
                        <h2 className="text-2xl font-bold mb-4">Pitch Status</h2>
                        <div className={`text-xl font-semibold mb-6 
              ${existingPitch.status === 'Interested' ? 'text-green-600' :
                                existingPitch.status === 'Viewed' ? 'text-indigo-600' : 'text-blue-600'}`}>
                            {existingPitch.status}
                        </div>

                        <div className="text-left mb-6">
                            <p className="text-gray-600 mb-2"><strong>Summary:</strong> {existingPitch.summary}</p>
                            <p className="text-gray-600 mb-2"><strong>Submitted on:</strong> {new Date(existingPitch.createdAt).toLocaleDateString()}</p>
                        </div>

                        {existingPitch.status === 'Rejected' && (
                            <p className="text-sm text-gray-500 mt-4">You may submit a new pitch in the future (feature coming soon).</p>
                        )}

                        <Button onClick={() => navigate('/entrepreneurdashboard')} className="mt-4">
                            Back to Dashboard
                        </Button>
                    </div>
                ) : (
                    <form
                        onSubmit={handleSubmit}
                        className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-lg"
                    >
                        <div className="space-y-5">
                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Summary</label>
                                <textarea
                                    placeholder="Summarize your startup pitch..."
                                    value={summary}
                                    onChange={(e) => setSummary(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Descriptor (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="One line descriptor (e.g. 'Uber for Pets')"
                                    value={descriptor}
                                    onChange={(e) => setDescriptor(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-700 font-medium mb-2">Pitch Deck (PDF/PPT)</label>
                                <input
                                    type="file"
                                    accept=".pdf,.ppt,.pptx"
                                    onChange={handleFileChange}
                                    className="w-full p-2 border border-gray-300 rounded-lg"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">Supported formats: .pdf, .ppt, .pptx (Max 10MB)</p>
                            </div>
                        </div>

                        <Button type="submit" className="w-full mt-6 py-3 text-lg" disabled={loading}>
                            {loading ? 'Submitting...' : 'Submit Pitch'}
                        </Button>
                    </form>
                )}
                <ToastContainer position="top-right" autoClose={5000} />
            </main>
        </div>
    );
}
