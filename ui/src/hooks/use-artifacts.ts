import { useState, useCallback } from "react";
import { type Artifact } from "@/lib/liveblocks";

export function useArtifacts() {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [selectedArtifactId, setSelectedArtifactId] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const addArtifacts = useCallback((newArtifacts: Artifact[]) => {
    if (newArtifacts.length === 0) return;
    
    setArtifacts((prev: Artifact[]) => {
      const existingIds = new Set(prev.map((a: Artifact) => a.content));
      const uniqueNew = newArtifacts.filter((a: Artifact) => !existingIds.has(a.content));
      return [...prev, ...uniqueNew];
    });
    
    if (newArtifacts.length > 0) {
      setSelectedArtifactId(newArtifacts[0].id);
      setIsPanelOpen(true);
    }
  }, []);

  const updateArtifact = useCallback((id: string, content: string) => {
    setArtifacts((prev: Artifact[]) =>
      prev.map((artifact: Artifact) =>
        artifact.id === id
          ? { ...artifact, content, updatedAt: Date.now() }
          : artifact
      )
    );
  }, []);

  const clearArtifacts = useCallback(() => {
    setArtifacts([]);
    setSelectedArtifactId(null);
    setIsPanelOpen(false);
  }, []);

  const selectArtifact = useCallback((id: string | null) => {
    setSelectedArtifactId(id);
    if (id) {
      setIsPanelOpen(true);
    }
  }, []);

  const togglePanel = useCallback(() => {
    setIsPanelOpen((prev: boolean) => !prev);
  }, []);

  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
  }, []);

  const openPanel = useCallback(() => {
    setIsPanelOpen(true);
  }, []);

  return {
    artifacts,
    selectedArtifactId,
    isPanelOpen,
    addArtifacts,
    updateArtifact,
    clearArtifacts,
    selectArtifact,
    togglePanel,
    closePanel,
    openPanel,
  };
}
