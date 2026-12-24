import { useNavigate } from 'react-router-dom'
import { Zigzag } from '../components/Icons.jsx'
import { finishOnboarding } from '../lib/storage.js'

export default function Onboarding() {
  const navigate = useNavigate()

  function start() {
    finishOnboarding()
    navigate('/', { replace: true })
  }

  return (
    <main className="flex min-h-dvh flex-col bg-brand md:flex-row">
      <div className="relative min-h-60 flex-1 overflow-hidden text-brand-light md:flex-1" aria-hidden="true">
        <div className="absolute -top-11.5 -right-4.5 size-22 rounded-full border-19 border-current md:size-40 md:border-34" />
        <Zigzag className="absolute top-[19.4%] -left-4.75 w-35.25 md:w-56" />
        <Zigzag className="absolute -right-4.5 bottom-[6.1%] w-35.25 md:w-56" />
      </div>
      <div className="flex min-h-[34.6dvh] flex-col bg-white px-6 pt-6 pb-8 md:flex-1 md:justify-center md:px-16">
        <h1 className="text-2xl leading-9 font-semibold text-black md:text-4xl">Manage What To Do</h1>
        <p className="mt-4 mb-8 max-w-77 text-xs leading-4.5 text-[#717171] md:max-w-sm md:text-base md:leading-6">
          The best way to manage what you have to do, don't forget your plans
        </p>
        <button
          onClick={start}
          className="mt-auto h-12 w-full bg-brand font-medium text-white transition-colors hover:bg-brand-dark md:mt-10 md:max-w-sm"
        >
          Get Started
        </button>
      </div>
    </main>
  )
}
