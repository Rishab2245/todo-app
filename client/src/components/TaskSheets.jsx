import { createContext, useContext, useMemo, useState } from 'react'
import TaskDetails from './TaskDetails.jsx'
import TaskForm from './TaskForm.jsx'

const TaskSheetContext = createContext(null)
export const useTaskSheets = () => useContext(TaskSheetContext)

// One place that owns the add / edit / view sheets, so any screen can open them.
export function TaskSheetProvider({ children }) {
  const [sheet, setSheet] = useState(null)

  const actions = useMemo(
    () => ({
      addTask: (date, onSaved) => setSheet({ type: 'form', date, onSaved }),
      editTask: (task) => setSheet({ type: 'form', task }),
      viewTask: (task) => setSheet({ type: 'details', task }),
    }),
    [],
  )
  const close = () => setSheet(null)

  return (
    <TaskSheetContext value={actions}>
      {children}
      {sheet?.type === 'form' && (
        <TaskForm key="form" task={sheet.task} date={sheet.date} onSaved={sheet.onSaved} onClose={close} />
      )}
      {sheet?.type === 'details' && (
        <TaskDetails key="details" task={sheet.task} onEdit={actions.editTask} onClose={close} />
      )}
    </TaskSheetContext>
  )
}
