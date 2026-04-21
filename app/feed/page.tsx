'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import PostCard from '@/components/PostCard'
import FilterBar from '@/components/FilterBar'
import { Post, Club } from '@/types'

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [clubs, setClubs] = useState<Club[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [selectedClub, setSelectedClub] = useState('')

  useEffect(() => {
    supabase.from('clubs').select('*').then(({ data }) => {
      if (data) setClubs(data as Club[])
    })
  }, [])

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('posts')
      .select('*, club:clubs(*)')
      .order('timestamp', { ascending: false })
      .limit(48)

    if (selectedClub) {
      const club = clubs.find((c) => c.handle === selectedClub)
      if (club) query = query.eq('club_id', club.id)
    }

    if (category) {
      query = query.eq('club.category', category)
    }

    const { data } = await query
    let results = (data as Post[]) ?? []

    if (search) {
      const lower = search.toLowerCase()
      results = results.filter(
        (p) =>
          p.caption?.toLowerCase().includes(lower) ||
          p.club?.name.toLowerCase().includes(lower)
      )
    }

    setPosts(results)
    setLoading(false)
  }, [search, category, selectedClub, clubs])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  return (
    <main className="max-w-6xl mx-auto w-full px-6 pt-28 pb-20">
      <div className="mb-8 space-y-1">
        <h1 className="text-3xl font-bold text-white">feed</h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>All posts from UIUC clubs, in one place.</p>
      </div>

      <div className="mb-8">
        <FilterBar
          search={search}
          category={category}
          club={selectedClub}
          clubs={clubs}
          onSearch={setSearch}
          onCategory={setCategory}
          onClub={setSelectedClub}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl animate-pulse h-80" style={{ backgroundColor: 'var(--surface)' }} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg text-white/40">No posts match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </main>
  )
}
