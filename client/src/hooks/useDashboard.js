import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

function normalizeLinks(links = []) {
  return links.map((link, index) => ({
    ...link,
    order_index: index,
    emoji: link.emoji || link.icon,
  }));
}

function parseJsonField(val) {
  if (val == null || val === '') return null;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return null;
  }
}

function normalizeUser(user) {
  if (!user) return user;
  return {
    ...user,
    custom_theme_json: parseJsonField(user.custom_theme_json),
    featured_block_json: parseJsonField(user.featured_block_json),
    section_order_json: parseJsonField(user.section_order_json),
    hide_branding: Number(user.hide_branding) === 1,
    email_capture_enabled: Number(user.email_capture_enabled) === 1,
    show_projects: user.show_projects === undefined ? true : Number(user.show_projects) === 1,
    show_socials: user.show_socials === undefined ? true : Number(user.show_socials) === 1,
    show_contact: user.show_contact === undefined ? true : Number(user.show_contact) === 1,
  };
}

function normalizeProfile(profile) {
  if (!profile) return null;
  return {
    ...profile,
    user: normalizeUser({ ...(profile.user || {}) }),
    links: normalizeLinks(profile.links || []),
    projects: profile.projects || [],
  };
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function useDashboard() {
  const [profileDraft, setProfileDraft] = useState(null);
  const [savedProfile, setSavedProfile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedAt, setSavedAt] = useState(0);

  const loadProfile = useCallback(async () => {
    const data = await api.get('/profile');
    const normalized = normalizeProfile(data);
    setProfileDraft(normalized);
    setSavedProfile(normalized);
    setSaveError('');
  }, []);

  useEffect(() => {
    if (!savedAt) return undefined;
    const timer = window.setTimeout(() => setSavedAt(0), 2000);
    return () => window.clearTimeout(timer);
  }, [savedAt]);

  const isDirty = useMemo(() => {
    if (!profileDraft || !savedProfile) return false;
    return !deepEqual(profileDraft, savedProfile);
  }, [profileDraft, savedProfile]);

  const updateUserField = useCallback((field, value) => {
    setProfileDraft((prev) => {
      if (!prev) return prev;
      return { ...prev, user: { ...prev.user, [field]: value } };
    });
  }, []);

  const setLinks = useCallback((updater) => {
    setProfileDraft((prev) => {
      if (!prev) return prev;
      const nextLinks = typeof updater === 'function' ? updater(prev.links || []) : updater;
      return { ...prev, links: normalizeLinks(nextLinks || []) };
    });
  }, []);

  const discardChanges = useCallback(() => {
    setProfileDraft(savedProfile);
    setSaveError('');
    setSavedAt(0);
  }, [savedProfile]);

  const saveChanges = useCallback(async () => {
    if (!profileDraft || !savedProfile || isSaving) return { ok: false };
    setSaveError('');
    setIsSaving(true);
    try {
      const u = profileDraft.user || {};
      const customJson =
        u.custom_theme_json && typeof u.custom_theme_json === 'object'
          ? JSON.stringify(u.custom_theme_json)
          : u.custom_theme_json || '';
      const featuredJson =
        u.featured_block_json && typeof u.featured_block_json === 'object'
          ? JSON.stringify(u.featured_block_json)
          : u.featured_block_json || '';
      const sectionOrderJson =
        Array.isArray(u.section_order_json)
          ? JSON.stringify(u.section_order_json)
          : u.section_order_json || null;

      const userPayload = {
        name: u.name || '',
        username: (u.username || '').toLowerCase().trim(),
        bio: u.bio || '',
        avatar_url: u.avatar_url || '',
        announcement: u.announcement || '',
        spotify_url: u.spotify_url || '',
        button_style: u.button_style || 'rounded',
        social_twitter: u.social_twitter || '',
        social_github: u.social_github || '',
        social_linkedin: u.social_linkedin || '',
        social_instagram: u.social_instagram || '',
        theme: u.theme || 'Sahara',
        custom_theme_json: customJson || null,
        dashboard_theme: u.dashboard_theme || 'system',
        font_pair: u.font_pair || 'default',
        og_title: u.og_title || '',
        og_description: u.og_description || '',
        og_image_url: u.og_image_url || '',
        favicon_url: u.favicon_url || '',
        hide_branding: !!u.hide_branding,
        webhook_url: u.webhook_url || '',
        email_blocklist: u.email_blocklist || '',
        featured_block_json: featuredJson || null,
        custom_domain: u.custom_domain || '',
        email_capture_enabled: !!u.email_capture_enabled,
        layout_variant: u.layout_variant || 'stacked',
        section_order_json: sectionOrderJson,
        show_projects: u.show_projects !== false,
        show_socials: u.show_socials !== false,
        show_contact: u.show_contact !== false,
      };

      if (u.page_password !== undefined && u.page_password !== null) {
        userPayload.page_password = u.page_password;
      }

      const updatedProfile = await api.put('/profile', userPayload);
      const mergedUser = normalizeUser({ ...profileDraft.user, ...(updatedProfile.user || {}) });
      delete mergedUser.page_password;
      const latest = {
        ...profileDraft,
        user: mergedUser,
      };
      setSavedProfile(latest);
      setProfileDraft(latest);
      setSavedAt(Date.now());
      return { ok: true, user: latest.user };
    } catch (err) {
      setSaveError(err.message || 'Failed to save changes');
      return { ok: false };
    } finally {
      setIsSaving(false);
    }
  }, [isSaving, profileDraft, savedProfile]);

  return {
    profileDraft,
    savedProfile,
    isDirty,
    isSaving,
    saveError,
    savedAt,
    loadProfile,
    updateUserField,
    setLinks,
    discardChanges,
    saveChanges,
    setProfileDraft,
    setSavedProfile,
  };
}
