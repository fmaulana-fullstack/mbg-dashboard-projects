import { api } from './apiClient';

export interface ActivityLog {
  id: string;
  type: 'order' | 'delivery' | 'payment' | 'inventory' | 'dapur' | 'supplier' | 'production' | 'stock' | 'purchase' | 'sales' | 'invoice' | 'asset' | 'user' | 'system';
  message: string;
  time: string;
  status: 'completed' | 'pending' | 'warning' | 'error' | 'processing';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  amount?: number;
  referenceNumber?: string;
  userName?: string;
  userRole?: string;
}

export interface ActivityStats {
  byType: Array<{
    _id: string;
    count: number;
    totalAmount: number;
  }>;
  byStatus: Array<{
    _id: string;
    count: number;
  }>;
  dailyTrend: Array<{
    _id: string;
    count: number;
    totalAmount: number;
  }>;
  totalActivities: number;
  dateRange: {
    start: string;
    end: string;
    days: number;
  };
}

export interface RecentActivitiesResponse {
  activities: ActivityLog[];
  total: number;
  dateRange: {
    start: string;
    end: string;
    days: number;
  };
}

class ActivityLogService {
  // Get recent activities for dashboard
  async getRecentActivities(limit: number = 20, days: number = 7): Promise<RecentActivitiesResponse> {
    try {
      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        days: days.toString()
      });
      const response = await api.get<RecentActivitiesResponse>(`/activity-logs/recent?${queryParams}`);

      if (response && response.activities) {
        return response;
      } else {
        throw new Error('Failed to fetch recent activities - invalid response');
      }
    } catch (error) {
      console.error('Error fetching recent activities:', error);
      // Return empty activities instead of throwing
      return {
        activities: [],
        total: 0,
        dateRange: {
          start: new Date().toISOString(),
          end: new Date().toISOString(),
          days
        }
      };
    }
  }

  // Get activity statistics for dashboard
  async getActivityStats(days: number = 30): Promise<ActivityStats> {
    try {
      const queryParams = new URLSearchParams({
        days: days.toString()
      });
      const response = await api.get<ActivityStats>(`/activity-logs/stats?${queryParams}`);

      if (response && response.byType) {
        return response;
      } else {
        throw new Error('Failed to fetch activity stats - invalid response');
      }
    } catch (error) {
      console.error('Error fetching activity stats:', error);
      // Return default stats instead of throwing
      return {
        byType: [],
        byStatus: [],
        dailyTrend: [],
        totalActivities: 0,
        dateRange: {
          start: new Date().toISOString(),
          end: new Date().toISOString(),
          days
        }
      };
    }
  }

  // Create activity log entry (for other services to use)
  async createActivityLog(data: {
    type: ActivityLog['type'];
    action: string;
    module: string;
    message: string;
    details?: any;
    status?: ActivityLog['status'];
    priority?: ActivityLog['priority'];
    amount?: number;
    referenceId?: string;
    referenceType?: string;
    referenceNumber?: string;
  }): Promise<{ id: string; message: string }> {
    try {
      const response = await api.post<{ id: string; message: string }>('/activity-logs', data);
      return response;
    } catch (error) {
      console.error('Error creating activity log:', error);
      throw error;
    }
  }

  // Get real-time activities with polling
  async getRealTimeActivities(
    limit: number = 20, 
    days: number = 7,
    onUpdate?: (activities: ActivityLog[]) => void
  ): Promise<{ stop: () => void }> {
    let isPolling = true;
    let lastUpdate = new Date();

    const poll = async () => {
      if (!isPolling) return;

      try {
        const response = await this.getRecentActivities(limit, days);
        
        // Check if there are new activities since last update
        const newActivities = response.activities.filter(activity => {
          // Parse the time string to check if it's newer than lastUpdate
          const activityTime = this.parseTimeString(activity.time);
          return activityTime > lastUpdate;
        });

        if (newActivities.length > 0 && onUpdate) {
          onUpdate(response.activities);
          lastUpdate = new Date();
        }
      } catch (error) {
        console.error('Error polling activities:', error);
      }

      // Continue polling every 30 seconds
      if (isPolling) {
        setTimeout(poll, 30000);
      }
    };

    // Start polling
    poll();

    // Return stop function
    return {
      stop: () => {
        isPolling = false;
      }
    };
  }

  // Helper function to parse time strings like "2 jam yang lalu"
  private parseTimeString(timeString: string): Date {
    const now = new Date();
    
    if (timeString.includes('detik')) {
      const seconds = parseInt(timeString.match(/(\d+)/)?.[1] || '0');
      return new Date(now.getTime() - seconds * 1000);
    }
    
    if (timeString.includes('menit')) {
      const minutes = parseInt(timeString.match(/(\d+)/)?.[1] || '0');
      return new Date(now.getTime() - minutes * 60 * 1000);
    }
    
    if (timeString.includes('jam')) {
      const hours = parseInt(timeString.match(/(\d+)/)?.[1] || '0');
      return new Date(now.getTime() - hours * 60 * 60 * 1000);
    }
    
    if (timeString.includes('hari')) {
      const days = parseInt(timeString.match(/(\d+)/)?.[1] || '0');
      return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    }
    
    if (timeString.includes('minggu')) {
      const weeks = parseInt(timeString.match(/(\d+)/)?.[1] || '0');
      return new Date(now.getTime() - weeks * 7 * 24 * 60 * 60 * 1000);
    }
    
    if (timeString.includes('bulan')) {
      const months = parseInt(timeString.match(/(\d+)/)?.[1] || '0');
      return new Date(now.getTime() - months * 30 * 24 * 60 * 60 * 1000);
    }
    
    // Default to now if we can't parse
    return now;
  }
}

export const activityLogService = new ActivityLogService();
export default activityLogService; 