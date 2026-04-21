import { supabase } from '@/lib/supabase'
import ClubCard from '@/components/ClubCard'
import { Club } from '@/types'

async function getClubs(): Promise<Club[]> {
  const { data } = await supabase.from('clubs').select('*').order('name')
  return (data as Club[]) ?? []
}

export default async function ClubsPage() {
  const clubs = await getClubs()

  return (
    <main className="max-w-6xl mx-auto w-full px-6 pt-28 pb-20">
      <div className="mb-8 space-y-1">
        <h1 className="text-3xl font-bold text-white">clubs</h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>All UIUC clubs on onehub.</p>
      </div>

      {clubs.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg">No clubs yet — check back soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {clubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </div>
      )}
    </main>
  )
}
