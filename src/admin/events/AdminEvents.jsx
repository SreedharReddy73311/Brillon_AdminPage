import React, { useState, useEffect } from 'react';
import AdminEventDataStore from './AdminEventDataStore';
import EventRegistrationsModal from './EventRegistrationsModal';
import styles from './AdminEvents.module.css'; 

export default function AdminEvents({ token, theme }) {
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('2026-10-10');
  const [location, setLocation] = useState('Online');

  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editLocation, setEditLocation] = useState('');
  
  const [filterType, setFilterType] = useState('all'); // 'all', 'global', 'local'
  const [selectedDetailsEvent, setSelectedDetailsEvent] = useState(null);

  const cleanText = (text) => {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\[(?:cite|source):\s*\d+\]/gi, '').trim();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const cleanStr = cleanText(dateString);
    try {
      const dateObj = new Date(cleanStr);
      if (isNaN(dateObj.getTime())) return cleanStr;
      return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) { return cleanStr; }
  };

  const formatForDatePicker = (dateString) => {
    if (!dateString) return '';
    const cleanStr = cleanText(dateString);
    try {
      const dateObj = new Date(cleanStr);
      if (isNaN(dateObj.getTime())) return '';
      return dateObj.toISOString().split('T')[0];
    } catch (e) { return ''; }
  };

  return (
    <AdminEventDataStore token={token}>
      {({ events, registrations, loading, fetchEvents, fetchRegistrations, createEvent, updateEvent, deleteEvent }) => {
        
        useEffect(() => {
          fetchEvents();
          fetchRegistrations();
        }, [fetchEvents, fetchRegistrations]);

        const handleSubmit = async (e) => {
          e.preventDefault();
          const success = await createEvent({ title, description, date, location });
          if (success) {
            setTitle('');
            setDescription('');
            setShowForm(false);
            alert("✓ Event created successfully!");
          }
        };

        const handleUpdateSubmit = async (e) => {
          e.preventDefault();
          if (!editingEvent) return;
          const success = await updateEvent(editingEvent._id, {
            title: editTitle, description: editDescription, date: editDate, location: editLocation
          });
          if (success) {
            setEditingEvent(null);
            alert("✏️ Event records updated successfully!");
          }
        };

        const totalEventsCount = events.length;
        const globalEventsCount = events.filter(e => e.location?.toLowerCase().includes('online') || e.location?.toLowerCase().includes('global')).length;
        const localEventsCount = totalEventsCount - globalEventsCount;

        const filteredEvents = events.filter(e => {
          const isGlobal = e.location?.toLowerCase().includes('online') || e.location?.toLowerCase().includes('global');
          if (filterType === 'global') return isGlobal;
          if (filterType === 'local') return !isGlobal;
          return true;
        });

        return (
          <div className={styles.wrapper} data-theme={theme}>
            
            {/* METRICS ROW */}
            <div className={styles.metricsRowGrid}>
              <div 
                className={`${styles.summaryMetricCard} ${styles.clickableCard} ${filterType === 'all' ? styles.activeCardAll : ''}`}
                onClick={() => setFilterType('all')}
              >
                <div className={styles.metricCardLabel}>Total Events</div>
                <div className={styles.metricCardValue}>{totalEventsCount}</div>
                <span className={styles.metricCardHintText}>System Scheduled</span>
              </div>

              <div 
                className={`${styles.summaryMetricCard} ${styles.greenStatusBorder} ${styles.clickableCard} ${filterType === 'global' ? styles.activeCardVerified : ''}`}
                onClick={() => setFilterType('global')}
              >
                <div className={styles.metricCardLabel}>Global Events</div>
                <div className={`${styles.metricCardValue} ${styles.greenText}`}>{globalEventsCount}</div>
                <span className={`${styles.metricCardHintText} ${styles.greenSemiboldText}`}>Online Webinars</span>
              </div>

              <div 
                className={`${styles.summaryMetricCard} ${styles.orangeStatusBorder} ${styles.clickableCard} ${filterType === 'local' ? styles.activeCardUnverified : ''}`}
                onClick={() => setFilterType('local')}
              >
                <div className={styles.metricCardLabel}>Local Events</div>
                <div className={`${styles.metricCardValue} ${styles.orangeText}`}>{localEventsCount}</div>
                <span className={`${styles.metricCardHintText} ${styles.orangeSemiboldText}`}>Physical Venue</span>
              </div>
            </div>

            <div className={styles.actionBtnConsoleFlex}>
              {!showForm && (
                <button type="button" onClick={() => setShowForm(true)} className={`${styles.button} ${styles.btnOpenCreate}`}>
                  ➕ Schedule Event
                </button>
              )}
            </div>

            {/* 🌟 RECTIFIED: NO INLINE CSS MODAL OVERLAY (CREATE) */}
            {showForm && (
              <div className={styles.modalFixedOverlayContainer}>
                <div className={styles.modalFormContentBox}>
                  <div className={styles.cardHeadingFlexSpace}>
                    <h3>New Event Registry</h3>
                    <button 
                      type="button" 
                      onClick={() => setShowForm(false)} 
                      className={styles.btnCloseFormTextLink}
                    >
                      [ Close Panel ]
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className={styles.inlineFormVerticalWrap}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Title</label>
                      <input type="text" className={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter event title" required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Description</label>
                      <input type="text" className={styles.input} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter event description" required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Date</label>
                      <input type="date" className={styles.input} value={date} onChange={(e) => setDate(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Location Placement</label>
                      <input type="text" className={styles.input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Online or physical venue" required />
                    </div>

                    <div className={styles.modalActionButtonsFlexEnd}>
                      <button type="button" onClick={() => setShowForm(false)} className={styles.btnModalCancel}>Cancel</button>
                      <button type="submit" className={styles.btnModalSaveConfirm} disabled={loading}>Publish Event Link</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* 🌟 RECTIFIED: NO INLINE CSS MODAL OVERLAY (EDIT) */}
            {editingEvent && (
              <div className={styles.modalFixedOverlayContainer}>
                <div className={styles.modalFormContentBox}>
                  <div className={styles.cardHeadingFlexSpace}>
                    <h3>Update Event Details</h3>
                    <button 
                      type="button" 
                      onClick={() => setEditingEvent(null)} 
                      className={styles.btnCloseFormTextLink}
                    >
                      [ Close Panel ]
                    </button>
                  </div>

                  <form onSubmit={handleUpdateSubmit} className={styles.inlineFormVerticalWrap}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Event Title</label>
                      <input type="text" className={styles.input} value={editTitle} onChange={(e) => setEditTitle(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Description</label>
                      <input type="text" className={styles.input} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Scheduled Date</label>
                      <input type="date" className={styles.input} value={editDate} onChange={(e) => setEditDate(e.target.value)} required />
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>Location Placement</label>
                      <input type="text" className={styles.input} value={editLocation} onChange={(e) => setEditLocation(e.target.value)} required />
                    </div>

                    <div className={styles.modalActionButtonsFlexEnd}>
                      <button type="button" onClick={() => setEditingEvent(null)} className={styles.btnModalCancel}>Cancel</button>
                      <button type="submit" className={styles.btnModalSaveConfirm} disabled={loading}>Save Changes</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* EVENT DIRECTORY TABLE CARD */}
            <div className={styles.card}>
              <h3 className={styles.title}>Event Database Records</h3>
              {events.length === 0 ? (
                <p className={styles.emptyTableNoticeText}>No records found.</p>
              ) : (
                <div className={styles.tableScrollerOverflowContainer}>
                  <table className={styles.directoryBaseTable}>
                    <thead>
                      <tr>
                        <th>Event Title</th>
                        <th>Scheduled Date</th>
                        <th>Location Placement</th>
                        <th className={styles.textCenterAlignHeader}>Management Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEvents.map((evt, index) => (
                        <tr key={evt._id || index} className={index % 2 === 0 ? '' : styles.tableRowZebraBg}>
                          <td className={styles.boldRowCellText}>{cleanText(evt.title) || 'Untitled Event'}</td>
                          <td className={styles.slateRowCellText}>{formatDate(evt.date)}</td>
                          <td>{cleanText(evt.location)}</td>
                          <td>
                            <div className={styles.managementActionsBtnFlex}>
                              <button type="button" onClick={() => { setEditingEvent(evt); setEditTitle(cleanText(evt.title)); setEditDescription(cleanText(evt.description)); setEditDate(formatForDatePicker(evt.date)); setEditLocation(cleanText(evt.location)); }} className={styles.btnActionEditInline}>✏️ Edit</button>
                              <button type="button" onClick={() => setSelectedDetailsEvent(evt)} className={styles.btnActionDetailsInline} style={{ background: '#0ea5e9', color: '#fff', border: 'none', padding: '0.25rem 0.60rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 'bold' }}>📋 Details</button>
                              <button type="button" onClick={() => deleteEvent(evt._id)} className={styles.btnActionDeleteInline}>🗑 Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {selectedDetailsEvent && (
              <EventRegistrationsModal 
                eventId={selectedDetailsEvent._id}
                eventTitle={selectedDetailsEvent.title}
                registrations={registrations}
                onClose={() => setSelectedDetailsEvent(null)}
                theme={theme}
              />
            )}
          </div>
        );
      }}
    </AdminEventDataStore>
  );
}
