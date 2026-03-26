'use client'

import { useRouter } from 'next/navigation'

export default function OnboardingStep3Page() {
  const router = useRouter()
  router.replace('/onboarding')
  return null
}
