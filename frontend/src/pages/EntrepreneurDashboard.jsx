import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import axiosInstance from '../api/axios';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Sidebar from '../components/Sidebar';
import { useParams } from 'react-router-dom';
import StatusTracker from '../components/StatusTracker';
import { useAuth } from '../context/AuthContext';
import RequireAuth from '../components/RequireAuth';

export default function EntrepreneurDashboard() {
  const [investors, setInvestors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [interactions, setInteractions] = useState([]);
  const [startup, setStartup] = useState(null);
  const [userData, setUserData] = useState(null);

  // Message Modal State
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [selectedInvestor, setSelectedInvestor] = useState(null);
  const [messageContent, setMessageContent] = useState('');
  const [receiverEmail, setReceiverEmail] = useState('');
  const [messageLoading, setMessageLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch user data from users collection
        const userRes = await axiosInstance.get('/auth/me');
        setUserData(userRes.data);

        // First try to get the user's startup
        const startupRes = await axiosInstance.get('/startups/my');
        if (startupRes.data) {
          setStartup(startupRes.data);
        }

        const [investorsRes, interactionsRes] = await Promise.all([
          axiosInstance.get('/investors'),
          axiosInstance.get('/interactions/startup')
        ]);
        setInvestors(investorsRes.data);
        setInteractions(interactionsRes.data);
        setError('');
      } catch (err) {
        // If /startups/my fails, it might be because the user hasn't created one yet
        console.error('Fetch error:', err);
        if (err.response?.status !== 404) {
          setError('Failed to fetch data.');
        }

        // Still try to fetch investors even if startup doesn't exist
        try {
          const investorsRes = await axiosInstance.get('/investors');
          setInvestors(investorsRes.data);
        } catch (e) {
          setError('Failed to fetch investors.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handlePitch = async (investorId) => {
    try {
      toast.success('Pitch Request Send.', {
        style: {
          border: '1px solid black',
          padding: '16px',
          color: 'black',
        },
        iconTheme: {
          primary: 'black',
          secondary: 'white',
        },
      });
    } catch (err) {
      setError('Failed to send pitch request.');
      console.error('Pitch error:', err);
    }
  };

  const openMessageModal = (investor) => {
    setSelectedInvestor(investor);
    setIsMessageModalOpen(true);
  };

  const closeMessageModal = () => {
    setIsMessageModalOpen(false);
    setSelectedInvestor(null);
    setMessageContent('');
    setReceiverEmail('');
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageContent.trim()) return;

    setMessageLoading(true);
    try {
      await axiosInstance.post('/messages', {
        receiverId: selectedInvestor.userId,
        content: messageContent,
        receiverEmail: receiverEmail
      });
      toast.success('Message sent successfully!');
      closeMessageModal();
    } catch (err) {
      console.error('Send message error:', err);
      toast.error('Failed to send message.');
    } finally {
      setMessageLoading(false);
    }
  };

  // Helper function to format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Helper function to determine risk level badge color
  const getRiskBadgeColor = (riskLevel) => {
    switch (riskLevel?.toLowerCase()) {
      case 'high':
        return 'bg-gray-900 text-white';
      case 'medium':
        return 'bg-gray-700 text-white';
      case 'low':
      default:
        return 'bg-gray-300 text-gray-900';
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {startup && <Sidebar startupId={startup._id} />}
      <Navbar />
      <main className="flex-grow px-6 md:px-12 py-8 pt-24 max-w-7xl mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold text-gray-900">Entrepreneur Dashboard</h1>
            {startup && <p className="text-gray-500 mt-1">Managing: <span className="font-semibold text-indigo-600">{startup.name}</span></p>}
          </div>

          {/* Navigation Buttons */}
          <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
            {!startup && (
              <Link
                to="/createstartup"
                className="px-4 py-2 bg-black text-white font-medium rounded-lg shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all"
              >
                Create Startup
              </Link>
            )}
            <Link
              to="/pitch-evaluation"
              className="px-4 py-2 bg-white text-gray-800 font-medium rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all"
            >
              Pitch Evaluation
            </Link>
            <Link
              to="/business-plan"
              className="px-4 py-2 bg-white text-gray-800 font-medium rounded-lg shadow-sm border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all"
            >
              Business Plan
            </Link>
            <Link
              to="/submit-pitch"
              className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all"
            >
              Submit Pitch Deck
            </Link>
          </div>
        </div>

        {/* User Profile Section */}
        {
          userData && (
            <div className="mb-8 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl shadow-sm p-6 border border-emerald-100">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2">
                    Welcome, {userData.name}!
                  </h2>
                  <p className="text-gray-600 text-sm">{userData.email}</p>
                </div>
                <div className="mt-4 md:mt-0 flex flex-wrap gap-4">
                  <div className="bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-100">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Role</p>
                    <p className="text-lg font-semibold text-gray-900 capitalize">{userData.role}</p>
                  </div>
                  {startup && (
                    <div className="bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-100">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Startup</p>
                      <p className="text-lg font-semibold text-gray-900">{startup.name}</p>
                    </div>
                  )}
                  {startup?.fundingNeeds && (
                    <div className="bg-white rounded-lg px-4 py-3 shadow-sm border border-gray-100">
                      <p className="text-xs text-gray-500 uppercase tracking-wide">Funding Needs</p>
                      <p className="text-lg font-semibold text-gray-900">₹{Number(startup.fundingNeeds).toLocaleString('en-IN')}</p>
                    </div>
                  )}
                </div>
              </div>

           
             
            </div>
          )
        }

        {/* Interaction Summary Section */}
        {
          interactions.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Investor Interactions</h2>
              <div className="bg-white rounded-xl shadow-sm overflow-hidden p-6 grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {interactions.map((interaction) => (
                  <div key={interaction._id} className="flex justify-between items-center p-4 border border-gray-100 rounded-lg">
                    <div>
                      <p className="font-semibold">{interaction.investorId?.name || 'Unknown Investor'}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(interaction.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${interaction.status === 'shortlisted' ? 'bg-green-100 text-green-800' :
                      interaction.status === 'interested' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                      {interaction.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        }

        {
          error && (
            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-md">
              <p className="text-red-700">{error}</p>
            </div>
          )
        }

        {
          loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-pulse flex space-x-4">
                <div className="h-12 w-12 bg-gray-300 rounded-full"></div>
                <div className="space-y-4">
                  <div className="h-4 bg-gray-300 rounded w-36"></div>
                  <div className="h-4 bg-gray-300 rounded w-24"></div>
                </div>
              </div>
            </div>
          ) : investors.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <p className="text-gray-600 mb-4">No investors available at the moment.</p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-black text-white font-medium rounded-lg hover:bg-gray-800 transition-all"
              >
                Refresh
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {investors.map((investor) => (
                <Card key={investor._id} className="flex flex-col h-full bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                  <div className="p-5 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-4">
                      <h2 className="text-xl font-bold text-gray-900">{investor.name}</h2>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskBadgeColor(investor.riskLevel)}`}>
                        {investor.riskLevel} Risk
                      </span>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-center mb-3">
                        <svg className="w-5 h-5 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="font-medium text-gray-900">{formatCurrency(investor.investmentCapacity)}</span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-sm text-gray-500 mb-1">Industries</span>
                        <div className="flex flex-wrap gap-2">
                          {investor.industryPreferences && investor.industryPreferences.map((industry, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-200 text-zinc-950">
                              {industry}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {investor.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{investor.description}</p>
                    )}

                    <div className="mt-auto pt-4 border-t border-gray-100 flex flex-col gap-2">
                      <button
                        onClick={() => openMessageModal(investor)}
                        className="w-full px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all text-sm font-medium flex items-center justify-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                        Pitch Idea
                      </button>
                      <button
                        onClick={() => openMessageModal(investor)}
                        className="w-full px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all text-sm font-medium flex items-center justify-center"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        Send Message
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        }

        {/* Message Modal */}
        {
          isMessageModalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Message {selectedInvestor?.name}</h2>
                <form onSubmit={handleSendMessage}>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Receiver's Email</label>
                    <input
                      type="email"
                      className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="investor@example.com"
                      value={receiverEmail}
                      onChange={(e) => setReceiverEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <textarea
                      className="w-full border border-gray-300 rounded p-2 h-32 resize-none focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="Type your message here..."
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeMessageModal}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 disabled:bg-gray-400"
                      disabled={messageLoading}
                    >
                      {messageLoading ? 'Sending...' : 'Send'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )
        }
      </main >
    </div >
  );
}