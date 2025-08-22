import { getStoredToken } from './authService';

const API_BASE_URL = import.meta.env.DEV ? 'http://localhost:3000' : 'https://eazrdaily.eazr.in';
const IS_DEVELOPMENT = import.meta.env.DEV;

// Simulated users data for development
const mockUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', phone: '1234567890', department: 'Engineering', jobLocation: 'New York', salary: 120000 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '9876543210', department: 'Marketing', jobLocation: 'San Francisco', salary: 95000 },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', phone: '5555555555', department: 'Sales', jobLocation: 'Chicago', salary: 85000 },
  { id: 4, name: 'Sarah Williams', email: 'sarah.w@example.com', phone: '4443332222', department: 'Human Resources', jobLocation: 'Boston', salary: 78000 },
  { id: 5, name: 'Michael Chen', email: 'mchen@example.com', phone: '7778889999', department: 'Engineering', jobLocation: 'Seattle', salary: 130000 },
  { id: 6, name: 'Emily Davis', email: 'emily.d@example.com', phone: '3332221111', department: 'Finance', jobLocation: 'Austin', salary: 92000 },
  { id: 7, name: 'David Wilson', email: 'dwilson@example.com', phone: '8887776666', department: 'Operations', jobLocation: 'Denver', salary: 88000 },
  { id: 8, name: 'Lisa Anderson', email: 'lisa.a@example.com', phone: '2223334444', department: 'Marketing', jobLocation: 'Los Angeles', salary: 89000 },
  { id: 9, name: 'Alex Kumar', email: 'akumar@example.com', phone: '9998887777', department: 'IT Support', jobLocation: 'Remote', salary: 75000 },
  { id: 10, name: 'Rachel Martinez', email: 'rmartinez@example.com', phone: '1112223333', department: 'Customer Service', jobLocation: 'Miami', salary: 65000 }
];

const handleApiError = (response) => {
  if (response.status === 401) throw new Error('Unauthorized: Please login again');
  if (response.status === 403) throw new Error('Access denied: Insufficient permissions');
  if (response.status === 404) throw new Error('User not found');
  throw new Error(`Request failed: ${response.statusText}`);
};

const getMockUser = (userId) => {
  const user = mockUsers.find(user => user.id === parseInt(userId));
  if (!user) throw new Error('User not found');
  return user;
};

export const fetchUsers = async () => {
  const token = getStoredToken();
  if (!token) throw new Error('No authentication token found');

  if (IS_DEVELOPMENT) {
    return { users: mockUsers, total: mockUsers.length };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) handleApiError(response);

    const data = await response.json();
    return { users: data.users || [], total: data.total || 0 };
  } catch (error) {
    if (IS_DEVELOPMENT) {
      return { users: mockUsers, total: mockUsers.length };
    }
    throw error;
  }
};

export const fetchUserById = async (userId) => {
  const token = getStoredToken();
  if (!token) throw new Error('No authentication token found');

  if (IS_DEVELOPMENT) {
    return getMockUser(userId);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) handleApiError(response);

    const data = await response.json();
    return data.user;
  } catch (error) {
    if (IS_DEVELOPMENT) {
      return getMockUser(userId);
    }
    throw error;
  }
}; 