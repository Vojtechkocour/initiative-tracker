// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CampaignList } from './pages/CampaignList'
import { CampaignDetail } from './pages/CampaignDetail'
import { FightSetup } from './pages/FightSetup'
import { FightRun } from './pages/FightRun'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CampaignList />} />
        <Route path="/campaign/:id" element={<CampaignDetail />} />
        <Route path="/campaign/:id/fight/:fightId/setup" element={<FightSetup />} />
        <Route path="/campaign/:id/fight/:fightId/run" element={<FightRun />} />
      </Routes>
    </BrowserRouter>
  )
}
