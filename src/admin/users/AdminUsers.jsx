/* src/admin/users/AdminUsers.jsx */

import React, { useState } from 'react';
import AdminUserDataStore from './AdminUserDataStore';
import styles from './AdminUsers.module.css';
import UserDetailsModal from './UserDetailsModal';

export default function AdminUsers({ token, onSimulateVerification, theme }) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showPurgeForm, setShowPurgeForm] = useState(false);
  const [selectedDetailsUser, setSelectedDetailsUser] = useState(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [purgeSearchInput, setPurgeSearchInput] = useState('');

  const [editingUser, setEditingUser] = useState(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all', 'verified', 'unverified'

  const cleanText = (text) => {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\[(?:cite|source):\s*\d+\]/gi, '').trim();
  };

  return (
    <AdminUserDataStore token={token}>
      {({ users, fetchingUsers, loading, statusMessage, capturedToken, createUser, updateUser, deleteUser, refreshUsers }) => {
        
        const totalUsersCount = users.length;
        const verifiedCount = users.filter(u => u.isVerified === true).length;
        const pendingCount = users.filter(u => u.isVerified !== true).length;

        const filteredUsers = users.filter(u => {
          if (filterType === 'verified') return u.isVerified === true;
          if (filterType === 'unverified') return u.isVerified !== true;
          return true;
        });

        const onCreateSubmit = async (e) => {
          e.preventDefault();
          const complete = await createUser(name, email);
          if (complete) {
            setName('');
            setEmail('');
            if (!capturedToken) setShowCreateForm(false);
          }
        };

        const onUpdateSubmit = async (e) => {
          e.preventDefault();
          if (!editingUser) return;
          const result = await updateUser(editingUser._id, { name: editName, email: editEmail });
          if (result.success) {
            setEditingUser(null);
            alert("✏️ User records updated successfully!");
          }
        };

        const handleDeleteClick = async (userId, userEmail) => {
          if (window.confirm(`Are you sure you want to drop user account data for: ${cleanText(userEmail)}?`)) {
            await deleteUser(userId);
          }
        };

        const handlePurgeSubmit = async (e) => {
          e.preventDefault();
          const cleanInput = purgeSearchInput.trim().toLowerCase();
          if (!cleanInput) return;

          const foundUser = users.find(u => 
            u.email.toLowerCase() === cleanInput || 
            (u.name && u.name.toLowerCase() === cleanInput) ||
            (u._id && u._id.toLowerCase() === cleanInput)
          );

          if (!foundUser) {
            alert(`✕ Clear Target Missing: No account matching "${purgeSearchInput}" found.`);
            return;
          }

          await handleDeleteClick(foundUser._id, foundUser.email);
          setPurgeSearchInput(''); 
          setShowPurgeForm(false);
        };

        return (
          <div className={styles.wrapper} data-theme={theme}>
            
            {/* STATUS METRICS GRID */}
            <div className={styles.metricsRowGrid}>
              <div 
                className={`${styles.summaryMetricCard} ${styles.clickableCard} ${filterType === 'all' ? styles.activeCardAll : ''}`}
                onClick={() => setFilterType('all')}
              >
                <div className={styles.metricCardLabel}>Total Users</div>
                <div className={styles.metricCardValue}>{totalUsersCount}</div>
                <span className={styles.metricCardHintText}>Registered Profiles</span>
              </div>

              <div 
                className={`${styles.summaryMetricCard} ${styles.greenStatusBorder} ${styles.clickableCard} ${filterType === 'verified' ? styles.activeCardVerified : ''}`}
                onClick={() => setFilterType('verified')}
              >
                <div className={styles.metricCardLabel}>Verified Gmail</div>
                <div className={`${styles.metricCardValue} ${styles.greenText}`}>{verifiedCount}</div>
                <span className={`${styles.metricCardHintText} ${styles.greenSemiboldText}`}>✓ Active Access Ready</span>
              </div>

              <div 
                className={`${styles.summaryMetricCard} ${styles.orangeStatusBorder} ${styles.clickableCard} ${filterType === 'unverified' ? styles.activeCardUnverified : ''}`}
                onClick={() => setFilterType('unverified')}
              >
                <div className={styles.metricCardLabel}>Not Verified Gmail</div>
                <div className={`${styles.metricCardValue} ${styles.orangeText}`}>{pendingCount}</div>
                <span className={`${styles.metricCardHintText} ${styles.orangeSemiboldText}`}>⚠️ Pending Activation</span>
              </div>
            </div>

            {/* ACTION CONSOLE */}
            <div className={styles.actionBtnConsoleFlex}>
              {!showCreateForm && (
                <button type="button" onClick={() => setShowCreateForm(true)} className={`${styles.button} ${styles.btnOpenCreate}`}>
                  ➕ Provision New User
                </button>
              )}
              {!showPurgeForm && (
                <button type="button" onClick={() => setShowPurgeForm(true)} className={`${styles.button} ${styles.btnOpenPurge}`}>
                  ⚠️ Open Quick Purge Panel
                </button>
              )}
            </div>

            {/* PROVISION USER POPUP MODAL */}
            {showCreateForm && (
              <div className={styles.modalFixedOverlayContainer}>
                <div className={styles.modalFormContentBox}>
                  <div className={styles.cardHeadingFlexSpace}>
                    <h3>Provision New User Account</h3>
                    <button type="button" onClick={() => { setShowCreateForm(false); setName(''); setEmail(''); }} className={styles.btnCloseFormTextLink}>
                      [ Close Panel ]
                    </button>
                  </div>

                  <form onSubmit={onCreateSubmit} className={styles.inlineFormVerticalWrap}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Full Name</label>
                      <input type="text" className={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter full name" required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Target Email Address</label>
                      <input type="email" className={styles.input} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" required />
                    </div>

                    <div className={styles.modalActionButtonsFlexEnd}>
                      <button type="button" onClick={() => { setShowCreateForm(false); setName(''); setEmail(''); }} className={styles.btnModalCancel}>Cancel</button>
                      <button type="submit" className={styles.btnModalSaveConfirm} disabled={loading}>
                        {loading ? 'Processing...' : '+ Create User'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* QUICK PURGE POPUP MODAL */}
            {showPurgeForm && (
              <div className={styles.modalFixedOverlayContainer}>
                <div className={styles.modalFormContentBox}>
                  <div className={styles.cardHeadingFlexSpace}>
                    <h3>Quick Purge Account</h3>
                    <button type="button" onClick={() => { setShowPurgeForm(false); setPurgeSearchInput(''); }} className={styles.btnCloseFormTextLink}>
                      [ Close Panel ]
                    </button>
                  </div>
                  
                  <form onSubmit={handlePurgeSubmit} className={styles.inlineFormVerticalWrap}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Target Identifier (User ID, Name, or Email)</label>
                      <input type="text" className={styles.input} value={purgeSearchInput} onChange={(e) => setPurgeSearchInput(e.target.value)} placeholder="Enter details..." required />
                    </div>

                    <div className={styles.modalActionButtonsFlexEnd}>
                      <button type="button" onClick={() => { setShowPurgeForm(false); setPurgeSearchInput(''); }} className={styles.btnModalCancel}>Cancel</button>
                      <button type="submit" className={styles.btnModalSaveConfirm} disabled={loading || users.length === 0}>
                        {loading ? 'Purging...' : '🗑 Delete User Account'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* USER DIRECTORY TABLE CARD */}
            <div className={styles.card}>
              <div className={styles.cardHeadingFlexSpace}>
                <h3 className={styles.title}>
                  User Directory
                  {filterType !== 'all' && (
                    <span style={{ fontSize: '0.85rem', fontWeight: 'normal', marginLeft: '0.75rem', color: '#64748b' }}>
                      ({filterType === 'verified' ? 'Showing: Verified' : 'Showing: Pending Verification'})
                    </span>
                  )}
                </h3>
                <button type="button" onClick={refreshUsers} disabled={fetchingUsers} className={styles.btnSyncRefreshList}>
                  {fetchingUsers ? 'Syncing...' : '🔄 Refresh List'}
                </button>
              </div>
              
              {users.length === 0 ? (
                <p className={styles.emptyTableNoticeText}>No records found inside user collections database pools.</p>
              ) : filteredUsers.length === 0 ? (
                <p className={styles.emptyTableNoticeText}>No users match the selected verification status filter.</p>
              ) : (
                <div className={styles.tableScrollerOverflowContainer}>
                  <table className={styles.directoryBaseTable}>
                    <thead>
                      <tr>
                        <th>Full Name</th>
                        <th>User ID</th>
                        <th>Email Address</th>
                        <th>Account Status</th>
                        <th>First Login?</th>
                        <th className={styles.textCenterAlignHeader}>Management Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user, index) => {
                        const verified = user.isVerified === true;
                        const firstLogin = user.isFirstLogin !== false;

                        return (
                          <tr key={user._id || index} className={index % 2 === 0 ? '' : styles.tableRowZebraBg}>
                            <td className={styles.boldRowCellText}>{cleanText(user.name) || 'N/A'}</td>
                            <td>
                              <span className={styles.monospaceIdRowCell}>
                                {cleanText(user._id) || 'N/A'}
                              </span>
                            </td>
                            <td className={styles.slateRowCellText}>{cleanText(user.email)}</td>
                            <td>
                              <span className={`${styles.badgeBaseStatus} ${verified ? styles.badgeActiveGreen : styles.badgePendingRed}`}>
                                {verified ? 'ACTIVE (VERIFIED)' : 'PENDING'}
                              </span>
                            </td>
                            <td>
                              <span className={`${styles.badgeBaseStatus} ${firstLogin ? styles.badgeYesGold : styles.badgeNoBlue}`}>
                                {firstLogin ? 'YES' : 'NO'}
                              </span>
                            </td>
                            <td>
                              <div className={styles.managementActionsBtnFlex}>
                                <button type="button" onClick={() => { setEditingUser(user); setEditName(cleanText(user.name) || ''); setEditEmail(cleanText(user.email) || ''); }} className={styles.btnActionEditInline}>✏️ Edit</button>
                                <button type="button" onClick={() => setSelectedDetailsUser(user)} className={styles.btnActionDetailsInline} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.25rem 0.60rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold' }}>📋 Details</button>
                                <button type="button" onClick={() => handleDeleteClick(user._id, user.email)} className={styles.btnActionDeleteInline}>🗑 Delete</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* EDIT POPUP OVERLAY */}
            {editingUser && (
              <div className={styles.modalFixedOverlayContainer}>
                <div className={styles.modalFormContentBox}>
                  <h3 className={styles.title}>Update User Info</h3>
                  <form onSubmit={onUpdateSubmit} className={styles.inlineFormVerticalWrap}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Full Name</label>
                      <input type="text" className={styles.input} value={editName} onChange={(e) => setEditName(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Email Address</label>
                      <input type="email" className={styles.input} value={editEmail} onChange={(e) => setEditEmail(e.target.value)} required />
                    </div>
                    <div className={styles.modalActionButtonsFlexEnd}>
                      <button type="button" onClick={() => setEditingUser(null)} className={styles.btnModalCancel}>Cancel</button>
                      <button type="submit" className={styles.btnModalSaveConfirm}>Save Changes</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {selectedDetailsUser && (
              <UserDetailsModal 
                user={selectedDetailsUser}
                token={token}
                onClose={() => setSelectedDetailsUser(null)}
                theme={theme}
              />
            )}

          </div>
        );
      }}
    </AdminUserDataStore>
  );
}
