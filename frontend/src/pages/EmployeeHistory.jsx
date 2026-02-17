import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDonations.css'; // Reusing existing CSS
import './HospitalHistory.css'; // For any specific styles

export default function EmployeeHistory() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  const username = sessionStorage.getItem("username");
  const role = sessionStorage.getItem("role");

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/donations/history?username=${username}&role=${role}`);
      const result = await response.json();
      
      // result is an array directly based on my php code
      if (Array.isArray(result)) {
        setDonations(result);
      } else {
        setError('Failed to fetch history');
      }
    } catch (err) {
      setError('Error connecting to server');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredDonations = donations.filter(donation => {
    const fullName = `${donation.first_name} ${donation.last_name}`.toLowerCase();
    const search = searchTerm.toLowerCase();
    return (
      fullName.includes(search) ||
      donation.contact?.includes(search) ||
      donation.pack_no?.includes(search) ||
      donation.blood_group?.toLowerCase().includes(search)
    );
  });

  const totalPages = Math.ceil(filteredDonations.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedDonations = filteredDonations.slice(startIndex, startIndex + itemsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="hospital-history-container">
      <div className="history-header">
        <h1>{role === 'admin' ? 'All Donation History' : 'My Donation History'}</h1>
      </div>

      <div className="history-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, phone, pack no..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Donor Name</th>
                  <th>Pack No</th>
                  <th>Blood Group</th>
                  <th>Volume</th>
                  <th>Pressure</th>
                  <th>Added By</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDonations.length > 0 ? (
                  paginatedDonations.map((donation, index) => (
                    <tr key={index}>
                      <td>{formatDate(donation.donation_date)}</td>
                      <td>{donation.first_name} {donation.last_name}</td>
                      <td>{donation.pack_no}</td>
                      <td><span className="blood-group-badge">{donation.blood_group}</span></td>
                      <td>{donation.volume}ml</td>
                      <td>{donation.blood_pressure}</td>
                      <td>{donation.screen_by}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="no-records">No records found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
