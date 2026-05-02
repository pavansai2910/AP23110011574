import { mockNotifications } from './mockData';

const API_URL = 'http://20.207.122.201/evaluation-service/notifications';

export const fetchNotifications = async (limit = 50, page = 1, type = null) => {
  try {
    let url = `${API_URL}?limit=${limit}&page=${page}`;
    if (type) {
      url += `&notification_type=${type}`;
    }
    
    // Add a short timeout to prevent hanging forever
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, { 
      signal: controller.signal,
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwYXZhbnNhaV9heXlhcHVzZXR0eUBzcm1hcC5lZHUuaW4iLCJleHAiOjE3Nzc3MDQzNTQsImlhdCI6MTc3NzcwMzQ1NCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjRhNjhiYjQzLTEzMDQtNDk1Ny1iNGE5LTdkMDE0YjllOTlhOCIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6InBhdmFuIHNhaSIsInN1YiI6ImZkNDE2YTJkLTk0ZDYtNDA2Zi1iOWMyLTQ3YWNmMjVkNDNmMiJ9LCJlbWFpbCI6InBhdmFuc2FpX2F5eWFwdXNldHR5QHNybWFwLmVkdS5pbiIsIm5hbWUiOiJwYXZhbiBzYWkiLCJyb2xsTm8iOiJhcDIzMTEwMDExNTc0IiwiYWNjZXNzQ29kZSI6IlFrYnB4SCIsImNsaWVudElEIjoiZmQ0MTZhMmQtOTRkNi00MDZmLWI5YzItNDdhY2YyNWQ0M2YyIiwiY2xpZW50U2VjcmV0IjoidkJrRmFFeWVqdmFBcXVIcyJ9.TBDPjRfBEbwtZ2NkRh5b_bcrS5RpjjY8OaWF7t5D27c',
        'accesscode': 'QkbpxH'
      }
    });
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      return data.notifications;
    } else {
      console.warn("API returned non-200, falling back to mock data");
      return getMockData(limit, page, type);
    }
  } catch (error) {
    console.warn("API fetch failed, falling back to mock data", error);
    return getMockData(limit, page, type);
  }
};

const getMockData = (limit, page, type) => {
  let data = [...mockNotifications];
  if (type) {
    data = data.filter(n => n.Type === type);
  }
  // Simplified pagination for mock
  const startIndex = (page - 1) * limit;
  return data.slice(startIndex, startIndex + limit);
};

const TYPE_WEIGHTS = {
  'Placement': 3,
  'Result': 2,
  'Event': 1
};

export const processPriorityInbox = (notifications, max = 10) => {
  // Sort notifications: Weight descending, then Timestamp descending
  const sorted = [...notifications].sort((a, b) => {
    const weightA = TYPE_WEIGHTS[a.Type] || 0;
    const weightB = TYPE_WEIGHTS[b.Type] || 0;
    
    if (weightA !== weightB) {
      return weightB - weightA;
    }
    
    const timeA = new Date(a.Timestamp.replace(' ', 'T')).getTime();
    const timeB = new Date(b.Timestamp.replace(' ', 'T')).getTime();
    return timeB - timeA;
  });
  
  return sorted.slice(0, max);
};
