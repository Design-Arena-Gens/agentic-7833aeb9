'use client'

import dynamic from 'next/dynamic'

const WatchMechanism = dynamic(() => import('../components/WatchMechanism'), {
  ssr: false,
})

export default function Home() {
  return <WatchMechanism />
}
