import { api } from './apiClient';
import { getAuthHeaders } from '@/utils/auth';

export interface DeliveryNote {
  _id: string;
  dnNumber: string;
  soId: string;
  entityId: string;
  entityType: 'KOPERASI' | 'DAPUR' | 'SUPPLIER' | 'SEKOLAH';
  warehouseId: string;
  deliveryDate: Date;
  driverId: string;
  driverName: string;
  vehicleNumber: string;
  status: 'draft' | 'sent_to_dapur' | 'received_by_dapur' | 'completed' | 'cancelled';
  items: {
    productId: string;
    productName?: string;
    quantity: number;
    unit: string;
    deliveredQuantity: number;
    batchNumber: string;
  }[];
  qrCode: string;
  deliveryAddress: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isActive: boolean;
  inventoryUpdated: boolean;
  referenceId?: string;
  sourceSOId?: string;
  sentToDapurAt?: Date;
  receivedByDapurAt?: Date;
  statusHistory: {
    status: string;
    by: string;
    at: Date;
    notes: string;
  }[];
}

export interface CreateDeliveryNoteData {
  soId: string;
  warehouseId: string;
  deliveryDate: string;
  driverId: string;
  driverName: string;
  vehicleNumber: string;
  deliveryAddress: string;
  notes: string;
  items: {
    productId: string;
    quantity: number;
    unit: string;
    deliveredQuantity: number;
    batchNumber: string;
  }[];
}

export interface UpdateDeliveryNoteData extends Partial<CreateDeliveryNoteData> {
  status?: string;
}

class DeliveryNoteService {
  // Get all delivery notes
  async getDeliveryNotes(): Promise<DeliveryNote[]> {
    try {
      const response = await api.get<DeliveryNote[]>('/deliveryNotes');
      return response || [];
    } catch (error) {
      console.error('Error fetching delivery notes:', error);
      throw new Error('Failed to fetch delivery notes');
    }
  }

  // Get delivery note by ID
  async getDeliveryNoteById(id: string): Promise<DeliveryNote> {
    try {
      const response = await api.get<DeliveryNote>(`/deliveryNotes/${id}`);
      return response;
    } catch (error) {
      console.error('Error fetching delivery note:', error);
      throw new Error('Failed to fetch delivery note');
    }
  }

  // Create new delivery note
  async createDeliveryNote(data: CreateDeliveryNoteData): Promise<DeliveryNote> {
    try {
      const response = await api.post<DeliveryNote>('/deliveryNotes', data);
      return response;
    } catch (error) {
      console.error('Error creating delivery note:', error);
      throw new Error('Failed to create delivery note');
    }
  }

  // Update delivery note
  async updateDeliveryNote(id: string, data: UpdateDeliveryNoteData): Promise<DeliveryNote> {
    try {
      const response = await api.put<DeliveryNote>(`/deliveryNotes/${id}`, data);
      return response;
    } catch (error) {
      console.error('Error updating delivery note:', error);
      throw new Error('Failed to update delivery note');
    }
  }

  // Delete delivery note
  async deleteDeliveryNote(id: string): Promise<void> {
    try {
      await api.delete(`/deliveryNotes/${id}`);
    } catch (error) {
      console.error('Error deleting delivery note:', error);
      throw new Error('Failed to delete delivery note');
    }
  }

  // Update delivery note status
  async updateDeliveryNoteStatus(id: string, status: string): Promise<DeliveryNote> {
    try {
      const response = await api.put<DeliveryNote>(`/deliveryNotes/${id}/status`, { status });
      return response;
    } catch (error) {
      console.error('Error updating delivery note status:', error);
      throw new Error('Failed to update delivery note status');
    }
  }

  // Generate delivery note from sales order
  async generateFromSO(soId: string): Promise<{ deliveryNote: DeliveryNote; salesOrder: any }> {
    try {
      const response = await api.post<{ deliveryNote: DeliveryNote; salesOrder: any }>(`/deliveryNotes/generate-from-so/${soId}`, {});
      return response;
    } catch (error) {
      console.error('Error generating delivery note from SO:', error);
      throw new Error('Failed to generate delivery note from SO');
    }
  }

  // Get delivery notes by entity
  async getDeliveryNotesByEntity(entityId: string): Promise<DeliveryNote[]> {
    try {
      const response = await api.get<DeliveryNote[]>(`/deliveryNotes/entity/${entityId}`);
      return response || [];
    } catch (error) {
      console.error('Error fetching delivery notes by entity:', error);
      throw new Error('Failed to fetch delivery notes by entity');
    }
  }

  // Get delivery notes by status
  async getDeliveryNotesByStatus(status: string): Promise<DeliveryNote[]> {
    try {
      const response = await api.get<DeliveryNote[]>(`/deliveryNotes/status/${status}`);
      return response || [];
    } catch (error) {
      console.error('Error fetching delivery notes by status:', error);
      throw new Error('Failed to fetch delivery notes by status');
    }
  }

  // Search delivery notes
  async searchDeliveryNotes(query: string): Promise<DeliveryNote[]> {
    try {
      const response = await api.get<DeliveryNote[]>(`/deliveryNotes/search?q=${encodeURIComponent(query)}`);
      return response || [];
    } catch (error) {
      console.error('Error searching delivery notes:', error);
      throw new Error('Failed to search delivery notes');
    }
  }

  // Get delivery note statistics
  async getDeliveryNoteStats(): Promise<{
    total: number;
    draft: number;
    sent_to_dapur: number;
    received_by_dapur: number;
    completed: number;
    cancelled: number;
  }> {
    try {
      const response = await api.get<{
        total: number;
        draft: number;
        sent_to_dapur: number;
        received_by_dapur: number;
        completed: number;
        cancelled: number;
      }>('/delivery-notes/stats');
      return response;
    } catch (error) {
      console.error('Error fetching delivery note stats:', error);
      throw new Error('Failed to fetch delivery note statistics');
    }
  }

  // Export delivery notes
  async exportDeliveryNotes(format: 'pdf' | 'excel'): Promise<Blob> {
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL || ''}/delivery-notes/export?format=${format}`, {
        method: 'GET',
        headers: {
          ...authHeaders,
        },
      });
      return await response.blob();
    } catch (error) {
      console.error('Error exporting delivery notes:', error);
      throw new Error('Failed to export delivery notes');
    }
  }

  // Print delivery note
  async printDeliveryNote(id: string): Promise<Blob> {
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL || ''}/delivery-notes/${id}/print`, {
        method: 'GET',
        headers: {
          ...authHeaders,
        },
      });
      return await response.blob();
    } catch (error) {
      console.error('Error printing delivery note:', error);
      throw new Error('Failed to print delivery note');
    }
  }

  // Mark delivery note as received
  async markAsReceived(id: string, receivedBy: string): Promise<DeliveryNote> {
    try {
      const response = await api.put<DeliveryNote>(`/delivery-notes/${id}/receive`, {
        receivedBy,
        receivedAt: new Date()
      });
      return response;
    } catch (error) {
      console.error('Error marking delivery note as received:', error);
      throw new Error('Failed to mark delivery note as received');
    }
  }

  // Update delivered quantities
  async updateDeliveredQuantities(id: string, items: { productId: string; deliveredQuantity: number }[]): Promise<DeliveryNote> {
    try {
      const response = await api.put<DeliveryNote>(`/delivery-notes/${id}/quantities`, { items });
      return response;
    } catch (error) {
      console.error('Error updating delivered quantities:', error);
      throw new Error('Failed to update delivered quantities');
    }
  }

  // Get delivery notes for dashboard
  async getDashboardDeliveryNotes(): Promise<{
    recent: DeliveryNote[];
    pending: DeliveryNote[];
    completed: DeliveryNote[];
    stats: {
      total: number;
      pending: number;
      completed: number;
      cancelled: number;
    };
  }> {
    try {
      const response = await api.get<{
        recent: DeliveryNote[];
        pending: DeliveryNote[];
        completed: DeliveryNote[];
        stats: {
          total: number;
          pending: number;
          completed: number;
          cancelled: number;
        };
      }>('/delivery-notes/dashboard');
      return response;
    } catch (error) {
      console.error('Error fetching dashboard delivery notes:', error);
      throw new Error('Failed to fetch dashboard delivery notes');
    }
  }

  // Validate delivery note
  async validateDeliveryNote(data: CreateDeliveryNoteData): Promise<{ valid: boolean; errors: string[] }> {
    try {
      const response = await api.post<{ valid: boolean; errors: string[] }>('/delivery-notes/validate', data);
      return response;
    } catch (error) {
      console.error('Error validating delivery note:', error);
      throw new Error('Failed to validate delivery note');
    }
  }

  // Bulk operations
  async bulkUpdateStatus(ids: string[], status: string): Promise<DeliveryNote[]> {
    try {
      const response = await api.put<DeliveryNote[]>('/delivery-notes/bulk/status', {
        ids,
        status
      });
      return response;
    } catch (error) {
      console.error('Error bulk updating delivery note status:', error);
      throw new Error('Failed to bulk update delivery note status');
    }
  }

  async bulkDelete(ids: string[]): Promise<void> {
    try {
      await api.post<void>('/delivery-notes/bulk-delete', { ids }, {});
    } catch (error) {
      console.error('Error bulk deleting delivery notes:', error);
      throw new Error('Failed to bulk delete delivery notes');
    }
  }

  // Get delivery note history
  async getDeliveryNoteHistory(id: string): Promise<{
    statusHistory: DeliveryNote['statusHistory'];
    auditLog: any[];
  }> {
    try {
      const response = await api.get<{
        statusHistory: DeliveryNote['statusHistory'];
        auditLog: any[];
      }>(`/delivery-notes/${id}/history`);
      return response;
    } catch (error) {
      console.error('Error fetching delivery note history:', error);
      throw new Error('Failed to fetch delivery note history');
    }
  }

  // Generate QR code for delivery note
  async generateQRCode(id: string): Promise<{ qrCode: string; qrCodeUrl: string }> {
    try {
      const response = await api.post<{ qrCode: string; qrCodeUrl: string }>(`/delivery-notes/${id}/qr-code`, {});
      return response;
    } catch (error) {
      console.error('Error generating QR code:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  // Track delivery note
  async trackDeliveryNote(dnNumber: string): Promise<{
    deliveryNote: DeliveryNote;
    trackingInfo: {
      currentLocation: string;
      estimatedDelivery: Date;
      lastUpdate: Date;
      status: string;
    };
  }> {
    try {
      const response = await api.get<{
        deliveryNote: DeliveryNote;
        trackingInfo: {
          currentLocation: string;
          estimatedDelivery: Date;
          lastUpdate: Date;
          status: string;
        };
      }>(`/delivery-notes/track/${dnNumber}`);
      return response;
    } catch (error) {
      console.error('Error tracking delivery note:', error);
      throw new Error('Failed to track delivery note');
    }
  }

  // Get delivery note templates
  async getDeliveryNoteTemplates(): Promise<{
    id: string;
    name: string;
    description: string;
    template: any;
  }[]> {
    try {
      const response = await api.get<{
        id: string;
        name: string;
        description: string;
        template: any;
      }[]>('/delivery-notes/templates');
      return response;
    } catch (error) {
      console.error('Error fetching delivery note templates:', error);
      throw new Error('Failed to fetch delivery note templates');
    }
  }

  // Create delivery note from template
  async createFromTemplate(templateId: string, data: Partial<CreateDeliveryNoteData>): Promise<DeliveryNote> {
    try {
      const response = await api.post<DeliveryNote>(`/delivery-notes/template/${templateId}`, data);
      return response;
    } catch (error) {
      console.error('Error creating delivery note from template:', error);
      throw new Error('Failed to create delivery note from template');
    }
  }
}

export const deliveryNoteService = new DeliveryNoteService();
export default deliveryNoteService; 