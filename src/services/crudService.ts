
// CRUD Service for managing data operations
// This will handle all Create, Read, Update, Delete operations for entities

import { LocalStorageService } from '@/lib/storage';

export interface CrudOperation<T> {
  create: (item: Omit<T, 'id'>) => T;
  read: () => T[];
  update: (id: string, item: Partial<T>) => T;
  delete: (id: string) => boolean;
  findById: (id: string) => T | undefined;
  findBy: (predicate: (item: T) => boolean) => T[];
}

export class CrudService<T extends { id: string }> implements CrudOperation<T> {
  private storageKey: string;
  private items: T[] = [];

  constructor(storageKey: string, initialData: T[] = []) {
    this.storageKey = storageKey;
    this.loadData(initialData);
  }

  private loadData(fallbackData: T[] = []): void {
    const stored = LocalStorageService.load<T[]>(this.storageKey);
    this.items = stored || fallbackData;
  }

  private saveData(): void {
    LocalStorageService.save(this.storageKey, this.items);
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  create(item: Omit<T, 'id'>): T {
    const newItem = {
      ...item,
      id: this.generateId()
    } as T;
    
    this.items.push(newItem);
    this.saveData();
    return newItem;
  }

  read(): T[] {
    return [...this.items];
  }

  update(id: string, updates: Partial<T>): T {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) {
      throw new Error(`Item with id ${id} not found`);
    }

    this.items[index] = { ...this.items[index], ...updates };
    this.saveData();
    return this.items[index];
  }

  delete(id: string): boolean {
    const index = this.items.findIndex(item => item.id === id);
    if (index === -1) {
      return false;
    }

    this.items.splice(index, 1);
    this.saveData();
    return true;
  }

  findById(id: string): T | undefined {
    return this.items.find(item => item.id === id);
  }

  findBy(predicate: (item: T) => boolean): T[] {
    return this.items.filter(predicate);
  }

  // Utility methods
  count(): number {
    return this.items.length;
  }

  exists(id: string): boolean {
    return this.items.some(item => item.id === id);
  }

  clear(): void {
    this.items = [];
    this.saveData();
  }

  // Bulk operations
  createMany(items: Omit<T, 'id'>[]): T[] {
    const newItems = items.map(item => ({
      ...item,
      id: this.generateId()
    } as T));

    this.items.push(...newItems);
    this.saveData();
    return newItems;
  }

  updateMany(updates: { id: string; data: Partial<T> }[]): T[] {
    const updatedItems: T[] = [];

    updates.forEach(({ id, data }) => {
      const index = this.items.findIndex(item => item.id === id);
      if (index !== -1) {
        this.items[index] = { ...this.items[index], ...data };
        updatedItems.push(this.items[index]);
      }
    });

    this.saveData();
    return updatedItems;
  }

  deleteMany(ids: string[]): number {
    const initialLength = this.items.length;
    this.items = this.items.filter(item => !ids.includes(item.id));
    const deletedCount = initialLength - this.items.length;
    
    if (deletedCount > 0) {
      this.saveData();
    }
    
    return deletedCount;
  }
}

// Factory function for creating typed CRUD services
export function createCrudService<T extends { id: string }>(
  storageKey: string, 
  initialData: T[] = []
): CrudService<T> {
  return new CrudService<T>(storageKey, initialData);
}

