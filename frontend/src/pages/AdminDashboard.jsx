import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Upload, Download, FileSpreadsheet, Users, Calendar, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const { token } = useContext(AuthContext);
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ totalPresent: 0, totalRegistered: 0 });
  const [branchFilter, setBranchFilter] = useState('All');
  const [manualRoll, setManualRoll] = useState('');
  const [requireName, setRequireName] = useState(false);
  const [customName, setCustomName] = useState('');
  const [pendingRollNumber, setPendingRollNumber] = useState('');
  const [dashboardError, setDashboardError] = useState('');

  const allBranchesList = ['All', 'CSE', 'CST', 'ECE', 'ECT', 'CIVIL', 'EEE', 'MECH', 'AIM', 'CAI', 'CSDS'];

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setDashboardError('');
    try {
      const res = await axios.get(`/api/attendance/today`, {
        headers: { 'x-auth-token': token }
      });
      const fetchedLogs = res.data;
      setLogs(fetchedLogs);

      // Calc stats
      const totalPresent = fetchedLogs.length;

      // Fetch total registered students
      let totalRegistered = 0;
      try {
        const countRes = await axios.get('/api/admin/students/count', {
          headers: { 'x-auth-token': token }
        });
        totalRegistered = countRes.data.count;
      } catch(e) { console.error(e); }

      setStats({
        totalPresent,
        totalRegistered
      });

    } catch (err) {
      console.error(err);
      setDashboardError(
        err.code === 'ERR_NETWORK'
          ? 'Cannot reach the server. Make sure the backend is running on port 5000.'
          : `Error loading data: ${err.response?.data?.msg || err.message}`
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      await axios.delete(`/api/attendance/${id}`, {
        headers: { 'x-auth-token': token }
      });
      fetchLogs(); // refresh the list
    } catch (err) {
      console.error(err);
      alert('Error deleting record');
    }
  };

  const handleManualMark = async (rollToMark = manualRoll, nameToUse = null) => {
    const rawRoll = rollToMark || manualRoll;
    if (!rawRoll.trim()) return;

    try {
      const payload = { rollNumber: rawRoll.toUpperCase() };
      if (nameToUse) payload.customName = nameToUse;

      const res = await axios.post('/api/attendance/mark', payload, {
        headers: { 'x-auth-token': token }
      });

      alert(`Success: ${res.data.msg}`);
      setRequireName(false);
      setCustomName('');
      setPendingRollNumber('');
      setManualRoll('');
      
      // refresh stats and logs
      fetchLogs();
    } catch (err) {
      if (err.response?.data?.requireName) {
        setRequireName(true);
        setPendingRollNumber(rawRoll.toUpperCase());
      } else {
        alert(`Error: ${err.response?.data?.msg || err.message}`);
      }
    }
  };

  const handleCustomNameSubmit = (e) => {
    e.preventDefault();
    if (customName.trim() && pendingRollNumber) {
      handleManualMark(pendingRollNumber, customName);
    }
  };

  const handleClearData = async () => {
    if (!window.confirm('WARNING: This will delete ALL imported students and today\'s attendance logs. Are you completely sure you want to wipe the session data?')) return;
    try {
      await axios.delete('/api/admin/students/clear', {
        headers: { 'x-auth-token': token }
      });
      fetchLogs();
      alert('All excel data and logs have been cleared.');
    } catch (err) {
      console.error(err);
      alert('Error clearing data');
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setUploadStatus('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setUploadStatus('Please select a file first.');
      return;
    }

    setIsUploading(true);
    setUploadStatus('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('/api/admin/upload-students', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-auth-token': token
        }
      });
      setUploadStatus(`Success: ${res.data.msg}`);
      setFile(null);
      // Reset file input
      document.getElementById('excel-upload').value = '';
      
      // IMPORTANT: refresh stats after upload
      fetchLogs();
    } catch (err) {
      setUploadStatus(`Error: ${err.response?.data?.msg || err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = (type, overrideBranch) => {
    let url = `/api/attendance/export/${type}?token=${token}`;
    const branchToUse = overrideBranch || branchFilter;
    if (branchToUse && branchToUse !== 'All') {
      url += `&branch=${branchToUse}`;
    }
    window.location.href = url;
  };


  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {dashboardError && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <span>⚠️ {dashboardError}</span>
          <button style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer', fontSize: '1.25rem', lineHeight: 1 }} onClick={() => setDashboardError('')}>✕</button>
        </div>
      )}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 style={{ marginBottom: 0 }}>Admin Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Manage students and view reports</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        
        {/* Upload Section */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div style={{ background: 'var(--bg-tertiary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
              <Upload size={20} color="var(--accent-primary)" />
            </div>
            <h3>Import Students</h3>
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Upload an Excel file (.xlsx) with columns: <strong>Roll Number</strong> and <strong>Name</strong>.
          </p>

          <form onSubmit={handleUpload}>
            <div className="form-group" style={{ marginBottom: '1rem', position: 'relative' }}>
              <input 
                type="file" 
                id="excel-upload"
                className="form-input" 
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                style={{ 
                   opacity: 0, 
                   position: 'absolute', 
                   top: 0, left: 0, right: 0, bottom: 0, 
                   width: '100%', height: '100%', cursor: 'pointer', zIndex: 10 
                }}
              />
              <div style={{ 
                background: 'var(--bg-primary)', 
                border: '2px dashed var(--border-color)', 
                padding: '1.5rem', 
                textAlign: 'center', 
                borderRadius: '0.5rem',
                color: file ? 'var(--accent-primary)' : 'var(--text-secondary)',
                fontWeight: file ? 'bold' : 'normal',
                transition: 'all 0.2s ease'
              }}>
                {file ? file.name : "Click to browse or drag file here"}
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                type="submit" 
                className="btn btn-primary flex-1" 
                disabled={isUploading || !file}
              >
                {isUploading ? 'Uploading...' : 'Upload Excel'}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                style={{ color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)', padding: '0.75rem' }}
                onClick={handleClearData}
                disabled={isUploading || stats.totalRegistered === 0}
                title="Wipe Excel Data"
              >
                <Trash2 size={18} />
              </button>
            </div>
            
            {uploadStatus && (
              <div style={{ marginTop: '1rem', fontSize: '0.875rem', padding: '0.5rem', background: 'var(--bg-primary)', borderRadius: '0.25rem', color: uploadStatus.includes('Error') ? 'var(--error)' : 'var(--success)' }}>
                {uploadStatus}
              </div>
            )}
          </form>

          <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
            <label className="form-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Add Roll No Manually</label>
            <div className="flex gap-2">
              <input 
                 type="text" 
                 className="form-input flex-1" 
                 placeholder="Enter Roll No" 
                 value={manualRoll}
                 onChange={e => setManualRoll(e.target.value.toUpperCase())}
                 onKeyDown={e => e.key === 'Enter' && handleManualMark()}
              />
              <button className="btn btn-secondary" onClick={() => handleManualMark()}>Mark</button>
            </div>
          </div>
          
          {requireName && (
            <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', border: '1px solid var(--warning)', marginTop: '1.5rem' }}>
              <h4 style={{ margin: 0, color: 'var(--warning)', marginBottom: '0.5rem' }}>Student Not Found</h4>
              <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
                Roll number <strong>{pendingRollNumber}</strong> is new. Please enter their name.
              </p>
              
              <form onSubmit={handleCustomNameSubmit}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Student Full Name"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    autoFocus
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    type="button" 
                    className="btn btn-secondary flex-1" 
                    onClick={() => { setRequireName(false); setPendingRollNumber(''); setCustomName(''); }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary flex-1">
                    Confirm
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Stats Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="flex items-center gap-2 mb-4">
            <div style={{ background: 'var(--bg-tertiary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
              <Calendar size={20} color="var(--success)" />
            </div>
            <h3>Overview</h3>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-around', background: 'var(--bg-primary)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>{stats.totalRegistered}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Registered</div>
            </div>
            <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 1rem' }}></div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success)' }}>{stats.totalPresent}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Total Present</div>
            </div>
          </div>

          {/* Quick Export Default Section */}
          <div style={{ marginTop: 'auto', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column' }}>
            <div className="flex gap-4 items-center justify-center">
              <button className="btn btn-secondary flex-1" style={{ padding: '0.75rem' }} onClick={() => handleDownload('excel')}>
                <FileSpreadsheet size={18} /> Excel
              </button>
              <button className="btn btn-secondary flex-1" style={{ padding: '0.75rem' }} onClick={() => handleDownload('pdf')}>
                <Download size={18} /> PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Branch PDF Download Section */}
      <div className="card">
        <label className="form-label" style={{ marginBottom: '1rem', display: 'block' }}>Quick Branch PDF Auto-Download</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'space-between', alignItems: 'center' }}>
          {allBranchesList.map(b => (
            <button 
              key={b} 
              type="button"
              className={`btn ${branchFilter === b ? 'btn-primary' : 'btn-secondary'} flex-1`}
              style={{ minWidth: '80px', textAlign: 'center', padding: '0.75rem' }}
              onClick={() => {
                setBranchFilter(b);
                handleDownload('pdf', b);
              }}
            >
              {b === 'All' ? 'All Branches' : b}
            </button>
          ))}
        </div>
      </div>

      {/* Data Table */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div style={{ background: 'var(--bg-tertiary)', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <Users size={20} color="var(--text-primary)" />
          </div>
          <h3>Attendance Logs (Today)</h3>
        </div>

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll Number</th>
                <th>Name</th>
                <th>Year</th>
                <th>Branch</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? logs.map((log) => (
                <tr key={log._id}>
                  <td><strong>{log.rollNumber}</strong></td>
                  <td>{log.studentName}</td>
                  <td>{log.year}</td>
                  <td>{log.branch}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td>
                    <button 
                      style={{ background: 'transparent', border: 'none', color: 'var(--error)', cursor: 'pointer', padding: '0.25rem' }} 
                      onClick={() => handleDelete(log._id)}
                      title="Delete Record"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                    No attendance records found for this date.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
