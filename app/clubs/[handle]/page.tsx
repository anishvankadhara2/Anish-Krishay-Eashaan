import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Link2, Globe, ArrowLeft } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import PostCard from '@/components/PostCard'
import { Club, Post } from '@/types'
import { CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/clubs'

interface Props {
  params: Promise<{ handle: string }>
}

async function getClub(handle: string): Promise<Club | null> {
  const { data } = await supabase.from('clubs').select('*').eq('handle', handle).single()
  return (data as Club) ?? null
}

async function getClubPosts(clubId: string): Promise<Post[]> {
  const { data } = await supabase
    .from('posts')
    .select('*, club:clubs(*)')
    .eq('club_id', clubId)
    .order('timestamp', { ascending: false })
    .limit(24)
  return (data as Post[]) ?? []
}

export default async function ClubPage({ params }: Props) {
  const { handle } = await params
  const club = await getClub(handle)
  if (!club) notFound()

  const posts = await getClubPosts(club.id)

  return (
    <main className="max-w-5xl mx-auto w-full px-6 pt-28 pb-20">
      <Link
        href="/clubs"
        className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 transition-colors mb-8 w-fit"
      >
        <ArrowLeft size={14} /> back to clubs
      </Link>

      <div className="flex items-start gap-4 mb-10">
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold shrink-0"
          style={{ backgroundColor: 'var(--uiuc-blue)' }}
        >
          {club.name[0]}
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--uiuc-blue)' }}>{club.name}</h1>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${CATEGORY_COLORS[club.category]}`}>
            {CATEGORY_LABELS[club.category]}
          </span>
          {club.bio && <p className="text-gray-500 text-sm max-w-lg">{club.bio}</p>}
          <div className="flex gap-4 pt-1">
            <a
              href={club.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-70"
              style={{ color: 'var(--uiuc-orange)' }}
            >
              <Link2 size={15} /> Instagram
            </a>
            {club.website_url && (
              <a
                href={club.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-70"
                style={{ color: 'var(--uiuc-orange)' }}
              >
                <Globe size={15} /> Website
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-700">
          {posts.length} post{posts.length !== 1 ? 's' : ''}
        </h2>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p>No posts yet from this club.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} showClub={false} />
          ))}
        </div>
      )}
    </main>
  )
}
