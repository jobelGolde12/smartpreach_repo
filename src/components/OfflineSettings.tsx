'use client';

import { useState, useEffect } from 'react';
import { Database, Wifi, WifiOff, Trash2, Download, RefreshCw } from 'lucide-react';
import { offlineDB } from '../lib/offline/indexedDB';
import { syncService } from '../lib/offline/sync';
import { useOfflineStatus } from '../hooks/useOfflineStatus';

export function OfflineSettings() {
  const [storageSize, setStorageSize] = useState({ verses: 0, presentations: 0, notes: 0 });
  const [syncStatus, setSyncStatus] = useState({ hasPending: false, notesCount: 0, favoritesCount: 0 });
  const [isSyncing, setIsSyncing] = useState(false);
  const [clearingData, setClearingData] = useState(false);
  const { isOnline, isOffline } = useOfflineStatus();

  useEffect(() => {
    loadStorageInfo();
    loadSyncStatus();
  }, []);

  const loadStorageInfo = async () => {
    try {
      const size = await offlineDB.getStorageSize();
      setStorageSize(size);
    } catch (error) {
      console.error('Failed to load storage info:', error);
    }
  };

  const loadSyncStatus = async () => {
    try {
      const status = await syncService.getSyncStatus();
      setSyncStatus(status);
    } catch (error) {
      console.error('Failed to load sync status:', error);
    }
  };

  const handleForceSync = async () => {
    if (!isOnline) return;
    
    setIsSyncing(true);
    try {
      const notesResult = await syncService.syncNotes();
      const favoritesResult = await syncService.syncFavorites();
      
      await loadSyncStatus();
      
      if (notesResult.failed > 0 || favoritesResult.failed > 0) {
        alert(`Sync completed with ${notesResult.failed + favoritesResult.failed} errors`);
      } else {
        alert('All data synced successfully!');
      }
    } catch (error) {
      alert('Sync failed: ' + error);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearOfflineData = async () => {
    if (!confirm('Are you sure you want to clear all offline data? This cannot be undone.')) {
      return;
    }
    
    setClearingData(true);
    try {
      await offlineDB.clearAllData();
      await loadStorageInfo();
      await loadSyncStatus();
      alert('Offline data cleared successfully');
    } catch (error) {
      alert('Failed to clear offline data: ' + error);
    } finally {
      setClearingData(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Offline Status */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <WifiOff className="w-5 h-5 text-red-600 dark:text-red-400" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Connection Status</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isOnline ? 'Connected to the internet' : 'Offline mode active'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <span className="text-gray-700 dark:text-gray-300">Mode</span>
              <span className={`font-medium ${isOnline ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
            
            {isOffline && (
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  Limited functionality available in offline mode. Verse search will only return cached results.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Storage Information */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
              <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Offline Storage</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Cached data for offline use</p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <span className="text-gray-700 dark:text-gray-300">Cached Verses</span>
              <span className="font-medium text-gray-900 dark:text-white">{storageSize.verses}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <span className="text-gray-700 dark:text-gray-300">Offline Presentations</span>
              <span className="font-medium text-gray-900 dark:text-white">{storageSize.presentations}</span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <span className="text-gray-700 dark:text-gray-300">Notes</span>
              <span className="font-medium text-gray-900 dark:text-white">{storageSize.notes}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Status */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
              <RefreshCw className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Sync Status</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Data synchronization</p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <span className="text-gray-700 dark:text-gray-300">Pending Changes</span>
              <span className={`font-medium ${syncStatus.hasPending ? 'text-amber-600 dark:text-amber-400' : 'text-green-600 dark:text-green-400'}`}>
                {syncStatus.hasPending ? 'Yes' : 'No'}
              </span>
            </div>
            
            {syncStatus.notesCount > 0 && (
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <span className="text-gray-700 dark:text-gray-300">Pending Notes</span>
                <span className="font-medium text-gray-900 dark:text-white">{syncStatus.notesCount}</span>
              </div>
            )}
            
            {syncStatus.favoritesCount > 0 && (
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <span className="text-gray-700 dark:text-gray-300">Pending Favorites</span>
                <span className="font-medium text-gray-900 dark:text-white">{syncStatus.favoritesCount}</span>
              </div>
            )}
            
            {isOnline && (
              <button
                onClick={handleForceSync}
                disabled={isSyncing || !syncStatus.hasPending}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Syncing...' : 'Force Sync Now'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">Data Management</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Manage offline data</p>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <button
            onClick={handleClearOfflineData}
            disabled={clearingData}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            {clearingData ? 'Clearing...' : 'Clear All Offline Data'}
          </button>
          
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
            This will permanently remove all cached verses, presentations, and notes from your device.
          </p>
        </div>
      </div>
    </div>
  );
}