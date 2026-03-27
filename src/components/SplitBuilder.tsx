// src/components/SplitBuilder.tsx
import React, { useState } from 'react';
import type { Split, Day, Exercise } from '../types';
import { Plus, Trash2, X, Copy, Check, GripVertical } from 'lucide-react';
import { ExerciseAutocomplete } from './ExerciseAutocomplete';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Props {
  split: Split;
  setSplit: React.Dispatch<React.SetStateAction<Split>>;
}

const TYPE_COLORS: Record<Exercise['type'], string> = {
  compound:  'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/25',
  isolation: 'bg-purple-500/10 text-purple-400 ring-1 ring-purple-500/25',
};

// ── Single sortable day card ──────────────────────────────────────────────────
interface DayCardProps {
  day: Day;
  index: number;
  isDragOverlay?: boolean;
  wasCopied: boolean;
  canCopy: boolean;
  onRemove: () => void;
  onCopy: () => void;
  onNameChange: (name: string) => void;
  onAddExercise: (exercise: Exercise) => void;
  onRemoveExercise: (id: string) => void;
}

const DayCard: React.FC<DayCardProps> = ({
  day,
  index,
  isDragOverlay = false,
  wasCopied,
  canCopy,
  onRemove,
  onCopy,
  onNameChange,
  onAddExercise,
  onRemoveExercise,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: day.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const defaultLabel = `Day ${index + 1}`;

  return (
    <div
      ref={isDragOverlay ? undefined : setNodeRef}
      style={isDragOverlay ? undefined : style}
      className={`bg-gray-900 border rounded-xl p-5 shadow-lg shadow-black/20 ${
        isDragging ? 'border-indigo-500/50' : 'border-gray-800'
      } ${isDragOverlay ? 'shadow-2xl shadow-black/60 border-indigo-500/60 rotate-1 scale-[1.02]' : ''}`}
    >
      {/* Day header */}
      <div className="flex justify-between items-center mb-4">
        {/* Drag handle */}
        <div
          {...(isDragOverlay ? {} : attributes)}
          {...(isDragOverlay ? {} : listeners)}
          className="mr-2 text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing touch-none"
          title="Drag to reorder"
        >
          <GripVertical size={18} />
        </div>

        <input
          className="bg-transparent text-lg font-bold text-white border-b border-transparent hover:border-gray-700 focus:border-green-500 focus:outline-none transition-colors flex-1 placeholder:text-gray-500"
          placeholder={defaultLabel}
          value={day.name || ""}
          onChange={(e) => onNameChange(e.target.value)}
        />

        <div className="flex items-center gap-1 ml-2 flex-shrink-0">
          {/* Copy button */}
          <button
            onClick={onCopy}
            disabled={!canCopy}
            title={canCopy ? "Duplicate to end" : "Maximum 10 days reached"}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-400 disabled:text-gray-600 disabled:cursor-not-allowed px-2 py-1.5 rounded-md hover:bg-indigo-500/10 transition-colors"
          >
            {wasCopied
              ? <Check size={14} className="text-green-400" />
              : <Copy size={14} />}
            <span>{wasCopied ? "Copied!" : "Copy"}</span>
          </button>

          {/* Remove button */}
          <button
            onClick={onRemove}
            className="text-gray-500 hover:text-red-500 p-1.5 rounded-md hover:bg-gray-800 transition-colors"
            title="Remove Day"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      {/* Exercise tags */}
      <div className="space-y-2 mb-4">
        {day.exercises.length === 0 && (
          <div className="text-gray-600 text-sm italic px-1">
            Rest day — search below to add exercises
          </div>
        )}
        {day.exercises.map((ex) => (
          <div
            key={ex.id}
            className="flex items-center justify-between gap-2 bg-gray-800/60 rounded-lg px-3 py-2 group border border-gray-700/50"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className={`flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[ex.type]}`}>
                {ex.type === 'compound' ? 'C' : 'I'}
              </span>
              <span className="text-sm text-gray-200 truncate">{ex.name}</span>
              <span className="text-xs text-gray-500 capitalize truncate hidden sm:block">
                P: {ex.muscles.primary.join(', ')}
                {ex.muscles.secondary.length > 0 && ` | S: ${ex.muscles.secondary.join(', ')}`}
              </span>
            </div>
            <button
              onClick={() => onRemoveExercise(ex.id)}
              className="text-gray-600 hover:text-red-400 p-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all rounded hover:bg-gray-700"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Autocomplete search */}
      <ExerciseAutocomplete
        existingExercises={day.exercises}
        onSelect={onAddExercise}
      />
    </div>
  );
};

// ── SplitBuilder ─────────────────────────────────────────────────────────────
export const SplitBuilder: React.FC<Props> = ({ split, setSplit }) => {
  const [recentlyCopied, setRecentlyCopied] = useState<string | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setSplit(prev => {
      const oldIndex = prev.findIndex(d => d.id === active.id);
      const newIndex = prev.findIndex(d => d.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  const addDay = () => {
    if (split.length >= 10) return;
    setSplit(prev => [...prev, { id: Date.now().toString(), exercises: [] }]);
  };

  const removeDay = (id: string) => setSplit(split.filter(d => d.id !== id));

  const copyDay = (index: number) => {
    if (split.length >= 10) return;
    setSplit(prev => {
      const src = prev[index];
      const copy: Day = {
        ...src,
        id: Date.now().toString(),
        name: src.name ? `${src.name} (Copy)` : undefined,
        exercises: [...src.exercises],
      };
      return [...prev, copy]; // append to end
    });
    setRecentlyCopied(split[index].id);
    setTimeout(() => setRecentlyCopied(null), 1500);
  };

  const updateDayName = (id: string, name: string) =>
    setSplit(split.map(d => d.id === id ? { ...d, name } : d));

  const addExercise = (dayId: string, exercise: Exercise) =>
    setSplit(split.map(d => {
      if (d.id !== dayId) return d;
      if (d.exercises.some(e => e.id === exercise.id)) return d;
      return { ...d, exercises: [...d.exercises, exercise] };
    }));

  const removeExercise = (dayId: string, exerciseId: string) =>
    setSplit(split.map(d =>
      d.id !== dayId ? d : { ...d, exercises: d.exercises.filter(e => e.id !== exerciseId) }
    ));

  const activeDragDay = activeDragId ? split.find(d => d.id === activeDragId) : null;
  const activeDragIndex = activeDragId ? split.findIndex(d => d.id === activeDragId) : -1;
  const canCopy = split.length < 10;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={split.map(d => d.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-6">
          {split.map((day, index) => (
            <DayCard
              key={day.id}
              day={day}
              index={index}
              wasCopied={recentlyCopied === day.id}
              canCopy={canCopy}
              onRemove={() => removeDay(day.id)}
              onCopy={() => copyDay(index)}
              onNameChange={(name) => updateDayName(day.id, name)}
              onAddExercise={(ex) => addExercise(day.id, ex)}
              onRemoveExercise={(exId) => removeExercise(day.id, exId)}
            />
          ))}
        </div>
      </SortableContext>

      {/* Floating overlay card while dragging */}
      <DragOverlay>
        {activeDragDay && activeDragIndex >= 0 ? (
          <DayCard
            day={activeDragDay}
            index={activeDragIndex}
            isDragOverlay
            wasCopied={false}
            canCopy={canCopy}
            onRemove={() => {}}
            onCopy={() => {}}
            onNameChange={() => {}}
            onAddExercise={() => {}}
            onRemoveExercise={() => {}}
          />
        ) : null}
      </DragOverlay>

      <button
        onClick={addDay}
        disabled={split.length >= 10}
        className="mt-6 flex items-center justify-center w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors shadow-lg shadow-indigo-500/20 disabled:shadow-none"
      >
        <Plus size={20} className="mr-2" />
        {split.length >= 10 ? "Maximum 10 days reached" : `Add Day ${split.length + 1}`}
      </button>
    </DndContext>
  );
};
