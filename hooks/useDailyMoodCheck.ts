import { useState, useEffect } from 'react';
import { DatabaseService } from '@/services/databaseService';
import { useAuth } from '@/contexts/AuthContext';

export function useDailyMoodCheck() {
  const { user } = useAuth();
  const [shouldShowMoodCheck, setShouldShowMoodCheck] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkDailyMoodStatus = async () => {
      if (!user) {
        setIsChecking(false);
        return;
      }

      try {
        // Get user preferences to check last mood check date
        const userData = await DatabaseService.getUser(user.id);
        
        if (!userData) {
          setIsChecking(false);
          return;
        }

        const lastMoodCheck = userData.preferences?.lastMoodCheck;
        const today = new Date().toDateString();

        // Show mood check if:
        // 1. User has never done a mood check
        // 2. Last mood check was not today
        // 3. User has mood tracking enabled
        const shouldShow = userData.preferences?.moodTracking !== false && 
                          lastMoodCheck !== today;

        setShouldShowMoodCheck(shouldShow);
      } catch (error) {
        console.error('Error checking daily mood status:', error);
        // Default to showing mood check if there's an error
        setShouldShowMoodCheck(true);
      } finally {
        setIsChecking(false);
      }
    };

    checkDailyMoodStatus();
  }, [user]);

  const markMoodCheckCompleted = async () => {
    if (!user) return;

    try {
      const today = new Date().toDateString();
      await DatabaseService.setUserPreference(user.id, 'lastMoodCheck', today);
      setShouldShowMoodCheck(false);
    } catch (error) {
      console.error('Error marking mood check as completed:', error);
    }
  };

  return {
    shouldShowMoodCheck,
    isChecking,
    markMoodCheckCompleted,
  };
}
