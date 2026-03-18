/**
 * All API calls in one file. Uses native fetch().
 */
const BASE = 'http://localhost:8000/api/v1'

const getToken = () => localStorage.getItem('covid_xray_token')

const authHeaders = () => ({
  'Authorization': `Bearer ${getToken()}`,
  'Content-Type': 'application/json'
})

const authHeadersMultipart = () => ({
  'Authorization': `Bearer ${getToken()}`
})

const handleResponse = async (res) => {
  if (res.status === 401) {
    localStorage.removeItem('covid_xray_token')
    window.location.href = '/login'
    return
  }
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail || 'Request failed')
  return data
}

// Auth
export const loginApi = (email, password) =>
  fetch(`${BASE}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  }).then(handleResponse)

export const registerApi = (data) =>
  fetch(`${BASE}/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse)

export const getMeApi = () =>
  fetch(`${BASE}/auth/me`, { headers: authHeaders() }).then(handleResponse)

// Patient
export const saveProfileApi = (data) =>
  fetch(`${BASE}/patients/profile`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(data)
  }).then(handleResponse)

export const getMyProfileApi = () =>
  fetch(`${BASE}/patients/profile`, { headers: authHeaders() }).then(handleResponse)

export const addConditionApi = (data) =>
  fetch(`${BASE}/patients/profile/conditions`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(data)
  }).then(handleResponse)

export const removeConditionApi = (id) =>
  fetch(`${BASE}/patients/profile/conditions/${id}`, {
    method: 'DELETE', headers: authHeaders()
  }).then(handleResponse)

export const getPatientFullApi = (patientId) =>
  fetch(`${BASE}/patients/${patientId}/full`, { headers: authHeaders() }).then(handleResponse)

// Records
export const uploadRecordApi = (formData) =>
  fetch(`${BASE}/records/upload`, {
    method: 'POST', headers: authHeadersMultipart(), body: formData
  }).then(handleResponse)

export const getMyRecordsApi = () =>
  fetch(`${BASE}/records/mine`, { headers: authHeaders() }).then(handleResponse)

export const getPatientRecordsApi = (patientId) =>
  fetch(`${BASE}/records/patient/${patientId}`, { headers: authHeaders() }).then(handleResponse)

// Scans
export const submitScanApi = (formData) =>
  fetch(`${BASE}/scans/submit`, {
    method: 'POST', headers: authHeadersMultipart(), body: formData
  }).then(handleResponse)

export const getScanResultApi = (scanId) =>
  fetch(`${BASE}/scans/${scanId}/result`, { headers: authHeaders() }).then(handleResponse)

export const getMyScansApi = () =>
  fetch(`${BASE}/scans/mine`, { headers: authHeaders() }).then(handleResponse)

export const getUnreviewedScansApi = () =>
  fetch(`${BASE}/scans/unreviewed`, { headers: authHeaders() }).then(handleResponse)

export const reviewScanApi = (scanId, data) =>
  fetch(`${BASE}/scans/${scanId}/radiologist-review`, {
    method: 'PUT', headers: authHeaders(), body: JSON.stringify(data)
  }).then(handleResponse)

// Appointments
export const getMyAppointmentsApi = () =>
  fetch(`${BASE}/appointments/mine`, { headers: authHeaders() }).then(handleResponse)

export const getDoctorQueueApi = () =>
  fetch(`${BASE}/appointments/doctor-queue`, { headers: authHeaders() }).then(handleResponse)

export const getAppointmentApi = (id) =>
  fetch(`${BASE}/appointments/${id}`, { headers: authHeaders() }).then(handleResponse)

export const confirmAppointmentApi = (id) =>
  fetch(`${BASE}/appointments/${id}/confirm`, {
    method: 'PUT', headers: authHeaders()
  }).then(handleResponse)

export const updateAppointmentStatusApi = (id, status) =>
  fetch(`${BASE}/appointments/${id}/status`, {
    method: 'PUT', headers: authHeaders(), body: JSON.stringify({ status })
  }).then(handleResponse)

export const saveNotesApi = (id, data) =>
  fetch(`${BASE}/appointments/${id}/notes`, {
    method: 'POST', headers: authHeaders(), body: JSON.stringify(data)
  }).then(handleResponse)

export const getNotesApi = (id) =>
  fetch(`${BASE}/appointments/${id}/notes`, { headers: authHeaders() }).then(handleResponse)

// Admin
export const getAdminStatsApi = () =>
  fetch(`${BASE}/admin/stats`, { headers: authHeaders() }).then(handleResponse)

export const getAdminPatientsApi = () =>
  fetch(`${BASE}/admin/patients`, { headers: authHeaders() }).then(handleResponse)

export const getDoctorsApi = () =>
  fetch(`${BASE}/doctors`, { headers: authHeaders() }).then(handleResponse)

export const toggleDoctorAvailabilityApi = (id) =>
  fetch(`${BASE}/doctors/${id}/availability`, {
    method: 'PUT', headers: authHeaders()
  }).then(handleResponse)
