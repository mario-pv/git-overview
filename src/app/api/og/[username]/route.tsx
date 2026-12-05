import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { fetchGitHubProfile } from '@/lib/server/github';

export const runtime = 'nodejs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const result = await fetchGitHubProfile(username);

  if (!result.success) {
    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#11161f',
            color: '#e6ecf5',
            fontSize: 48,
            fontWeight: 700,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span>@{username}</span>
          </div>
          <div style={{ fontSize: 24, color: '#a1a1a1', marginTop: 12 }}>
            git-overview developer profile
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  const profile = result.data;

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          backgroundColor: '#11161f',
          padding: '60px 80px',
          color: '#e6ecf5',
          fontFamily: 'sans-serif',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.user.avatarUrl}
          alt={profile.user.login}
          style={{
            width: 180,
            height: 180,
            borderRadius: 9999,
            border: '4px solid #222222',
            marginRight: 48,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 48, fontWeight: 700, color: '#ededed' }}>
            {profile.user.name || profile.user.login}
          </div>
          <div style={{ fontSize: 28, color: '#3291ff', marginTop: 4 }}>
            @{profile.user.login}
          </div>
          {profile.user.bio && (
            <div
              style={{
                fontSize: 22,
                color: '#a1a1a1',
                marginTop: 16,
                maxWidth: 700,
                lineHeight: 1.4,
              }}
            >
              {profile.user.bio.length > 120
                ? profile.user.bio.slice(0, 117) + '...'
                : profile.user.bio}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              gap: 28,
              marginTop: 24,
              fontSize: 20,
              color: '#ededed',
            }}
          >
            <div>★ {profile.stats.totalStars.toLocaleString()} stars</div>
            <div>⚡ {profile.stats.followers.toLocaleString()} followers</div>
            <div>📦 {profile.stats.totalRepos} repositories</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}

