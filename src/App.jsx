import { useState } from 'react'
import './App.css'

function App() {
  const [workouts, setWorkouts] = useState([
    { id: 1, name: 'Bicep Curls', category: 'Arms' },
    { id: 2, name: 'Tricep Extensions', category: 'Arms' },
    { id: 3, name: 'Shoulder Press', category: 'Shoulders' },
    { id: 4, name: 'Squats', category: 'Legs' },
    { id: 5, name: 'Sit-ups', category: 'Core', defaultReps: 20 },
    { id: 6, name: 'Push-ups', category: 'Upper Body' },
    { id: 7, name: 'Swimmers', category: 'Core', isTimed: true },
    { id: 8, name: 'Planks', category: 'Core', isTimed: true },
  ])

  const [currentWorkout, setCurrentWorkout] = useState(null)
  const [sets, setSets] = useState([
    { id: 1, reps: 0, completed: false },
    { id: 2, reps: 0, completed: false },
    { id: 3, reps: 0, completed: false },
  ])
  const [workoutHistory, setWorkoutHistory] = useState([])
  const [newWorkoutName, setNewWorkoutName] = useState('')
  const [newWorkoutCategory, setNewWorkoutCategory] = useState('')
  const [timers, setTimers] = useState({})

  const selectWorkout = (workout) => {
    setCurrentWorkout(workout)
    const repsToUse = workout.defaultReps || 10
    const initialSets = Array.from({ length: 3 }, (_, i) => ({
      id: i + 1,
      reps: workout.isTimed ? 0 : repsToUse,
      time: workout.isTimed ? 0 : 0,
      completed: false,
    }))
    setSets(initialSets)
    setTimers({})
  }

  const incrementReps = (setId) => {
    setSets(sets.map(set =>
      set.id === setId ? { ...set, reps: set.reps + 1 } : set
    ))
  }

  const decrementReps = (setId) => {
    setSets(sets.map(set =>
      set.id === setId ? { ...set, reps: Math.max(0, set.reps - 1) } : set
    ))
  }

  const startTimer = (setId) => {
    const interval = setInterval(() => {
      setSets(prevSets => prevSets.map(set =>
        set.id === setId ? { ...set, time: set.time + 1 } : set
      ))
    }, 1000)
    setTimers(prev => ({ ...prev, [setId]: interval }))
  }

  const stopTimer = (setId) => {
    if (timers[setId]) {
      clearInterval(timers[setId])
      setTimers(prev => {
        const newTimers = { ...prev }
        delete newTimers[setId]
        return newTimers
      })
    }
  }

  const toggleSetComplete = (setId) => {
    setSets(sets.map(set =>
      set.id === setId ? { ...set, completed: !set.completed } : set
    ))
  }

  const completeWorkout = () => {
    if (currentWorkout) {
      Object.values(timers).forEach(timer => clearInterval(timer))
      const completedSets = sets.filter(set => set.completed)
      setWorkoutHistory([
        ...workoutHistory,
        {
          id: Date.now(),
          workout: currentWorkout.name,
          sets: completedSets,
          date: new Date().toLocaleString(),
        },
      ])
      setCurrentWorkout(null)
      setSets([
        { id: 1, reps: 0, completed: false },
        { id: 2, reps: 0, completed: false },
        { id: 3, reps: 0, completed: false },
      ])
      setTimers({})
    }
  }

  const addCustomWorkout = () => {
    if (newWorkoutName.trim()) {
      setWorkouts([
        ...workouts,
        {
          id: Date.now(),
          name: newWorkoutName,
          category: newWorkoutCategory || 'Custom',
        },
      ])
      setNewWorkoutName('')
      setNewWorkoutCategory('')
    }
  }

  const deleteHistoryEntry = (id) => {
    setWorkoutHistory(workoutHistory.filter(entry => entry.id !== id))
  }

  return (
    <div className="app">
      <header>
        <h1>💪 Workout Tracker</h1>
      </header>

      <div className="container">
        {!currentWorkout ? (
          <div className="workout-selection">
            <h2>Select a Workout</h2>
            <div className="workout-grid">
              {workouts.map(workout => (
                <button
                  key={workout.id}
                  className="workout-button"
                  onClick={() => selectWorkout(workout)}
                >
                  <div className="workout-name">{workout.name}</div>
                  <div className="workout-category">{workout.category}</div>
                </button>
              ))}
            </div>

            <div className="add-workout">
              <h3>Add Custom Workout</h3>
              <input
                type="text"
                placeholder="Workout name"
                value={newWorkoutName}
                onChange={(e) => setNewWorkoutName(e.target.value)}
              />
              <input
                type="text"
                placeholder="Category (optional)"
                value={newWorkoutCategory}
                onChange={(e) => setNewWorkoutCategory(e.target.value)}
              />
              <button onClick={addCustomWorkout}>Add Workout</button>
            </div>
          </div>
        ) : (
          <div className="workout-tracker">
            <div className="workout-header">
              <h2>{currentWorkout.name}</h2>
              <button className="back-button" onClick={() => setCurrentWorkout(null)}>
                ← Back
              </button>
            </div>

            <div className="sets-container">
              {sets.map((set, index) => (
                <div key={set.id} className={`set-card ${set.completed ? 'completed' : ''}`}>
                  <h3>Set {index + 1}</h3>
                  <div className="set-controls">
                    {currentWorkout.isTimed ? (
                      <div className="timer-controls">
                        <div className="timer-display">{set.time}s</div>
                        <div className="timer-buttons">
                          {!timers[set.id] ? (
                            <button
                              className="start-button"
                              onClick={() => startTimer(set.id)}
                              disabled={set.completed}
                            >
                              Start
                            </button>
                          ) : (
                            <button
                              className="stop-button"
                              onClick={() => stopTimer(set.id)}
                            >
                              Stop
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="reps-controls">
                        <button
                          className="decrement-button"
                          onClick={() => decrementReps(set.id)}
                          disabled={set.completed}
                        >
                          -
                        </button>
                        <span className="reps-display">{set.reps} reps</span>
                        <button
                          className="increment-button"
                          onClick={() => incrementReps(set.id)}
                          disabled={set.completed}
                        >
                          +
                        </button>
                      </div>
                    )}
                    <button
                      className={set.completed ? 'undo-button' : 'complete-button'}
                      onClick={() => toggleSetComplete(set.id)}
                    >
                      {set.completed ? '↺ Undo' : '✓ Complete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="finish-button"
              onClick={completeWorkout}
              disabled={!sets.some(set => set.completed)}
            >
              Finish Workout
            </button>
          </div>
        )}

        {workoutHistory.length > 0 && (
          <div className="workout-history">
            <h2>Workout History</h2>
            <div className="history-list">
              {workoutHistory.map(entry => (
                <div key={entry.id} className="history-entry">
                  <div className="history-header">
                    <div>
                      <strong>{entry.workout}</strong>
                      <span className="history-date">{entry.date}</span>
                    </div>
                    <button
                      className="delete-button"
                      onClick={() => deleteHistoryEntry(entry.id)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="history-sets">
                    {entry.sets.map((set, index) => (
                      <span key={index} className="history-set">
                        Set {index + 1}: {set.time ? `${set.time}s` : `${set.reps} reps`}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
