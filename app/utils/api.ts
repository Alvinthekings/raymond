// Fetch all events for the event calendar
export const getEventsForCalendar = async () => {
  try {
    const response = await fetch(`${BASE_URL}/events`, {
      headers: API_CONFIG.headers,
    });
    const data = await response.json();
    if (response.ok && data.events) {
      return { success: true, events: data.events };
    } else {
      return { success: false, events: {}, message: data.message || 'No events found' };
    }
  } catch (error) {
    console.error('Get events error:', error);
    return { success: false, events: {}, message: 'Network error' };
  }
};

export const BASE_URL = "http://192.168.254.112:8000/api"; // Update this with your Laravel API URL

// API Configuration
export const API_CONFIG = {
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Authorization': '',
  },
};



// Auth token management
let authToken: string | null = null;

export const setAuthToken = (token: string) => {
  authToken = token;
  API_CONFIG.headers['Authorization'] = `Bearer ${token}`;
};

export const clearAuthToken = () => {
  authToken = null;
  API_CONFIG.headers['Authorization'] = '';
};

// Types
export interface ProductDetails {
  product_id: number;
  name: string;
  price: string;
  category: string;
  media?: string[];
  image?: string;
}

export interface BusinessDetails {
  id: number;
  name: string;
  image_url?: string;
  address?: string;
  category?: string;
  rating?: number;
  phone?: string;
  hours?: string;
  latitude?: number;
  longitude?: number;
}

export const loginUser = async ({ email, password }: { email: string; password: string }) => {
  try {
    const response = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: API_CONFIG.headers,
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();
    if (response.ok && result.success && result.user) {
      return { success: true, user: result.user };
    }
    return { success: false, message: result.message || 'Login failed' };
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, message: 'Network error' };
  }
};

// User registration
export const signupUser = async (userData: {
  email: string;
  username: string;
  password: string;
  role: string;
  business_permit?: any;
  mayors_permit?: any;
}) => {
  try {
    const formData = new FormData();
  formData.append('email', userData.email);
  formData.append('username', userData.username);
  formData.append('password', userData.password);
  formData.append('role', userData.role);

    if (userData.role === 'business_owner') {
      if (userData.business_permit) {
        formData.append('business_permit', {
          uri: userData.business_permit.uri,
          type: userData.business_permit.mimeType || 'application/pdf',
          name: userData.business_permit.name || 'business_permit.pdf',
        } as any);
      }
      if (userData.mayors_permit) {
        formData.append('mayors_permit', {
          uri: userData.mayors_permit.uri,
          type: userData.mayors_permit.mimeType || 'application/pdf',
          name: userData.mayors_permit.name || 'mayors_permit.pdf',
        } as any);
      }
    }

    const response = await fetch(`${BASE_URL}/register`, {
      method: 'POST',
      body: formData,
      headers: {
        ...API_CONFIG.headers,
        'Content-Type': 'multipart/form-data',
      },
    });

    const result = await response.json();
    return {
      success: response.ok,
      message: result.message,
      user: result.user,
    };
  } catch (error) {
    console.error('Signup error:', error);
    return { success: false, message: 'Network error' };
  }
};

// Get product details
export const getProductDetails = async (productId: number) => {
  try {
    const response = await fetch(`${BASE_URL}/products/${productId}`, {
      headers: API_CONFIG.headers,
    });
    const data = await response.json();
    
    if (response.ok) {
      return { success: true, product: data.data };
    } else {
      return { success: false, message: data.message || 'Product not found' };
    }
  } catch (error) {
    console.error('Get product details error:', error);
    return { success: false, message: 'Network error' };
  }
};

// Get business details
export const getBusinessDetails = async (name: string) => {
  try {
    const response = await fetch(`${BASE_URL}/businesses/${encodeURIComponent(name)}`, {
      headers: API_CONFIG.headers,
    });
    const data = await response.json();

    if (response.ok && data.data) {
      const business = {
        ...data.data,
        latitude: Number(data.data.latitude),
        longitude: Number(data.data.longitude),
      };
      return { success: true, business };
    } else {
      return { success: false, message: data.message || 'Business not found' };
    }
  } catch (error) {
    console.error('Get business details error:', error);
    return { success: false, message: 'Network error' };
  }
};

// Get all products
export const getProducts = async () => {
  try {
    const response = await fetch(`${BASE_URL}/products`, {
      headers: API_CONFIG.headers,
    });
    const data = await response.json();
    return response.ok ? { success: true, products: data.data } : { success: false, products: [] };
  } catch (error) {
    console.error('Get products error:', error);
    return { success: false, products: [] };
  }
};

// Add a new product
export const addProduct = async (productData: {
  business_id: string;
  name: string;
  price: string;
  category: string;
  media: string[];
}) => {
  try {
    const formData = new FormData();
    formData.append('business_id', productData.business_id);
    formData.append('name', productData.name);
    formData.append('price', productData.price);
    formData.append('category', productData.category);
    
    productData.media.forEach((uri, index) => {
      const isVideoFile = uri.endsWith('.mp4') || uri.endsWith('.mov');
      formData.append('media[]', {
        uri,
        type: isVideoFile ? 'video/mp4' : 'image/jpeg',
        name: `upload_${index}.${isVideoFile ? 'mp4' : 'jpg'}`,
      } as any);
    });

    const response = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      body: formData,
      headers: {
        ...API_CONFIG.headers,
        'Content-Type': 'multipart/form-data',
      },
    });

    const data = await response.json();
    
    if (response.ok) {
      return { success: true, product: data.data };
    } else {
      return { success: false, message: data.message || 'Failed to add product' };
    }
  } catch (error) {
    console.error('Add product error:', error);
    return { success: false, message: 'Network error' };
  }
};


