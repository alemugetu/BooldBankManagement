import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './DonationForm.css';

const DonationForm = () => {
  const navigate = useNavigate();
  const [donorType, setDonorType] = useState('new');
  const [searchType, setSearchType] = useState('phone');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [isReadonly, setIsReadonly] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastDonationDate, setLastDonationDate] = useState(null);
  
  // Duplicate check states
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);

  const role = sessionStorage.getItem("role");

  const screenBy = sessionStorage.getItem("username");
  const [formData, setFormData] = useState({
    // Personal Information
    donorId: '',
    firstName: '',
    secondName: '',
    lastName: '',
    dob: '',
    contact: '',
    email: '',
    gender: '',
    bloodGroup: '',
    address: '',
    // Required Information (Nurse fills)
    packNo: '',
    bloodPressure: '',
    volume: '',
    screenBy: screenBy,
    donationDate: new Date().toISOString().split('T')[0],
    signature: false,
    remark: ''
  });

  // Calculate age from DOB
  const calculateAge = (dob) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Check if last donation was at least 3 months ago
  const isEligibleByDonationDate = (lastDate) => {
    if (!lastDate) return true; // First time donor
    const last = new Date(lastDate);
    const today = new Date();
    const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate());
    return last <= threeMonthsAgo;
  };

  // Check for duplicate donor (phone or email)
  useEffect(() => {
    if (donorType !== 'new') {
      setDuplicateWarning(null);
      return;
    }

    const checkDuplicate = async () => {
      if (!formData.contact && !formData.email) {
        setDuplicateWarning(null);
        return;
      }

      setIsCheckingDuplicate(true);
      console.log('Checking duplicate for:', formData.contact, formData.email);
      try {
        const params = new URLSearchParams();
        if (formData.contact) params.append('contact', formData.contact);
        if (formData.email) params.append('email', formData.email);

        const url = `http://localhost:5000/api/donors/check?${params.toString()}`;
        console.log('Fetching:', url);
        const response = await fetch(url);
        const data = await response.json();
        console.log('Check response:', data);

        if (data.success && data.exists) {
          setDuplicateWarning(data.message);
        } else {
          setDuplicateWarning(null);
        }
      } catch (error) {
        console.error('Error checking duplicate:', error);
      } finally {
        setIsCheckingDuplicate(false);
      }
    };

    const timeoutId = setTimeout(checkDuplicate, 500); // Debounce for 500ms
    return () => clearTimeout(timeoutId);
  }, [formData.contact, formData.email, donorType]);

  // Validation checks
  const validation = useMemo(() => {
    const age = calculateAge(formData.dob);
    const isAgeValid = age !== null && age >= 18;
    const isDonationDateValid = donorType === 'new' || isEligibleByDonationDate(lastDonationDate);
    
    return {
      age,
      isAgeValid,
      isDonationDateValid,
      canSubmit: isAgeValid && isDonationDateValid && !duplicateWarning,
      ageError: age !== null && !isAgeValid ? `Donor must be at least 18 years old (current age: ${age})` : null,
      donationError: !isDonationDateValid ? `Last donation was less than 3 months ago (${lastDonationDate})` : null,
      duplicateError: duplicateWarning
    };
  }, [formData.dob, donorType, lastDonationDate, duplicateWarning]);

  const handleDonorTypeChange = (type) => {
    setDonorType(type);
    setLastDonationDate(null);
    if (type === 'new') {
      setIsReadonly(false);
      setSearchResults([]);
      setShowResults(false);
      setFormData(prev => ({
        ...prev,
        donorId: '',
        firstName: '',
        secondName: '',
        lastName: '',
        dob: '',
        contact: '',
        email: '',
        gender: '',
        bloodGroup: '',
        address: ''
      }));
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setShowResults(false);

    try {
      const response = await fetch('http://localhost:5000/api/donors/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: searchType, query: searchQuery }),
      });
      const data = await response.json();

      if (data.status === 'success' && data.donors.length > 0) {
        const normalized = data.donors.map((d) => ({
          id: d._id || d.id,
          first_name: d.firstName || d.first_name,
          second_name: d.secondName || d.second_name || '',
          last_name: d.lastName || d.last_name,
          dob: d.dob,
          contact: d.contact,
          email: d.email || '',
          gender: d.gender,
          blood_group: d.bloodGroup || d.blood_group,
          address: d.address || '',
          last_donation_date: d.lastDonationDate || d.last_donation_date || null,
        }));
        setSearchResults(normalized);
        setShowResults(true);
      } else {
        alert('No donors found matching your search.');
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Error searching for donor. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const selectDonor = (donor) => {
    setFormData(prev => ({
      ...prev,
      donorId: donor.id,
      firstName: donor.first_name,
      secondName: donor.second_name || '',
      lastName: donor.last_name,
      dob: donor.dob,
      contact: donor.contact,
      email: donor.email || '',
      gender: donor.gender,
      bloodGroup: donor.blood_group,
      address: donor.address || ''
    }));
    setLastDonationDate(donor.last_donation_date || null);
    setIsReadonly(true);
    setShowResults(false);
    setSearchQuery('');
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 

    setIsSubmitting(true);

     if (!validation.canSubmit) return;

    try {
      const response = await fetch('http://localhost:5000/api/donations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          donorType,
          ...formData
        })
      });

      const data = await response.json();

      if (data.success) {
        alert('Donation record saved successfully!');
        // Reset form
        setFormData({
          donorId: '',
          firstName: '',
          secondName: '',
          lastName: '',
          dob: '',
          contact: '',
          email: '',
          gender: '',
          bloodGroup: '',
          address: '',
          packNo: '',
          bloodPressure: '',
          volume: '',
          screenBy: screenBy,
          donationDate: new Date().toISOString().split('T')[0],
          signature: false,
          remark: ''
        });
        setDonorType('new');
        setIsReadonly(false);
        setLastDonationDate(null);
      } else {
        alert('Error saving donation: ' + (data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert('Error saving donation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="donation-form-container">
      <form className="donation-form" onSubmit={handleSubmit}>
        <div className="form-header">
          <h1 className="form-title">Blood Donation Form</h1>
          <button type="button" className="admin-link-btn" onClick={() => navigate(role === 'admin' ? '/admin/new-Donor' : '/employee/new-Donor')}>
            View Donations →
          </button>
        </div>

        {/* Donor Type Selection */}
        <div className="donor-type-section">
          <h2 className="section-title">Donor Type</h2>
          <div className="donor-type-options">
            <label className={`donor-type-option ${donorType === 'new' ? 'active' : ''}`}>
              <input
                type="radio"
                name="donorType"
                value="new"
                checked={donorType === 'new'}
                onChange={() => handleDonorTypeChange('new')}
              />
              <span className="radio-label">New Donor</span>
            </label>
            <label className={`donor-type-option ${donorType === 'member' ? 'active' : ''}`}>
              <input
                type="radio"
                name="donorType"
                value="member"
                checked={donorType === 'member'}
                onChange={() => handleDonorTypeChange('member')}
              />
              <span className="radio-label">Member Donor</span>
            </label>
          </div>
        </div>

        {/* Member Search Section */}
        {donorType === 'member' && (
          <div className="search-section">
            <h2 className="section-title">Search Member</h2>
            <div className="search-type-toggle">
              <button
                type="button"
                className={`toggle-btnn ${searchType === 'phone' ? 'active' : ''}`}
                onClick={() => setSearchType('phone')}
              >
                By Phone
              </button>
              <button
                type="button"
                className={`toggle-btnn ${searchType === 'name' ? 'active' : ''}`}
                onClick={() => setSearchType('name')}
              >
                By Name
              </button>
            </div>
            <div className="search-input-group">
              <input
                type="text"
                className="search-input"
                placeholder={searchType === 'phone' ? 'Enter phone number...' : 'Enter donor name...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
              />
              <button
                type="button"
                className="search-btn"
                onClick={handleSearch}
                disabled={isSearching}
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </div>

            {/* Search Results */}
            {showResults && searchResults.length > 0 && (
              <div className="search-results">
                <h3>Select a Donor:</h3>
                <ul className="results-list">
                  {searchResults.map((donor) => (
                    <li
                      key={donor.id}
                      className="result-item"
                      onClick={() => selectDonor(donor)}
                    >
                      <span className="donor-name">
                        {donor.first_name} {donor.second_name} {donor.last_name}
                      </span>
                      <span className="donor-info">
                        {donor.contact} • {donor.blood_group}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Personal Information Section */}
        <div className="form-section">
          <h2 className="section-title">Personal Information</h2>
          {isReadonly && (
            <p className="readonly-notice">
              ℹ️ Personal information is loaded from member records and cannot be edited.
            </p>
          )}
          <div className="form-grid">
            <div className="form-group">
              <label>First Name *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
                required
              />
            </div>
            <div className="form-group">
              <label>Second Name</label>
              <input
                type="text"
                name="secondName"
                value={formData.secondName}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
              />
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
                required
              />
            </div>
            <div className="form-group">
              <label>Date of Birth *</label>
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
                required
              />
            </div>
            <div className="form-group">
              <label>Contact *</label>
              <input
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
              />
            </div>
            <div className="form-group">
              <label>Gender *</label>
              {isReadonly ? (
                <input
                  type="text"
                  value={formData.gender}
                  readOnly
                  className="readonly"
                />
              ) : (
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              )}
            </div>
            <div className="form-group">
              <label>Blood Group *</label>
              {isReadonly ? (
                <input
                  type="text"
                  value={formData.bloodGroup}
                  readOnly
                  className="readonly"
                />
              ) : (
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              )}
            </div>
            <div className="form-group full-width">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                readOnly={isReadonly}
                className={isReadonly ? 'readonly' : ''}
                rows={2}
              />
            </div>
          </div>
        </div>

        {/* Required Information Section (Nurse fills) */}
        <div className="form-section nurse-section">
          <h2 className="section-title">Required Information</h2>
          <p className="section-subtitle">To be filled by nurse after blood collection</p>
          <div className="form-grid">
            <div className="form-group">
              <label>Pack No *</label>
              <input
                type="text"
                name="packNo"
                value={formData.packNo}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Blood Pressure (B/P) *</label>
              <input
                type="text"
                name="bloodPressure"
                value={formData.bloodPressure}
                onChange={handleInputChange}
                placeholder="e.g., 120/80"
                required
              />
            </div>
            <div className="form-group">
              <label>Volume (ml) *</label>
              <input
                type="number"
                name="volume"
                value={formData.volume}
                onChange={handleInputChange}
                placeholder="e.g., 450"
                required
              />
            </div>
            <div className="form-group">
              <label>Screen By *</label>
              <input
                type="text"
                name="screenBy"
                value={formData.screenBy}
                onChange={handleInputChange}
                required
                readOnly
              />
            </div>
            <div className="form-group">
              <label>Donation Date *</label>
              <input
                type="date"
                name="donationDate"
                value={formData.donationDate}
                onChange={handleInputChange}
                required
                readOnly
              />
            </div>
            <div className="form-group">
              <label>Remark</label>
              <input
                type="text"
                name="remark"
                value={formData.remark}
                onChange={handleInputChange}
                placeholder="Optional remarks"
              />
            </div>
            <div className="form-group checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="signature"
                  checked={formData.signature}
                  onChange={handleInputChange}
                  required
                />
                <span>Donor Signature Obtained</span>
              </label>
            </div>
          </div>
        </div>

         {/* Validation Errors */}
        {(validation.ageError || validation.donationError || validation.duplicateError) && (
          <div className="validation-errors">
            {validation.ageError && (
              <div className="validation-error">
                <span className="error-icon">⚠️</span>
                {validation.ageError}
              </div>
            )}
            {validation.donationError && (
              <div className="validation-error">
                <span className="error-icon">⚠️</span>
                {validation.donationError}
              </div>
            )}
            {validation.duplicateError && (
              <div className="validation-error">
                <span className="error-icon">⚠️</span>
                {validation.duplicateError}
              </div>
            )}
          </div>
        )}

        {/* Age Display */}
        {formData.dob && (
          <div className="age-display">
            <span className={`age-badge ${validation.isAgeValid ? 'valid' : 'invalid'}`}>
              Age: {validation.age} years {validation.isAgeValid ? '✓' : '✗'}
            </span>
          </div>
        )}


        {/* Submit Button */}
        <div className="form-actions">
          <button
            type="submit"
            className="submit-btn"
            disabled={isSubmitting || !validation.canSubmit}
          >
            {isSubmitting ? 'Saving...' : 'Save Donation Record'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DonationForm;
