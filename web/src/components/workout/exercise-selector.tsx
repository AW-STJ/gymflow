"use client";

import { useState } from "react";
import { CheckCircle2Icon, CircleIcon, SearchIcon, PlusCircleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Exercise } from "@/types";
import type { DayExercise } from "@/lib/db/queries";
import { searchExercises, createCustomExercise } from "@/lib/db/queries";

interface ExerciseSelectorProps {
  exercises: DayExercise[];
  selectedIds: number[];
  onToggle: (exerciseId: number) => void;
  onContinue: () => void;
  customExercises?: Exercise[];
  onCustomExercisesChange?: (exercises: Exercise[]) => void;
}

export function ExerciseSelector({
  exercises,
  selectedIds,
  onToggle,
  onContinue,
  customExercises = [],
  onCustomExercisesChange,
}: ExerciseSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Exercise[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Group program exercises by muscle group
  const grouped: Record<string, DayExercise[]> = {};
  for (const de of exercises) {
    const group = de.exercise.muscleGroup;
    if (!grouped[group]) grouped[group] = [];
    grouped[group].push(de);
  }

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const results = await searchExercises(query.trim());
    // Exclude exercises already in the program day list
    const programExerciseIds = new Set(exercises.map((de) => de.exercise.id));
    const customIds = new Set(customExercises.map((e) => e.id));
    const filtered = results.filter(
      (e) => !programExerciseIds.has(e.id) && !customIds.has(e.id)
    );
    setSearchResults(filtered);
    setIsSearching(false);
  };

  const handleCreateCustom = async () => {
    if (searchQuery.trim().length < 2) return;
    const exercise = await createCustomExercise(searchQuery.trim(), "Custom");
    onCustomExercisesChange?.([...customExercises, exercise]);
    if (exercise.id !== undefined) {
      onToggle(exercise.id);
    }
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleAddSearchResult = (exercise: Exercise) => {
    onCustomExercisesChange?.([...customExercises, exercise]);
    if (exercise.id !== undefined) {
      onToggle(exercise.id);
    }
    setSearchResults((prev) => prev.filter((e) => e.id !== exercise.id));
  };

  return (
    <div className="pb-24">
      <div className="space-y-4">
        {Object.entries(grouped).map(([muscleGroup, items]) => (
          <div key={muscleGroup} className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {muscleGroup}
            </p>
            {items.map((de) => {
              const exerciseId = de.exercise.id!;
              const isSelected = selectedIds.includes(exerciseId);

              return (
                <button
                  key={exerciseId}
                  type="button"
                  onClick={() => onToggle(exerciseId)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  {isSelected ? (
                    <CheckCircle2Icon className="h-5 w-5 shrink-0 text-primary" />
                  ) : (
                    <CircleIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {de.exercise.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {de.programExercise.targetSets} sets
                  </span>
                </button>
              );
            })}
          </div>
        ))}

        {/* Custom exercises already added */}
        {customExercises.length > 0 && (
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Custom
            </p>
            {customExercises.map((exercise) => {
              const exerciseId = exercise.id!;
              const isSelected = selectedIds.includes(exerciseId);

              return (
                <button
                  key={exerciseId}
                  type="button"
                  onClick={() => onToggle(exerciseId)}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? "bg-accent text-accent-foreground"
                      : "hover:bg-muted"
                  }`}
                >
                  {isSelected ? (
                    <CheckCircle2Icon className="h-5 w-5 shrink-0 text-primary" />
                  ) : (
                    <CircleIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                  )}
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {exercise.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    3 sets
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Search / add custom exercises */}
        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Add Exercise
          </p>
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search or create exercise..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Search results */}
          {searchResults.length > 0 && (
            <div className="space-y-1">
              {searchResults.map((exercise) => (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => handleAddSearchResult(exercise)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-muted"
                >
                  <PlusCircleIcon className="h-5 w-5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {exercise.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {exercise.muscleGroup}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Create button when no match */}
          {searchQuery.trim().length >= 2 &&
            searchResults.length === 0 &&
            !isSearching && (
              <Button
                variant="outline"
                className="w-full justify-start gap-2"
                onClick={handleCreateCustom}
              >
                <PlusCircleIcon className="h-4 w-4" />
                Create &quot;{searchQuery.trim()}&quot;
              </Button>
            )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-16 border-t bg-background px-4 py-3">
        <div className="mx-auto max-w-lg">
          <p className="mb-2 text-center text-sm text-muted-foreground">
            Selected: {selectedIds.length} exercise{selectedIds.length !== 1 ? "s" : ""}
          </p>
          <Button
            className="w-full"
            size="lg"
            disabled={selectedIds.length < 1}
            onClick={onContinue}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
