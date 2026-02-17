import React, { useState, useEffect } from 'react';
import './user.css';

// Sample donor data (hardcoded)
{/*
const donorData = [
  { id: 1, name: 'Mary Jane', avatar: 'https://i.pravatar.cc/40?img=1', sex: 'Female', age: 23, bloodType: 'A+', lastDonated: '2024-01-12', phone: '+91-2747382928' },
  { id: 2, name: 'John Doe', avatar: 'https://i.pravatar.cc/40?img=2', sex: 'Male', age: 27, bloodType: 'O+', lastDonated: '2024-02-20', phone: '+91-9273849103' },
  { id: 3, name: 'Angelina Jolie', avatar: 'https://i.pravatar.cc/40?img=3', sex: 'Female', age: 32, bloodType: 'B+', lastDonated: '2024-01-05', phone: '+91-8374629104' },
  { id: 4, name: 'Robert Wilson', avatar: 'https://i.pravatar.cc/40?img=4', sex: 'Male', age: 45, bloodType: 'AB+', lastDonated: '2023-12-15', phone: '+91-7362819045' },
  { id: 5, name: 'Sarah Connor', avatar: 'https://i.pravatar.cc/40?img=5', sex: 'Female', age: 29, bloodType: 'O-', lastDonated: '2024-03-01', phone: '+91-6281930475' },
  { id: 6, name: 'Mike Johnson', avatar: 'https://i.pravatar.cc/40?img=6', sex: 'Male', age: 35, bloodType: 'A-', lastDonated: '2024-02-10', phone: '+91-5192837465' },
  { id: 7, name: 'Emma Watson', avatar: 'https://i.pravatar.cc/40?img=7', sex: 'Female', age: 28, bloodType: 'B-', lastDonated: '2024-01-25', phone: '+91-4081726354' },
  { id: 8, name: 'Chris Evans', avatar: 'https://i.pravatar.cc/40?img=8', sex: 'Male', age: 41, bloodType: 'AB-', lastDonated: '2023-11-30', phone: '+91-3970615243' },
  { id: 9, name: 'Lisa Brown', avatar: 'https://i.pravatar.cc/40?img=9', sex: 'Female', age: 26, bloodType: 'O+', lastDonated: '2024-03-05', phone: '+91-2859504132' },
  { id: 10, name: 'David Miller', avatar: 'https://i.pravatar.cc/40?img=10', sex: 'Male', age: 38, bloodType: 'A+', lastDonated: '2024-02-28', phone: '+91-1748393021' },
  { id: 11, name: 'Jennifer Lopez', avatar: 'https://i.pravatar.cc/40?img=11', sex: 'Female', age: 33, bloodType: 'B+', lastDonated: '2024-01-18', phone: '+91-0637281910' },
];
*/}

// Blood type badge colors
const bloodTypeColors = {
  'A+': 'badge-a-positive',
  'A-': 'badge-a-negative',
  'B+': 'badge-b-positive',
  'B-': 'badge-b-negative',
  'O+': 'badge-o-positive',
  'O-': 'badge-o-negative',
  'AB+': 'badge-ab-positive',
  'AB-': 'badge-ab-negative',
};
function User() {
  const [donorData, setDonorData] = useState([]);
const [loading, setLoading] = useState(true);

  // State for sorting
  const [sortColumn, setSortColumn] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  
  // State for filtering
  const [filterBloodType, setFilterBloodType] = useState('All');
  
  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
 useEffect(() => {
    fetch("http://localhost:5000/api/donors")
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          setDonorData(data.donors);
        }
      })
      .catch(err => console.error("Fetch error:", err))
      .finally(() => setLoading(false));
  }, []);
  // Handle sorting when column header is clicked
  const handleSort = (column) => {
    if (sortColumn === column) {
      // Toggle direction if same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // New column, default to ascending
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Filter the data based on blood type
  const filteredData = donorData.filter((donor) => {
    if (filterBloodType === 'All') return true;
    return donor.bloodType === filterBloodType;
  });

  // Sort the filtered data
  const sortedData = [...filteredData].sort((a, b) => {
    let valueA = a[sortColumn];
    let valueB = b[sortColumn];
    
    // Handle string comparison
    if (typeof valueA === 'string') {
      valueA = valueA.toLowerCase();
      valueB = valueB.toLowerCase();
    }
    
    if (valueA < valueB) return sortDirection === 'asc' ? -1 : 1;
    if (valueA > valueB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Calculate pagination
  const totalPages = Math.ceil(sortedData.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedData = sortedData.slice(startIndex, startIndex + rowsPerPage);

  // Get unique blood types for filter dropdown
  const bloodTypes = ['All', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  // Handle page change
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Reset to page 1 when filter changes
  const handleFilterChange = (e) => {
    setFilterBloodType(e.target.value);
    setCurrentPage(1);
  };

  if (loading) {
    return <div>Loading...</div>;
  }
  return (
    <div className="user-table-container">
      {/* Header section */}
      <div className="table-header">
        <div className="header-left">
          <h2 className="table-title">Donor</h2>
          <span className="dropdown-arrow">▼</span>
        </div>
        <div className="header-right">
          <label htmlFor="blood-filter">Filter by Blood Type: </label>
          <select
            id="blood-filter"
            value={filterBloodType}
            onChange={handleFilterChange}
            className="filter-select"
          >
            {bloodTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <table className="donor-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('name')} className="sortable">
              Name {sortColumn === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('sex')} className="sortable">
              Sex {sortColumn === 'sex' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('age')} className="sortable">
              Age {sortColumn === 'age' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('bloodType')} className="sortable">
              Blood Type {sortColumn === 'bloodType' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('lastDonated')} className="sortable">
              Last Donated {sortColumn === 'lastDonated' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
            <th onClick={() => handleSort('phone')} className="sortable">
              Phone {sortColumn === 'phone' && (sortDirection === 'asc' ? '↑' : '↓')}
            </th>
          </tr>
        </thead>
        <tbody>
          {paginatedData.map((donor) => (
            <tr key={donor.id}>
              <td className="name-cell">
                <span>{donor.name}</span>
              </td>
              <td>{donor.sex}</td>
              <td>{donor.age}</td>
              <td>
                <span className={`blood-badge ${bloodTypeColors[donor.bloodType] || ''}`}>
                  {donor.bloodType || 'N/A'}
                </span>

              </td>
              <td>{donor.lastDonated}</td>
              <td>{donor.phone}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
          className="page-btn"
        >
          Previous
        </button>
        
        {/* Page numbers */}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => goToPage(page)}
            className={`page-btn ${currentPage === page ? 'active' : ''}`}
          >
            {page}
          </button>
        ))}
        
        <button
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="page-btn"
        >
          Next
        </button>
      </div>

      {/* Showing info */}
      <div className="showing-info">
        Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, sortedData.length)} of {sortedData.length} donors
      </div>
    </div>
  );
}

export default User;