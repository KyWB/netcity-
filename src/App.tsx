import { useState } from 'react'
import { modules, findModule } from './modules'
import { useProgressStore } from './store/progressStore'
import { HomeScreen } from './components/HomeScreen'
import { LessonPlayer } from './components/lesson/LessonPlayer'
import { LabPlayer } from './components/lab/LabPlayer'

type View =
  | { screen: 'home' }
  | { screen: 'lesson'; moduleId: string }
  | { screen: 'lab'; moduleId: string }

export default function App() {
  const [view, setView] = useState<View>({ screen: 'home' })
  const markLesson = useProgressStore((s) => s.markLesson)
  const markLab = useProgressStore((s) => s.markLab)

  const goHome = () => setView({ screen: 'home' })

  if (view.screen === 'home') {
    return (
      <HomeScreen
        modules={modules}
        onSelect={(moduleId) => setView({ screen: 'lesson', moduleId })}
      />
    )
  }

  const module = findModule(view.moduleId)
  if (!module) return <HomeScreen modules={modules} onSelect={(id) => setView({ screen: 'lesson', moduleId: id })} />

  if (view.screen === 'lesson') {
    return (
      <LessonPlayer
        lesson={module.lesson}
        onExit={goHome}
        onComplete={() => {
          markLesson(module.id)
          setView({ screen: 'lab', moduleId: module.id })
        }}
      />
    )
  }

  return <LabPlayer lab={module.lab} onExit={goHome} onComplete={() => markLab(module.id)} />
}
