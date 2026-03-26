'use client'

import { useRouter } from 'next/navigation'

export default function OnboardingStep1Page() {
  const router = useRouter()
  
  // Redirect to the main onboarding page which handles all steps
  router.replace('/onboarding')
  return null
}
