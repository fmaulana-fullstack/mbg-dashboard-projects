
// Local storage utilities for data persistence
// In production, this would be replaced with API calls

export interface StorageKeys {
  USERS: 'mbg_users';
  ENTITIES: 'mbg_entities';
  MODULE_SETTINGS: 'mbg_module_settings';
  AUTH_TOKEN: 'mbg_token';
  AUTH_USER: 'mbg_user';
}

export const STORAGE_KEYS: StorageKeys = {
  USERS: 'mbg_users',
  ENTITIES: 'mbg_entities',
  MODULE_SETTINGS: 'mbg_module_settings',
  AUTH_TOKEN: 'mbg_token',
  AUTH_USER: 'mbg_user'
};

export class LocalStorageService {
  static save<T>(key: string, data: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  static load<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return null;
    }
  }

  static remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  }

  static clear(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }

  // Specific methods for common operations
  static saveUsers(users: any[]): void {
    this.save(STORAGE_KEYS.USERS, users);
  }

  static loadUsers(): any[] {
    return this.load(STORAGE_KEYS.USERS) || [];
  }

  static saveEntities(entities: any): void {
    this.save(STORAGE_KEYS.ENTITIES, entities);
  }

  static loadEntities(): any {
    return this.load(STORAGE_KEYS.ENTITIES) || {
      koperasi: [],
      dapur: [],
      supplier: [],
      sekolah: []
    };
  }

  static saveModuleSettings(modules: any): void {
    this.save(STORAGE_KEYS.MODULE_SETTINGS, modules);
  }

  static loadModuleSettings(): any {
    return this.load(STORAGE_KEYS.MODULE_SETTINGS);
  }
}

// Export convenience functions
export const saveToStorage = LocalStorageService.save;
export const loadFromStorage = LocalStorageService.load;
export const removeFromStorage = LocalStorageService.remove;
export const clearStorage = LocalStorageService.clear;

