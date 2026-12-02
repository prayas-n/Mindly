import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { LEVELS } from '../data/levels';

const MindlyContext = createContext(null);

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const ALLOWED_AUDIO_TYPES = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/aac'];
const MAX_MEMORY_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_AUDIO_BYTES = 10 * 1024 * 1024; // 10 MB

const DEFAULT_HABITS = { water: 0, maxWater: 5, sunlight: false };

const normalizeAudioMimeType = (mimeType) => (mimeType || '').split(';')[0].trim().toLowerCase();
const audioExtensionForMimeType = (mimeType) => ({
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/aac': 'aac'
}[mimeType]);

export const MindlyProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [ownProfile, setOwnProfile] = useState(null);
  const [seniorProfile, setSeniorProfile] = useState(null);
  const [familyLinks, setFamilyLinks] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);

  const [currentScreen, setCurrentScreen] = useState('welcome');
  const [activeGameLevelId, setActiveGameLevelId] = useState(1);

  const [dailyActivities, setDailyActivities] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [gameProgress, setGameProgress] = useState([]);
  const [encouragementMessages, setEncouragementMessages] = useState([]);
  const [memories, setMemories] = useState([]);
  const [memoriesLoading, setMemoriesLoading] = useState(false);
  const [memoriesError, setMemoriesError] = useState(null);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [activeToast, setActiveToast] = useState(null);

  const toastTimerRef = useRef(null);
  const realtimeChannelRef = useRef(null);

  const showToast = useCallback((message, icon = 'check_circle', duration = 3500) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActiveToast({ message, icon, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setActiveToast(null);
    }, duration);
  }, []);

  const setScreen = useCallback((screen) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearWorkspaceData = useCallback(() => {
    setOwnProfile(null);
    setSeniorProfile(null);
    setFamilyLinks([]);
    setDailyActivities([]);
    setActivityLogs([]);
    setGameProgress([]);
    setEncouragementMessages([]);
    setMemories([]);
    setMemoriesLoading(false);
    setMemoriesError(null);
    setEmergencyContacts([]);
  }, []);

  // Load all data for a specific senior ID
  const loadSeniorData = useCallback(async (seniorId) => {
    if (!supabase || !seniorId) return;

    setMemoriesLoading(true);
    setMemoriesError(null);

    try {
      const [
        profileRes,
        tasksRes,
        logsRes,
        progressRes,
        encRes,
        memRes,
        contactsRes,
        linksRes
      ] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', seniorId).single(),
        supabase.from('daily_tasks').select('*').eq('senior_id', seniorId).order('created_at', { ascending: true }),
        supabase.from('activity_logs').select('*').eq('senior_id', seniorId).order('completed_at', { ascending: false }).limit(15),
        supabase.from('game_progress').select('*').eq('senior_id', seniorId).order('level_id', { ascending: true }),
        supabase.from('encouragements').select('*').eq('senior_id', seniorId).order('created_at', { ascending: false }).limit(20),
        supabase.from('memories').select('*').eq('senior_id', seniorId).order('upload_date', { ascending: false }),
        supabase.from('emergency_contacts').select('*').eq('senior_id', seniorId).order('created_at', { ascending: true }),
        supabase.from('family_links').select('*, family:profiles!family_links_family_member_id_fkey(id, name)').eq('senior_id', seniorId)
      ]);

      if (profileRes.data) setSeniorProfile(profileRes.data);

      if (tasksRes.data) {
        setDailyActivities(tasksRes.data.map(t => ({
          id: t.id,
          name: t.task_name,
          description: t.description || '',
          time: t.time,
          period: t.routine_category,
          icon: t.icon || 'wb_sunny',
          completed: t.completed,
          senior_id: t.senior_id
        })));
      }

      if (logsRes.data) setActivityLogs(logsRes.data);
      if (progressRes.data) setGameProgress(progressRes.data);

      if (encRes.data) {
        setEncouragementMessages(encRes.data.map(e => ({
          id: e.id,
          text: e.message,
          from: e.sender_name,
          time: new Date(e.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          created_at: e.created_at
        })));
      }

      if (contactsRes.data) setEmergencyContacts(contactsRes.data);
      if (linksRes.data) setFamilyLinks(linksRes.data);

      // Generate signed URLs only after the RLS-protected metadata query succeeds.
      // This applies equally when the caller is the senior or an accepted family link.
      if (memRes.error) {
        setMemories([]);
        setMemoriesError(memRes.error.message || 'Family memories could not be loaded.');
      } else if (memRes.data && memRes.data.length > 0) {
        const paths = [...new Set(memRes.data.flatMap(m => [m.file_path, m.audio_file_path]).filter(Boolean))];
        const { data: signedData, error: signedUrlError } = await supabase.storage
          .from('memories')
          .createSignedUrls(paths, 3600);

        if (signedUrlError) {
          setMemories([]);
          setMemoriesError(signedUrlError.message || 'Family photos and recordings could not be opened.');
          return;
        }

        const urlMap = {};
        if (signedData) {
          signedData.forEach(item => {
            if (item.path && item.signedUrl) {
              urlMap[item.path] = item.signedUrl;
            }
          });
        }

        setMemories(memRes.data.map(m => ({
          ...m,
          signedUrl: urlMap[m.file_path] || null,
          audioSignedUrl: m.audio_file_path ? urlMap[m.audio_file_path] || null : null
        })));
      } else {
        setMemories([]);
      }
    } catch (err) {
      console.error('Error loading senior workspace:', err);
      setMemories([]);
      setMemoriesError(err.message || 'Family memories could not be loaded.');
    } finally {
      setMemoriesLoading(false);
    }
  }, []);

  // Load authenticated user's profile and resolve active senior
  const loadAuthenticatedContext = useCallback(async (user, navigateOnLoad = false) => {
    if (!supabase || !user) {
      setAuthLoading(false);
      return;
    }

    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error || !profile) {
        console.error('Profile fetch failed:', error);
        setAuthLoading(false);
        return;
      }

      setOwnProfile(profile);

      if (profile.role === 'senior') {
        await loadSeniorData(profile.id);
        if (navigateOnLoad) {
          setCurrentScreen('home');
        }
      } else {
        // Family user: find accepted link
        const { data: links } = await supabase
          .from('family_links')
          .select('*')
          .eq('family_member_id', user.id)
          .eq('connection_status', 'accepted')
          .order('created_at', { ascending: false });

        setFamilyLinks(links || []);
        if (links && links.length > 0) {
          await loadSeniorData(links[0].senior_id);
        } else {
          setSeniorProfile(null);
        }

        if (navigateOnLoad) {
          setCurrentScreen('family_overview');
        }
      }
    } catch (err) {
      console.error('Failed to load user context:', err);
    } finally {
      setAuthLoading(false);
    }
  }, [loadSeniorData]);

  // Auth listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession);
      setAuthUser(initialSession?.user || null);
      if (initialSession?.user) {
        loadAuthenticatedContext(initialSession.user, true);
      } else {
        setAuthLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      setAuthUser(newSession?.user || null);

      if (event === 'SIGNED_IN' && newSession?.user) {
        loadAuthenticatedContext(newSession.user, true);
      } else if (event === 'SIGNED_OUT') {
        clearWorkspaceData();
        setCurrentScreen('welcome');
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadAuthenticatedContext, clearWorkspaceData]);

  // Realtime subscription for connected senior
  const activeSeniorId = ownProfile?.role === 'senior'
    ? ownProfile.id
    : seniorProfile?.id || null;

  useEffect(() => {
    if (!supabase || !activeSeniorId) return;

    if (realtimeChannelRef.current) {
      supabase.removeChannel(realtimeChannelRef.current);
    }

    const channel = supabase
      .channel(`mindly-senior-${activeSeniorId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'daily_tasks', filter: `senior_id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'encouragements', filter: `senior_id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'game_progress', filter: `senior_id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'memories', filter: `senior_id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'emergency_contacts', filter: `senior_id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles', filter: `id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'family_links', filter: `senior_id=eq.${activeSeniorId}` },
        () => loadSeniorData(activeSeniorId)
      )
      .subscribe();

    realtimeChannelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeSeniorId, loadSeniorData]);

  // Auth Actions
  const signUp = async ({ email, password, name, age, role, preferredLanguage = 'English' }) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name.trim(),
          age: age ? Number(age) : null,
          role,
          preferred_language: preferredLanguage
        }
      }
    });
    if (error) throw error;
    return data;
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    clearWorkspaceData();
    setCurrentScreen('welcome');
  };

  // Family-Senior Linking
  const connectToSenior = async (inviteCode) => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.rpc('connect_to_senior_by_code', {
      p_code: inviteCode.trim().toUpperCase()
    });
    if (error) throw error;
    if (authUser) {
      await loadAuthenticatedContext(authUser, false);
    }
    showToast(`Connected to ${data?.senior_name || 'Senior'}!`, 'link');
    return data;
  };

  const disconnectFamilyLink = async (linkId) => {
    if (!supabase) return;
    const { error } = await supabase.from('family_links').delete().eq('id', linkId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    if (authUser) await loadAuthenticatedContext(authUser, false);
    showToast('Family link removed', 'link_off');
  };

  // Language Selection
  const selectLanguage = async (langLabel) => {
    if (!supabase || !authUser) return;
    setOwnProfile(prev => prev ? { ...prev, preferred_language: langLabel } : prev);
    if (seniorProfile?.id === authUser.id) {
      setSeniorProfile(prev => prev ? { ...prev, preferred_language: langLabel } : prev);
    }

    const { error } = await supabase
      .from('profiles')
      .update({ preferred_language: langLabel, updated_at: new Date().toISOString() })
      .eq('id', authUser.id);

    if (error) {
      console.error('Failed to save language:', error);
      showToast('Could not save language preference', 'error');
    }
  };

  // Profile & Emergency Contacts
  const updateProfileInfo = async ({ name, age, condition, address, phone }) => {
    if (!supabase || !activeSeniorId) return;
    const targetId = ownProfile?.role === 'senior' ? ownProfile.id : activeSeniorId;
    const baseProfile = ownProfile?.role === 'senior' ? ownProfile : seniorProfile;

    const updatedInfo = {
      ...(baseProfile?.profile_info || {}),
      condition: condition ?? baseProfile?.profile_info?.condition ?? '',
      address: address ?? baseProfile?.profile_info?.address ?? '',
      phone: phone ?? baseProfile?.profile_info?.phone ?? ''
    };

    const { error } = await supabase
      .from('profiles')
      .update({
        name: name?.trim() || baseProfile?.name,
        age: age ? Number(age) : baseProfile?.age,
        profile_info: updatedInfo,
        updated_at: new Date().toISOString()
      })
      .eq('id', targetId);

    if (error) {
      showToast(error.message, 'error');
      throw error;
    }
    await loadSeniorData(targetId);
    if (ownProfile?.id === targetId) {
      setOwnProfile(prev => ({ ...prev, name: name?.trim() || prev.name, age: age ? Number(age) : prev.age, profile_info: updatedInfo }));
    }
    showToast('Profile saved', 'check_circle');
  };

  const saveEmergencyContact = async (contact) => {
    if (!supabase || !activeSeniorId) return;
    if (contact.id) {
      const { error } = await supabase
        .from('emergency_contacts')
        .update({
          contact_name: contact.contact_name,
          relationship: contact.relationship,
          phone_number: contact.phone_number,
          contact_type: contact.contact_type,
          updated_at: new Date().toISOString()
        })
        .eq('id', contact.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('emergency_contacts')
        .insert({
          senior_id: activeSeniorId,
          contact_name: contact.contact_name,
          relationship: contact.relationship,
          phone_number: contact.phone_number,
          contact_type: contact.contact_type || 'other'
        });
      if (error) throw error;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Emergency contact saved', 'contact_phone');
  };

  const deleteEmergencyContact = async (contactId) => {
    if (!supabase || !activeSeniorId) return;
    const { error } = await supabase.from('emergency_contacts').delete().eq('id', contactId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Contact removed', 'delete');
  };

  // Daily Habits (Water & Sunlight)
  const dailyHabits = seniorProfile?.profile_info?.daily_habits || DEFAULT_HABITS;

  const updateHabits = async (nextHabits) => {
    if (!supabase || !activeSeniorId) return;
    const nextInfo = {
      ...(seniorProfile?.profile_info || {}),
      daily_habits: nextHabits
    };
    setSeniorProfile(prev => prev ? { ...prev, profile_info: nextInfo } : prev);

    await supabase
      .from('profiles')
      .update({ profile_info: nextInfo, updated_at: new Date().toISOString() })
      .eq('id', activeSeniorId);
  };

  const incrementWater = async () => {
    const current = dailyHabits.water || 0;
    const max = dailyHabits.maxWater || 5;
    const next = current >= max ? 1 : current + 1;
    await updateHabits({ ...dailyHabits, water: next });
    showToast(next === max ? 'Daily hydration goal completed!' : `Logged ${next}/${max} glasses of water!`, 'water_drop');
  };

  const toggleSunlight = async () => {
    const nextSunlight = !dailyHabits.sunlight;
    await updateHabits({ ...dailyHabits, sunlight: nextSunlight });
    showToast(nextSunlight ? 'Logged morning sunlight exposure!' : 'Sunlight habit unmarked', 'wb_sunny');
  };

  // Streak Helper (once per calendar day)
  const advanceStreakIfEligible = async (seniorProf) => {
    if (!supabase || !seniorProf) return;
    const today = new Date().toISOString().split('T')[0];
    if (seniorProf.last_streak_date === today) return;

    const newStreak = (seniorProf.streak || 0) + 1;
    const { error } = await supabase
      .from('profiles')
      .update({ streak: newStreak, last_streak_date: today, updated_at: new Date().toISOString() })
      .eq('id', seniorProf.id);

    if (!error) {
      setSeniorProfile(prev => prev ? { ...prev, streak: newStreak, last_streak_date: today } : prev);
      showToast(`Streak increased to ${newStreak} Days!`, 'local_fire_department');
    }
  };

  // Daily Tasks & Activity Logs
  const toggleActivity = async (activityId) => {
    if (!supabase || !activeSeniorId) return;
    const target = dailyActivities.find(a => a.id === activityId);
    if (!target) return;

    const nextCompleted = !target.completed;
    const updatedList = dailyActivities.map(a => a.id === activityId ? { ...a, completed: nextCompleted } : a);
    setDailyActivities(updatedList);

    const { error } = await supabase
      .from('daily_tasks')
      .update({ completed: nextCompleted, updated_at: new Date().toISOString() })
      .eq('id', activityId);

    if (error) {
      showToast(error.message, 'error');
      await loadSeniorData(activeSeniorId);
      return;
    }

    if (nextCompleted && ownProfile?.role === 'senior') {
      await supabase.from('activity_logs').insert({
        senior_id: activeSeniorId,
        task_id: activityId,
        task_name: target.name
      });

      const allDone = updatedList.length > 0 && updatedList.every(a => a.completed);
      if (allDone) {
        await advanceStreakIfEligible(seniorProfile);
      }
    }
    await loadSeniorData(activeSeniorId);
  };

  const addFamilyTask = async (task) => {
    if (!supabase || !activeSeniorId || !authUser) return;
    const icon = task.period === 'Morning'
      ? 'wb_sunny'
      : task.period === 'Afternoon'
      ? 'sunny'
      : task.period === 'Evening'
      ? 'nights_stay'
      : 'dark_mode';

    const { error } = await supabase.from('daily_tasks').insert({
      senior_id: activeSeniorId,
      task_name: task.name || 'New Activity',
      description: task.description || '',
      time: task.time || '12:00 PM',
      routine_category: task.period || 'Morning',
      icon,
      completed: false,
      created_by: authUser.id
    });

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Task added to routine: ' + (task.name || 'New Activity'));
  };

  const editFamilyTask = async (updatedTask) => {
    if (!supabase || !activeSeniorId) return;
    const { error } = await supabase
      .from('daily_tasks')
      .update({
        task_name: updatedTask.name,
        time: updatedTask.time,
        routine_category: updatedTask.period,
        updated_at: new Date().toISOString()
      })
      .eq('id', updatedTask.id);

    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Task updated successfully');
  };

  const deleteFamilyTask = async (taskId) => {
    if (!supabase || !activeSeniorId) return;
    const { error } = await supabase.from('daily_tasks').delete().eq('id', taskId);
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Task removed from routine');
  };

  // Game Progression
  const startLevel = (levelId) => {
    setActiveGameLevelId(levelId);
    setCurrentScreen('game');
  };

  const completeCurrentLevel = async (stats = {}) => {
    if (!supabase || !activeSeniorId) return;
    const levelId = stats.levelId || activeGameLevelId;
    const levelCfg = LEVELS.find(l => l.id === levelId) || LEVELS[0];
    const rewardXp = levelCfg.xpReward || 10;

    const existing = gameProgress.find(g => g.level_id === levelId);
    const alreadyCompleted = Boolean(existing?.completed);

    const nextAttempts = (existing?.attempts || 0) + 1;
    const score = stats.score !== undefined ? stats.score : 100;
    const accuracy = stats.accuracy !== undefined ? stats.accuracy : 100;
    const completionTimeSeconds = stats.completionTimeSeconds !== undefined ? stats.completionTimeSeconds : 0;

    const { error: gpError } = await supabase
      .from('game_progress')
      .upsert(
        {
          senior_id: activeSeniorId,
          level_id: levelId,
          game_type: levelCfg.gameType,
          score: Math.max(existing?.score || 0, score),
          accuracy: Math.max(Number(existing?.accuracy || 0), accuracy),
          attempts: nextAttempts,
          completion_time_seconds: completionTimeSeconds,
          completed: true,
          xp_earned: alreadyCompleted ? (existing?.xp_earned || rewardXp) : rewardXp,
          completed_at: new Date().toISOString()
        },
        { onConflict: 'senior_id,level_id' }
      );

    if (gpError) {
      console.error('Failed to save game progress:', gpError);
      showToast('Failed to save game progress', 'error');
      return;
    }

    // Award XP only once per completed level
    if (!alreadyCompleted && seniorProfile) {
      const today = new Date().toISOString().split('T')[0];
      const shouldBumpStreak = seniorProfile.last_streak_date !== today;
      const newXp = (seniorProfile.xp || 0) + rewardXp;
      const newStreak = shouldBumpStreak ? (seniorProfile.streak || 0) + 1 : (seniorProfile.streak || 0);
      const newStreakDate = shouldBumpStreak ? today : seniorProfile.last_streak_date;

      await supabase
        .from('profiles')
        .update({
          xp: newXp,
          streak: newStreak,
          last_streak_date: newStreakDate,
          updated_at: new Date().toISOString()
        })
        .eq('id', activeSeniorId);
    }

    await loadSeniorData(activeSeniorId);
  };

  // Encouragement Messages
  const sendEncouragement = async (messageText) => {
    if (!supabase || !activeSeniorId || !authUser) return;
    const { error } = await supabase.from('encouragements').insert({
      senior_id: activeSeniorId,
      family_member_id: authUser.id,
      sender_name: ownProfile?.name || 'Family Member',
      message: messageText.trim()
    });
    if (error) {
      showToast(error.message, 'error');
      return;
    }
    await loadSeniorData(activeSeniorId);
    showToast(`Encouragement message sent to ${seniorProfile?.name || 'Senior'}!`);
  };

  // Memories (Private Storage Bucket + PostgreSQL Metadata)
  const uploadMemory = async ({ file, title, description = '', album = 'Family Album' }) => {
    if (!supabase || !activeSeniorId || !authUser) {
      throw new Error('Must be connected to upload memories.');
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
    if (!isImage && !isVideo) {
      throw new Error('Unsupported file type. Please upload JPEG, PNG, WebP, GIF, MP4, WebM, or MOV.');
    }
    if (file.size > MAX_MEMORY_BYTES) {
      throw new Error('File is too large. Maximum allowed size is 50 MB.');
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${activeSeniorId}/${authUser.id}/${Date.now()}_${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from('memories')
      .upload(filePath, file, { contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;

    const { error: dbError } = await supabase.from('memories').insert({
      senior_id: activeSeniorId,
      uploader_id: authUser.id,
      file_path: filePath,
      file_type: isVideo ? 'video' : 'image',
      mime_type: file.type,
      title: title.trim() || file.name,
      description: description.trim(),
      album: album.trim() || 'Family Album'
    });

    if (dbError) {
      await supabase.storage.from('memories').remove([filePath]);
      throw dbError;
    }

    await loadSeniorData(activeSeniorId);
    showToast('Memory shared successfully!', 'photo_library');
  };

  // Family Recall cards are image memories with optional browser-recorded audio.
  const uploadRecallCard = async ({ file, personName, relationship, audioBlob, audioMimeType }) => {
    if (!supabase || !activeSeniorId || !authUser) throw new Error('Connect to a senior before sharing a recall card.');
    if (!file || !ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error('Please choose a JPEG, PNG, WebP, or GIF photo.');
    if (file.size > MAX_MEMORY_BYTES) throw new Error('Photo is too large. Maximum allowed size is 50 MB.');
    if (!personName?.trim() || !relationship?.trim()) throw new Error('Please add the person’s name and relationship.');
    if (audioBlob && audioBlob.size > MAX_AUDIO_BYTES) throw new Error('Recording is too large. Please keep it under 10 MB.');

    const stamp = Date.now();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `${activeSeniorId}/${authUser.id}/${stamp}_${safeName}`;
    let audioPath = null;
    let savedAudioMimeType = null;
    const { error: imageError } = await supabase.storage.from('memories').upload(filePath, file, { contentType: file.type, upsert: false });
    if (imageError) throw imageError;
    try {
      if (audioBlob?.size) {
        // MediaRecorder may include codec parameters (for example
        // "audio/webm;codecs=opus"). Storage accepts the matching base MIME type.
        const mime = normalizeAudioMimeType(audioMimeType || audioBlob.type);
        if (!ALLOWED_AUDIO_TYPES.includes(mime)) throw new Error('This recording format is not supported. Please use a modern browser.');
        const extension = audioExtensionForMimeType(mime);
        savedAudioMimeType = mime;
        audioPath = `${activeSeniorId}/${authUser.id}/${stamp}_voice.${extension}`;
        const { error: audioError } = await supabase.storage.from('memories').upload(audioPath, audioBlob, { contentType: mime, upsert: false });
        if (audioError) throw audioError;
      }
      const { error: dbError } = await supabase.from('memories').insert({
        senior_id: activeSeniorId, uploader_id: authUser.id, file_path: filePath, file_type: 'image', mime_type: file.type,
        title: personName.trim(), description: `${relationship.trim()} of the senior`, album: 'Family Recall',
        person_name: personName.trim(), relationship: relationship.trim(), audio_file_path: audioPath,
        audio_mime_type: savedAudioMimeType, is_recall_card: true
      });
      if (dbError) throw dbError;
    } catch (error) {
      await supabase.storage.from('memories').remove([filePath, audioPath].filter(Boolean));
      throw error;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Family Recall card saved!', 'face');
  };

  const updateRecallCard = async (memory, { personName, relationship, file }) => {
    if (!supabase || !personName?.trim() || !relationship?.trim()) throw new Error('Please add the person’s name and relationship.');
    if (file && (!ALLOWED_IMAGE_TYPES.includes(file.type) || file.size > MAX_MEMORY_BYTES)) {
      throw new Error('Use a JPEG, PNG, WebP, or GIF photo under 50 MB.');
    }
    let newPath = null;
    if (file) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      newPath = `${activeSeniorId}/${authUser.id}/${Date.now()}_${safeName}`;
      const { error: uploadError } = await supabase.storage.from('memories').upload(newPath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
    }
    const update = {
      title: personName.trim(), person_name: personName.trim(), relationship: relationship.trim(), description: `${relationship.trim()} of the senior`
    };
    if (newPath) { update.file_path = newPath; update.mime_type = file.type; }
    const { error } = await supabase.from('memories').update(update).eq('id', memory.id);
    if (error) {
      if (newPath) await supabase.storage.from('memories').remove([newPath]);
      throw error;
    }
    if (newPath) await supabase.storage.from('memories').remove([memory.file_path]);
    await loadSeniorData(activeSeniorId);
    showToast('Recall card updated', 'edit');
  };

  const deleteMemory = async (memory) => {
    if (!supabase || !activeSeniorId) return;
    const { error: storageErr } = await supabase.storage.from('memories').remove([memory.file_path, memory.audio_file_path].filter(Boolean));
    if (storageErr) {
      showToast(storageErr.message, 'error');
      return;
    }
    const { error: dbErr } = await supabase.from('memories').delete().eq('id', memory.id);
    if (dbErr) {
      showToast(dbErr.message, 'error');
      return;
    }
    await loadSeniorData(activeSeniorId);
    showToast('Memory deleted', 'delete');
  };

  // Computed properties matching existing UI expectations
  const completedLevels = gameProgress.filter(g => g.completed).map(g => g.level_id);
  const maxCompleted = completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
  const unlockedLevels = [];
  for (let i = 1; i <= Math.min(maxCompleted + 1, 20); i++) {
    unlockedLevels.push(i);
  }

  const userRole = ownProfile?.role || 'senior';
  const selectedLanguage = ownProfile?.preferred_language || seniorProfile?.preferred_language || 'English';
  const streak = seniorProfile?.streak ?? 0;
  const xp = seniorProfile?.xp ?? 0;

  const familyContact = emergencyContacts.find(c => c.contact_type === 'family');
  const policeContact = emergencyContacts.find(c => c.contact_type === 'police');
  const hospitalContact = emergencyContacts.find(c => c.contact_type === 'hospital');

  const currentUser = {
    id: seniorProfile?.id || ownProfile?.id,
    name: seniorProfile?.name || ownProfile?.name || 'User',
    age: seniorProfile?.age ?? ownProfile?.age ?? '',
    condition: seniorProfile?.profile_info?.condition || 'Early-stage Dementia',
    address: seniorProfile?.profile_info?.address || 'Not set',
    phone: familyContact?.phone_number || seniorProfile?.profile_info?.phone || 'Not set',
    familyContactName: familyContact ? `${familyContact.contact_name} (${familyContact.relationship})` : 'Not set',
    invitationCode: seniorProfile?.invitation_code || ownProfile?.invitation_code || '',
    emergencyContacts: {
      family: familyContact?.phone_number || '',
      police: policeContact?.phone_number || '100',
      hospital: hospitalContact?.phone_number || '108'
    }
  };

  const recentActivities = [
    ...gameProgress
      .filter(g => g.completed)
      .map(g => {
        const cfg = LEVELS.find(l => l.id === g.level_id) || { title: `Level ${g.level_id}`, gameType: g.game_type };
        return {
          id: `gp-${g.id}`,
          title: `${cfg.title} (Level ${g.level_id})`,
          subtitle: `Score: ${g.score} • Accuracy: ${Math.round(Number(g.accuracy))}% • +${g.xp_earned} XP`,
          time: new Date(g.completed_at).toLocaleDateString([], { month: 'short', day: 'numeric' }),
          ts: new Date(g.completed_at).getTime(),
          icon: g.game_type === 'memory-match' ? 'psychology' : g.game_type === 'word-puzzle' ? 'extension' : g.game_type === 'family-recall' ? 'face' : 'hive',
          color: 'primary'
        };
      }),
    ...activityLogs.map(log => ({
      id: `log-${log.id}`,
      title: log.task_name,
      subtitle: 'Completed daily routine activity',
      time: new Date(log.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ts: new Date(log.completed_at).getTime(),
      icon: 'task_alt',
      color: 'secondary'
    }))
  ]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 10);

  return (
    <MindlyContext.Provider
      value={{
        isSupabaseConfigured,
        session,
        authUser,
        ownProfile,
        seniorProfile,
        familyLinks,
        authLoading,
        activeSeniorId,
        userRole,
        currentScreen,
        selectedLanguage,
        streak,
        xp,
        completedLevels,
        unlockedLevels,
        activeGameLevelId,
        dailyActivities,
        activityLogs,
        gameProgress,
        dailyHabits,
        encouragementMessages,
        memories,
        memoriesLoading,
        memoriesError,
        emergencyContacts,
        recentActivities,
        currentUser,
        activeToast,
        signUp,
        signIn,
        signOut,
        connectToSenior,
        disconnectFamilyLink,
        setScreen,
        selectLanguage,
        updateProfileInfo,
        saveEmergencyContact,
        deleteEmergencyContact,
        startLevel,
        completeCurrentLevel,
        toggleActivity,
        addFamilyTask,
        editFamilyTask,
        deleteFamilyTask,
        sendEncouragement,
        uploadMemory,
        uploadRecallCard,
        updateRecallCard,
        deleteMemory,
        incrementWater,
        toggleSunlight,
        showToast
      }}
    >
      {children}
    </MindlyContext.Provider>
  );
};

export const useMindly = () => {
  const context = useContext(MindlyContext);
  if (!context) {
    throw new Error('useMindly must be used within a MindlyProvider');
  }
  return context;
};
