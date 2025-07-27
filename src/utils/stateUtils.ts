/**
 * Utility function untuk handle delete operation dengan immediate state update
 * @param deleteFunction - Function untuk delete di backend
 * @param id - ID item yang akan dihapus
 * @param stateSetter - Function untuk update state (setState)
 * @param loadDataFunction - Function untuk reload data dari server (optional)
 * @param successMessage - Message untuk toast success
 * @param errorMessage - Message untuk error toast
 * @returns Promise<void>
 */
export const handleDeleteWithStateUpdate = async <T extends { _id: string }>(
  deleteFunction: (id: string) => Promise<void>,
  id: string,
  stateSetter: React.Dispatch<React.SetStateAction<T[]>>,
  loadDataFunction?: () => Promise<void>,
  successMessage: string = "Item deleted successfully",
  errorMessage: string = "Failed to delete item"
): Promise<void> => {
  try {
    // Call delete function
    await deleteFunction(id);
    
    // Immediately update state by removing the deleted item
    stateSetter(prevItems => prevItems.filter(item => item._id !== id));
    
    // Show success message
    // Note: toast should be handled by the calling component
    
    // Also reload from server to ensure consistency (optional)
    if (loadDataFunction) {
      setTimeout(() => {
        loadDataFunction();
      }, 100);
    }
    
    } catch (error) {
    console.error('🔍 handleDeleteWithStateUpdate: Error:', error);
    throw error; // Re-throw error to be handled by calling component
  }
}; 