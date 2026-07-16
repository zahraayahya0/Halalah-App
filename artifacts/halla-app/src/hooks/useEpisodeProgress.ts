import { useState, useCallback } from "react";

export interface EpisodeProgressState {
  completedIds: number[];
  savedIds: number[];
  totalPoints: number;
}

const STORAGE_KEY = "halla_episode_progress";

function loadProgress(): EpisodeProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completedIds: [], savedIds: [], totalPoints: 0 };
    return JSON.parse(raw) as EpisodeProgressState;
  } catch {
    return { completedIds: [], savedIds: [], totalPoints: 0 };
  }
}

function saveProgress(state: EpisodeProgressState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useEpisodeProgress() {
  const [progress, setProgress] = useState<EpisodeProgressState>(loadProgress);

  const markCompleted = useCallback((episodeId: number, points: number) => {
    setProgress((prev) => {
      if (prev.completedIds.includes(episodeId)) return prev;
      const next = {
        ...prev,
        completedIds: [...prev.completedIds, episodeId],
        totalPoints: prev.totalPoints + points,
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const toggleSaved = useCallback((episodeId: number) => {
    setProgress((prev) => {
      const isSaved = prev.savedIds.includes(episodeId);
      const next = {
        ...prev,
        savedIds: isSaved
          ? prev.savedIds.filter((id) => id !== episodeId)
          : [...prev.savedIds, episodeId],
      };
      saveProgress(next);
      return next;
    });
  }, []);

  const isCompleted = useCallback(
    (episodeId: number) => progress.completedIds.includes(episodeId),
    [progress.completedIds]
  );

  const isSaved = useCallback(
    (episodeId: number) => progress.savedIds.includes(episodeId),
    [progress.savedIds]
  );

  return { progress, markCompleted, toggleSaved, isCompleted, isSaved };
}
