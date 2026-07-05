import React, { useState, useEffect, useContext } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle, XCircle, UserPlus, Loader2, AlertTriangle } from 'lucide-react';

const Scanner = () => {
  const { token } = useContext(AuthContext);
  const [scanResult, setScanResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [requireName, setRequireName] = useState(false);
  const [customName, setCustomName] = useState('');
  const [pendingRollNumber, setPendingRollNumber] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let html5QrcodeScanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: {width: 250, height: 250},
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA]
      },
      false
    );

    const onScanSuccess = (decodedText, decodedResult) => {
      // Prevent multiple rapid scans
      if (!loading && !requireName) {
        handleMarkAttendance(decodedText);
      }
    };

    html5QrcodeScanner.render(onScanSuccess, () => {});

    return () => {
      html5QrcodeScanner.clear().catch(error => {
        console.error("Failed to clear html5QrcodeScanner. ", error);
      });
    };
  }, [loading, requireName]);

  const handleMarkAttendance = async (rollNumber, nameToUse = null) => {
    setLoading(true);
    setErrorMsg('');
    setScanResult(null);

    try {
      const payload = { rollNumber };
      if (nameToUse) payload.customName = nameToUse;

      const res = await axios.post('/api/attendance/mark', payload, {
        headers: { 'x-auth-token': token }
      });

      setScanResult({
        success: true,
        data: res.data.data
      });
      setRequireName(false);
      setCustomName('');
      setPendingRollNumber('');

      // Auto clear success message after 3 seconds
      setTimeout(() => {
        setScanResult(null);
      }, 3000);

    } catch (err) {
      if (err.response?.data?.requireName) {
        setRequireName(true);
        setPendingRollNumber(rollNumber);
      } else {
        setScanResult({
          success: false,
          msg: err.response?.data?.msg || 'An error occurred'
        });
        setTimeout(() => {
          setScanResult(null);
        }, 3000);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCustomNameSubmit = (e) => {
    e.preventDefault();
    if (customName.trim() && pendingRollNumber) {
      handleMarkAttendance(pendingRollNumber, customName);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="card w-full max-w-md" style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2>Ready to Scan</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Show your QR code to the camera</p>
        </div>

        <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div id="reader" style={{ width: '100%', borderRadius: '1rem', overflow: 'hidden' }}></div>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 mb-4">
            <Loader2 className="animate-spin" />
            <span>Processing...</span>
          </div>
        )}

        {/* Scan Results Feedback */}
        {scanResult && scanResult.success && (
          <div className="alert alert-success animate-fade-in flex flex-col items-center text-center">
            <CheckCircle size={40} color="var(--success)" style={{ marginBottom: '0.5rem' }} />
            <h3 style={{ color: 'var(--success)' }}>Success!</h3>
            <p style={{ margin: '0.25rem 0' }}>{scanResult.data.studentName}</p>
            <p style={{ fontSize: '0.875rem', color: 'var(--bg-secondary)', padding: '0.25rem 0.5rem', background: '#6ee7b7', borderRadius: '0.25rem' }}>
              {scanResult.data.rollNumber} • {scanResult.data.year}
            </p>
          </div>
        )}

        {scanResult && !scanResult.success && (
          <div className={`alert ${scanResult.msg?.toLowerCase().includes('already') ? 'alert-warning' : 'alert-error'} animate-fade-in flex flex-col items-center text-center`} style={{
            backgroundColor: scanResult.msg?.toLowerCase().includes('already') ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            borderColor: scanResult.msg?.toLowerCase().includes('already') ? 'rgba(245, 158, 11, 0.2)' : 'rgba(239, 68, 68, 0.2)'
          }}>
            {scanResult.msg?.toLowerCase().includes('already') ? (
               <AlertTriangle size={40} color="var(--warning)" style={{ marginBottom: '0.5rem' }} />
            ) : (
               <XCircle size={40} color="var(--error)" style={{ marginBottom: '0.5rem' }} />
            )}
            <h3 style={{ color: scanResult.msg?.toLowerCase().includes('already') ? 'var(--warning)' : 'var(--error)', margin: 0 }}>
              {scanResult.msg?.toLowerCase().includes('already') ? 'Duplicate Scan' : 'Failed'}
            </h3>
            <p style={{ marginTop: '0.5rem', color: scanResult.msg?.toLowerCase().includes('already') ? 'var(--warning)' : 'inherit' }}>
               {scanResult.msg.replace('!', '')}
            </p>
          </div>
        )}

        {/* Missing Name Form */}
        {requireName && (
          <div className="glass-card animate-fade-in" style={{ padding: '1.5rem', border: '1px solid var(--warning)' }}>
            <div className="flex items-center justify-center gap-2 mb-4" style={{ color: 'var(--warning)' }}>
              <UserPlus size={24} />
              <h3 style={{ margin: 0, color: 'var(--warning)' }}>New Student</h3>
            </div>
            
            <p style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '0.875rem' }}>
              Roll number <strong>{pendingRollNumber}</strong> not found. Please enter name to register attendance.
            </p>
            
            <form onSubmit={handleCustomNameSubmit}>
              <div className="form-group">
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
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                  onClick={() => { setRequireName(false); setPendingRollNumber(''); setCustomName(''); }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Mark Present
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Scanner;
