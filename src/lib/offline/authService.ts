import { offlineDB } from './indexedDB';
import bcrypt from 'bcryptjs';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';

interface User {
  id: string;
  name: string;
  email: string;
}

interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
  isOffline?: boolean;
}

class OfflineAuthService {
  private static instance: OfflineAuthService;
  
  static getInstance(): OfflineAuthService {
    if (!OfflineAuthService.instance) {
      OfflineAuthService.instance = new OfflineAuthService();
    }
    return OfflineAuthService.instance;
  }

  async login(email: string, password: string): Promise<LoginResult> {
    try {
      // Try online login first
      const onlineResult = await this.tryOnlineLogin(email, password);
      if (onlineResult.success) {
        return { ...onlineResult, isOffline: false };
      }
    } catch (error) {
      console.log('Online login failed, trying offline authentication');
    }

    // Fallback to offline authentication
    return await this.tryOfflineLogin(email, password);
  }

  private async tryOnlineLogin(email: string, password: string): Promise<LoginResult> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        user: data.user
      };
    }

    throw new Error('Online login failed');
  }

  private async tryOfflineLogin(email: string, password: string): Promise<LoginResult> {
    try {
      const user = await offlineDB.getUser(email);
      
      if (!user) {
        return {
          success: false,
          error: 'User not found offline. Please connect to the internet to login.',
          isOffline: true
        };
      }

      const isValid = await bcrypt.compare(password, user.hashedPassword);
      
      if (!isValid) {
        return {
          success: false,
          error: 'Invalid password',
          isOffline: true
        };
      }

      // Create a temporary offline session
      const offlineSession = {
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        },
        token: `offline_${user.id}_${Date.now()}`,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      };

      // Store offline session in localStorage
      localStorage.setItem('smartpreach_offline_session', JSON.stringify(offlineSession));

      return {
        success: true,
        user: offlineSession.user,
        isOffline: true
      };
    } catch (error) {
      return {
        success: false,
        error: 'Offline login failed: ' + (error as Error).message,
        isOffline: true
      };
    }
  }

  async cacheUserForOffline(user: User & { hashedPassword: string }): Promise<void> {
    try {
      await offlineDB.saveUser(user);
    } catch (error) {
      console.error('Failed to cache user for offline use:', error);
    }
  }

  getOfflineSession(): { user: User; token: string; expires: Date } | null {
    try {
      const sessionData = localStorage.getItem('smartpreach_offline_session');
      if (!sessionData) return null;

      const session = JSON.parse(sessionData);
      const expires = new Date(session.expires);
      
      if (expires < new Date()) {
        localStorage.removeItem('smartpreach_offline_session');
        return null;
      }

      return {
        user: session.user,
        token: session.token,
        expires
      };
    } catch (error) {
      localStorage.removeItem('smartpreach_offline_session');
      return null;
    }
  }

  clearOfflineSession(): void {
    localStorage.removeItem('smartpreach_offline_session');
  }

  async logout(): Promise<void> {
    // Clear offline session
    this.clearOfflineSession();
    
    // Try to clear server session if online
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        signal: AbortSignal.timeout(3000)
      });
    } catch (error) {
      console.log('Server logout failed, but offline session cleared');
    }
  }
}

export const offlineAuthService = OfflineAuthService.getInstance();