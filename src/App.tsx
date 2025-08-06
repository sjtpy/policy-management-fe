import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import './index.css';

// API service
const API_BASE_URL = 'http://localhost:3001/api';

const createApiService = () => {
  const companyId = localStorage.getItem('companyId') || '20957f2f-5279-4a2f-8caf-c893a802b85e';

  return {
    async getPolicies() {
      const response = await axios.get(`${API_BASE_URL}/policies`, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    },

    async getPolicyById(policyId: string) {
      const response = await axios.get(`${API_BASE_URL}/policies/${policyId}`, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    },

    async getEmployeeById(employeeId: string) {
      const response = await axios.get(`${API_BASE_URL}/employees/${employeeId}`, {
        headers: {
          'X-Company-ID': '20957f2f-5279-4a2f-8caf-c893a802b85e'
        }
      });
      return response.data;
    },

    async createEmployee(employeeData: { name: string; email: string; role: string }) {
      const response = await axios.post(`${API_BASE_URL}/employees`, employeeData, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    },

    async createPolicy(policyData: {
      templateId?: string;
      name: string;
      type: string;
      version: string;
      content: string;
      configuration?: any;
      status?: string
    }) {
      const response = await axios.post(`${API_BASE_URL}/policies`, policyData, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    },

    async getEmployees() {
      const response = await axios.get(`${API_BASE_URL}/employees`, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    },

    async getMyAcknowledgments(employeeId: string) {
      const response = await axios.get(`${API_BASE_URL}/acknowledgments?employeeId=${employeeId}`, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    },

    async completeAcknowledgment(acknowledgmentId: string) {
      const response = await axios.patch(`${API_BASE_URL}/acknowledgments/${acknowledgmentId}/complete`, {}, {
        headers: {
          'X-Company-ID': companyId
        }
      });
      return response.data;
    }
  };
};

// Initial service for login (using default company ID)
const apiService = createApiService();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });

  const [userRole, setUserRole] = useState(() => {
    return localStorage.getItem('userRole') || 'HR';
  });

  const [employeeId, setEmployeeId] = useState(() => {
    return localStorage.getItem('employeeId') || '';
  });

  const handleLogin = (role: string, companyId: string, employeeId: string) => {
    setIsAuthenticated(true);
    setUserRole(role);
    setEmployeeId(employeeId);
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userRole', role);
    localStorage.setItem('companyId', companyId);
    localStorage.setItem('employeeId', employeeId);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserRole('HR');
    setEmployeeId('');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    localStorage.removeItem('companyId');
    localStorage.removeItem('employeeId');
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <div className="App">
        <header className="App-header">
          <div className="header-left">
            <h1>Policy Management System</h1>
            <span className="user-role">Logged in as: {userRole}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </header>
        <Navigation userRole={userRole} />
        <main className="main-content">
          <Routes>
            <Route path="/" element={
              userRole === 'HR' ?
                <Navigate to="/policies" replace /> :
                userRole === 'SALES' ?
                  <Navigate to="/my-policies" replace /> :
                  <Navigate to="/employees" replace />
            } />
            <Route path="/policies" element={<Policies userRole={userRole} />} />
            <Route path="/acknowledgments" element={
              userRole === 'SALES' ?
                <Navigate to="/my-policies" replace /> :
                <Acknowledgments userRole={userRole} />
            } />
            <Route path="/templates" element={<Templates userRole={userRole} />} />
            <Route path="/employees" element={<Employees userRole={userRole} />} />
            <Route path="/my-policies" element={<MyPolicies userRole={userRole} />} />
            <Route path="*" element={
              userRole === 'HR' ?
                <Navigate to="/policies" replace /> :
                userRole === 'SALES' ?
                  <Navigate to="/my-policies" replace /> :
                  <Navigate to="/employees" replace />
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function Navigation({ userRole }: { userRole: string }) {
  const location = useLocation();

  let navItems: { path: string; label: string }[] = [];

  // HR users only see Policies
  if (userRole === 'HR') {
    navItems = [
      { path: '/policies', label: 'Policies' }
    ];
  } else if (userRole === 'SALES') {
    // SALES users see their required policies to acknowledge
    navItems = [
      { path: '/my-policies', label: 'My Policies' }
    ];
  } else {
    // EXECUTIVE users see Acknowledgments, Templates, and Employees
    navItems = [
      { path: '/acknowledgments', label: 'Acknowledgments' },
      { path: '/templates', label: 'Templates' },
      { path: '/employees', label: 'Employees' }
    ];
  }

  return (
    <nav className="navigation">
      {navItems.map(item => (
        <Link
          key={item.path}
          to={item.path}
          className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

function Login({ onLogin }: { onLogin: (role: string, companyId: string, employeeId: string) => void }) {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || password !== '123') {
      setError('Invalid user ID or password');
      return;
    }

    try {
      setLoading(true);
      setError('');

      console.log('Attempting to login with employee ID:', userId);
      console.log('Using company ID:', '20957f2f-5279-4a2f-8caf-c893a802b85e');

      // Fetch employee info from backend
      const employee = await apiService.getEmployeeById(userId);

      console.log('Employee data received:', employee);

      if (employee) {
        onLogin(employee.role, employee.companyId, employee.id);
      } else {
        setError('Employee not found');
      }
    } catch (err: any) {
      console.error('Login error details:', err);
      console.error('Error response:', err.response?.data);
      console.error('Error status:', err.response?.status);

      if (err.response?.status === 404) {
        setError('Employee not found. Please check your employee ID.');
      } else if (err.response?.status === 400) {
        setError('Invalid employee ID format.');
      } else {
        setError(`Failed to authenticate: ${err.response?.data?.error || err.message || 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <header className="login-header">
        <h1>Policy Management System</h1>
      </header>
      <div className="login-form">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <label>User ID:</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter your employee ID"
              required
            />
          </div>
          <div>
            <label>Password:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="hint">Hint: Any user ID with password "123"</p>
      </div>
    </div>
  );
}

function Policies({ userRole }: { userRole: string }) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    type: 'INFOSEC',
    version: '1.0',
    content: '',
    templateId: '',
    configuration: '',
    status: 'DRAFT'
  });

  useEffect(() => {
    const companyId = localStorage.getItem('companyId') || '';
    if (companyId) {
      fetchPolicies();
    }
  }, []);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      console.log('Fetching policies from:', `${API_BASE_URL}/policies`);
      const dynamicApiService = createApiService();
      const data = await dynamicApiService.getPolicies();
      console.log('Policies fetched:', data);
      setPolicies(data);
      setError('');
    } catch (err: any) {
      console.error('Error fetching policies:', err);
      setError(`Failed to fetch policies: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const apiService = createApiService();

      // Parse configuration if provided
      const policyData = {
        ...createForm,
        configuration: createForm.configuration ? JSON.parse(createForm.configuration) : undefined
      };

      await apiService.createPolicy(policyData);
      setShowCreateForm(false);
      setCreateForm({ name: '', type: 'INFOSEC', version: '1.0', content: '', templateId: '', configuration: '', status: 'DRAFT' });
      fetchPolicies(); // Refresh the list
    } catch (err: any) {
      console.error('Error creating policy:', err);
      if (err.message && err.message.includes('JSON')) {
        setError('Invalid JSON in configuration field. Please check the format.');
      } else {
        setError(`Failed to create policy: ${err.response?.data?.error || err.message || 'Unknown error'}`);
      }
    }
  };

  // Filter policies based on role
  const getRolePolicies = () => {
    const rolePolicyMapping: any = {
      'HR': ['DATA_PRIVACY', 'ACCEPTABLE_USE', 'INFOSEC'],
      'ENGINEERING': ['INFOSEC', 'ACCEPTABLE_USE', 'CRYPTOGRAPHIC', 'DATA_PRIVACY'],
      'SALES': ['ACCEPTABLE_USE'],
      'EXECUTIVE': ['CRYPTOGRAPHIC']
    };

    if (userRole === 'HR' || userRole === 'EXECUTIVE') {
      return policies; // HR and Executive can see all policies
    }

    const allowedTypes = rolePolicyMapping[userRole] || [];
    return policies.filter((policy: any) => allowedTypes.includes(policy.type));
  };

  const filteredPolicies = getRolePolicies();

  return (
    <div className="page">
      <div className="page-header">
        <h2>Policies</h2>
        {userRole === 'HR' && (
          <button
            className="btn-primary"
            onClick={() => setShowCreateForm(true)}
          >
            Create Policy
          </button>
        )}
      </div>
      <div className="content">
        {loading && <div className="loading">Loading policies...</div>}
        {error && <div className="error-message">{error}</div>}

        {showCreateForm && (
          <div className="create-form-overlay">
            <div className="create-form">
              <h3>Create New Policy</h3>
              <form onSubmit={handleCreatePolicy}>
                <div>
                  <label>Name:</label>
                  <input
                    type="text"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="Enter policy name"
                    required
                  />
                </div>
                <div>
                  <label>Type:</label>
                  <select
                    value={createForm.type}
                    onChange={(e) => setCreateForm({ ...createForm, type: e.target.value })}
                    required
                  >
                    <option value="INFOSEC">Infosec</option>
                    <option value="ACCEPTABLE_USE">Acceptable Use</option>
                    <option value="CRYPTOGRAPHIC">Cryptographic</option>
                    <option value="DATA_PRIVACY">Data Privacy</option>
                  </select>
                </div>
                <div>
                  <label>Version:</label>
                  <input
                    type="text"
                    value={createForm.version}
                    onChange={(e) => setCreateForm({ ...createForm, version: e.target.value })}
                    placeholder="e.g., 1.0"
                    required
                  />
                </div>
                <div>
                  <label>Content:</label>
                  <textarea
                    value={createForm.content}
                    onChange={(e) => setCreateForm({ ...createForm, content: e.target.value })}
                    placeholder="Enter policy content"
                    rows={6}
                    required
                  />
                </div>
                <div>
                  <label>Template ID (optional):</label>
                  <input
                    type="text"
                    value={createForm.templateId}
                    onChange={(e) => setCreateForm({ ...createForm, templateId: e.target.value })}
                    placeholder="Enter template ID if based on template"
                  />
                </div>
                <div>
                  <label>Configuration (JSON):</label>
                  <textarea
                    value={createForm.configuration}
                    onChange={(e) => setCreateForm({ ...createForm, configuration: e.target.value })}
                    placeholder="Enter policy configuration (JSON)"
                    rows={4}
                  />
                </div>
                <div>
                  <label>Status:</label>
                  <select
                    value={createForm.status}
                    onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                    required
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PENDING_APPROVAL">Pending Approval</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Create</button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="policies-list">
            {filteredPolicies.length === 0 ? (
              <p>No policies found for your role.</p>
            ) : (
              filteredPolicies.map((policy: any) => (
                <div key={policy.id} className="policy-card">
                  <div className="policy-header">
                    <h3>{policy.name}</h3>
                    <span className={`status ${policy.status?.toLowerCase()}`}>
                      {policy.status}
                    </span>
                  </div>
                  <div className="policy-details">
                    <p><strong>Type:</strong> {policy.type}</p>
                    <p><strong>Version:</strong> {policy.version}</p>
                    {policy.needsUpgrade && (
                      <p className="upgrade-notice">
                        ⚠️ New template version available: {policy.latestTemplateVersion}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Acknowledgments({ userRole }: { userRole: string }) {
  return (
    <div className="page">
      <div className="page-header">
        <h2>Acknowledgments</h2>
        {userRole === 'HR' && (
          <button className="btn-primary">Create Acknowledgment</button>
        )}
      </div>
      <div className="content">
        <p>Acknowledgment management page - coming soon</p>
      </div>
    </div>
  );
}

function Templates({ userRole }: { userRole: string }) {
  return (
    <div className="page">
      <div className="page-header">
        <h2>Templates</h2>
        {userRole === 'HR' && (
          <button className="btn-primary">Create Template</button>
        )}
      </div>
      <div className="content">
        <p>Template management page - coming soon</p>
      </div>
    </div>
  );
}

function Employees({ userRole }: { userRole: string }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    role: 'HR'
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const apiService = createApiService();
      const data = await apiService.getEmployees();
      setEmployees(data);
      setError('');
    } catch (err: any) {
      console.error('Error fetching employees:', err);
      setError(`Failed to fetch employees: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const apiService = createApiService();
      await apiService.createEmployee(createForm);
      setShowCreateForm(false);
      setCreateForm({ name: '', email: '', role: 'HR' });
      fetchEmployees(); // Refresh the list
    } catch (err: any) {
      console.error('Error creating employee:', err);
      setError(`Failed to create employee: ${err.response?.data?.error || err.message || 'Unknown error'}`);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Employees</h2>
        {userRole === 'EXECUTIVE' && (
          <button
            className="btn-primary"
            onClick={() => setShowCreateForm(true)}
          >
            Create Employee
          </button>
        )}
      </div>
      <div className="content">
        {loading && <div className="loading">Loading employees...</div>}
        {error && <div className="error-message">{error}</div>}

        {showCreateForm && (
          <div className="create-form-overlay">
            <div className="create-form">
              <h3>Create New Employee</h3>
              <form onSubmit={handleCreateEmployee}>
                <div>
                  <label>Name:</label>
                  <input
                    type="text"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="Enter employee name"
                    required
                  />
                </div>
                <div>
                  <label>Email:</label>
                  <input
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    placeholder="Enter employee email"
                    required
                  />
                </div>
                <div>
                  <label>Role:</label>
                  <select
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    required
                  >
                    <option value="HR">HR</option>
                    <option value="ENGINEERING">Engineering</option>
                    <option value="SALES">Sales</option>
                    <option value="EXECUTIVE">Executive</option>
                  </select>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn-primary">Create</button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {!loading && !error && (
          <div className="employees-list">
            {employees.length === 0 ? (
              <p>No employees found.</p>
            ) : (
              employees.map((employee: any) => (
                <div key={employee.id} className="employee-card">
                  <div className="employee-header">
                    <h3>{employee.name}</h3>
                    <span className="role-badge">{employee.role}</span>
                  </div>
                  <div className="employee-details">
                    <p><strong>Email:</strong> {employee.email}</p>
                    <p><strong>ID:</strong> {employee.id}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function MyPolicies({ userRole }: { userRole: string }) {
  const [policies, setPolicies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const employeeId = localStorage.getItem('employeeId') || '';
    if (employeeId) {
      fetchMyPolicies();
    }
  }, []);

  const fetchMyPolicies = async () => {
    try {
      setLoading(true);
      const apiService = createApiService();
      const acknowledgments = await apiService.getMyAcknowledgments(localStorage.getItem('employeeId') || '');

      // Fetch policy details for each acknowledgment
      const acknowledgmentsWithPolicyDetails = await Promise.all(
        acknowledgments.map(async (acknowledgment: any) => {
          try {
            const policy = await apiService.getPolicyById(acknowledgment.policyId);
            return {
              ...acknowledgment,
              policyName: policy.name,
              policyType: policy.type,
              policyVersion: policy.version,
              policyContent: policy.content,
              policyConfiguration: policy.configuration
            };
          } catch (err) {
            console.error('Error fetching policy details:', err);
            return {
              ...acknowledgment,
              policyName: 'Unknown Policy',
              policyType: 'Unknown',
              policyVersion: 'Unknown',
              policyContent: 'Content not available',
              policyConfiguration: {}
            };
          }
        })
      );

      setPolicies(acknowledgmentsWithPolicyDetails);
      setError('');
    } catch (err: any) {
      console.error('Error fetching my policies:', err);
      setError(`Failed to fetch my policies: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteAcknowledgment = async (acknowledgmentId: string) => {
    try {
      const apiService = createApiService();
      await apiService.completeAcknowledgment(acknowledgmentId);
      fetchMyPolicies(); // Refresh the list
    } catch (err: any) {
      console.error('Error completing acknowledgment:', err);
      setError(`Failed to complete acknowledgment: ${err.response?.data?.error || err.message || 'Unknown error'}`);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Policies</h2>
      </div>
      <div className="content">
        {loading && <div className="loading">Loading policies...</div>}
        {error && <div className="error-message">{error}</div>}

        {!loading && !error && (
          <div className="policies-list">
            {policies.length === 0 ? (
              <p>You have no policies to acknowledge.</p>
            ) : (
              policies.map((acknowledgment: any) => (
                <div key={acknowledgment.id} className="policy-card">
                  <div className="policy-header">
                    <h3>{acknowledgment.policyName}</h3>
                    <span className={`status ${acknowledgment.status?.toLowerCase()}`}>
                      {acknowledgment.status}
                    </span>
                  </div>
                  <div className="policy-details">
                    <p><strong>Type:</strong> {acknowledgment.policyType}</p>
                    <p><strong>Version:</strong> {acknowledgment.policyVersion}</p>
                    <p><strong>Content:</strong> {acknowledgment.policyContent}</p>
                    <p><strong>Configuration:</strong> {JSON.stringify(acknowledgment.policyConfiguration)}</p>
                    <p><strong>Created At:</strong> {new Date(acknowledgment.createdAt).toLocaleDateString()}</p>
                    <p><strong>Due Date:</strong> {new Date(acknowledgment.dueDate).toLocaleDateString()}</p>
                    <p><strong>Status:</strong> {acknowledgment.status}</p>
                    {acknowledgment.status === 'PENDING' && (
                      <button
                        className="btn-primary"
                        onClick={() => handleCompleteAcknowledgment(acknowledgment.id)}
                      >
                        I Agree
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
