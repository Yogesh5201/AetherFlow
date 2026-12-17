/**
 * YouTube Data API v3 Action Handler.
 * Integrates with Google's official YouTube REST endpoint.
 */
export async function handleYouTubeAction(config, context) {
  const {
    action = "GET_VIDEO",
    apiKey = process.env.YOUTUBE_API_KEY || process.env.GOOGLE_API_KEY,
    accessToken,
    videoId,
    channelId,
    maxResults = 5,
    query,
  } = config;

  const authHeader = accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  const keyParam = !accessToken && apiKey ? `&key=${apiKey}` : "";

  if (!apiKey && !accessToken) {
    throw new Error(
      "YouTube Integration Error: Missing API Key or OAuth access token. Configure YOUTUBE_API_KEY in .env or connect your Google account."
    );
  }

  switch (action.toUpperCase()) {
    case "GET_VIDEO": {
      if (!videoId) {
        throw new Error("YouTube Action Error: 'videoId' parameter is required to retrieve video details.");
      }

      // Clean video ID if a full URL was provided
      let cleanId = videoId.trim();
      if (cleanId.includes("v=")) {
        cleanId = cleanId.split("v=")[1].split("&")[0];
      } else if (cleanId.includes("youtu.be/")) {
        cleanId = cleanId.split("youtu.be/")[1].split("?")[0];
      }

      const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${cleanId}${keyParam}`;
      const res = await fetch(url, { headers: { ...authHeader, Accept: "application/json" } });

      if (!res.ok) {
        const errorText = await res.text();
        if (res.status === 403) {
          throw new Error("YouTube API Quota Exceeded (403): Daily API quota limit reached or access forbidden.");
        }
        throw new Error(`YouTube API Error (${res.status}): ${errorText}`);
      }

      const data = await res.json();
      if (!data.items || data.items.length === 0) {
        throw new Error(`YouTube Action Error: Video with ID "${cleanId}" not found or is private.`);
      }

      const item = data.items[0];
      const snippet = item.snippet || {};
      const statistics = item.statistics || {};

      return {
        id: cleanId,
        url: `https://www.youtube.com/watch?v=${cleanId}`,
        latestVideoUrl: `https://www.youtube.com/watch?v=${cleanId}`,
        title: snippet.title,
        videoTitle: snippet.title,
        description: snippet.description,
        publishedAt: snippet.publishedAt,
        channelId: snippet.channelId,
        channelTitle: snippet.channelTitle,
        tags: snippet.tags || [],
        thumbnails: snippet.thumbnails,
        views: Number(statistics.viewCount) || 0,
        viewCount: Number(statistics.viewCount) || 0,
        likes: Number(statistics.likeCount) || 0,
        likeCount: Number(statistics.likeCount) || 0,
        comments: Number(statistics.commentCount) || 0,
        text: `YouTube Video: "${snippet.title}" by ${snippet.channelTitle}. Link: https://www.youtube.com/watch?v=${cleanId}`,
      };
    }

    case "LIST_UPLOADS":
    case "GET_RECENT_UPLOADS": {
      if (!channelId) {
        throw new Error("YouTube Action Error: 'channelId' is required to list recent uploads.");
      }

      let cleanChannelId = channelId.trim();
      if (cleanChannelId.includes("channel/")) {
        cleanChannelId = cleanChannelId.split("channel/")[1].split("/")[0].split("?")[0];
      }

      let items = [];
      const signalOpt = context?.signal ? { signal: context.signal } : {};

      // 1. Try official YouTube REST API (playlistItems via uploads playlist uses 1 quota unit and works with API keys; fallback search)
      if (accessToken || (apiKey && apiKey.length > 5)) {
        try {
          if (cleanChannelId.startsWith("UC") && cleanChannelId.length === 24) {
            const uploadsPlaylistId = `UU${cleanChannelId.slice(2)}`;
            const plUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${maxResults}${keyParam}`;
            const plRes = await fetch(plUrl, { ...signalOpt, headers: { ...authHeader, Accept: "application/json" } });
            if (plRes.ok) {
              const plData = await plRes.json();
              items = (plData.items || [])
                .map((item) => {
                  const vId = item.snippet?.resourceId?.videoId;
                  if (!vId) return null;
                  return {
                    id: vId,
                    url: `https://www.youtube.com/watch?v=${vId}`,
                    title: item.snippet?.title,
                    description: item.snippet?.description || "",
                    publishedAt: item.snippet?.publishedAt,
                    thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url,
                  };
                })
                .filter(Boolean);
            }
          }

          if (items.length === 0) {
            const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${cleanChannelId}&order=date&type=video&maxResults=${maxResults}${keyParam}`;
            const res = await fetch(url, { ...signalOpt, headers: { ...authHeader, Accept: "application/json" } });

            if (res.ok) {
              const data = await res.json();
              items = (data.items || []).map((item) => {
                const vId = item.id?.videoId;
                return {
                  id: vId,
                  url: `https://www.youtube.com/watch?v=${vId}`,
                  title: item.snippet?.title,
                  description: item.snippet?.description || "",
                  publishedAt: item.snippet?.publishedAt,
                  thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url,
                };
              });
            }
          }
        } catch (err) {
          if (err?.name === "AbortError") throw err;
          // Fall through to official YouTube RSS feed below
        }
      }

      const browserHeaders = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept: "application/atom+xml,application/xml,text/xml,text/html;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      };

      // 2. If API search/playlist failed (e.g. Google 401 without OAuth) or returned 0 items, fetch official YouTube RSS XML feed
      if (items.length === 0) {
        try {
          const feedUrl = cleanChannelId.startsWith("UC") || cleanChannelId.length >= 20
            ? `https://www.youtube.com/feeds/videos.xml?channel_id=${cleanChannelId}`
            : `https://www.youtube.com/feeds/videos.xml?user=${cleanChannelId}`;
          const feedRes = await fetch(feedUrl, { ...signalOpt, headers: browserHeaders });
          if (feedRes.ok) {
            const xml = await feedRes.text();
            for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
              const entryXml = m[1];
              const vId = entryXml.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1];
              const title = entryXml.match(/<title>(.*?)<\/title>/)?.[1]?.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
              const publishedAt = entryXml.match(/<published>(.*?)<\/published>/)?.[1];
              const thumb = entryXml.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1];
              const desc = entryXml.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] || "";

              if (vId) {
                items.push({
                  id: vId,
                  url: `https://www.youtube.com/watch?v=${vId}`,
                  title: title || `YouTube Video (${vId})`,
                  description: desc,
                  publishedAt: publishedAt || new Date().toISOString(),
                  thumbnail: thumb || `https://i.ytimg.com/vi/${vId}/hqdefault.jpg`,
                });
                if (items.length >= maxResults) break;
              }
            }
          }
        } catch (err) {
          if (err?.name === "AbortError") throw err;
          // Fall through to public channel page parser
        }
      }

      // 3. Final resilient fallback: extract latest videos from YouTube channel /videos ytInitialData JSON
      if (items.length === 0) {
        try {
          const videosPageUrl = cleanChannelId.startsWith("@")
            ? `https://www.youtube.com/${cleanChannelId}/videos`
            : cleanChannelId.startsWith("UC")
              ? `https://www.youtube.com/channel/${cleanChannelId}/videos`
              : `https://www.youtube.com/@${cleanChannelId}/videos`;
          const pageRes = await fetch(videosPageUrl, {
            ...signalOpt,
            headers: browserHeaders,
          });
          if (pageRes.ok) {
            const html = await pageRes.text();
            const dataMatch = html.match(/var ytInitialData = (\{.*?\});<\/script>/);
            if (dataMatch) {
              const initialData = JSON.parse(dataMatch[1]);
              const tabs = initialData?.contents?.twoColumnBrowseResultsRenderer?.tabs || [];
              const videosTab = tabs.find((t) => t.tabRenderer?.content?.richGridRenderer);
              const gridItems = videosTab?.tabRenderer?.content?.richGridRenderer?.contents || [];
              for (const entry of gridItems) {
                const content = entry?.richItemRenderer?.content;
                if (!content) continue;

                // Support both legacy videoRenderer and newer lockupViewModel
                const vr = content.videoRenderer;
                const lv = content.lockupViewModel;

                let vId = vr?.videoId || lv?.contentId;
                if (!vId) continue;

                let title = "";
                let desc = "";
                let publishedAt = "";
                let thumbnail = `https://i.ytimg.com/vi/${vId}/hqdefault.jpg`;

                if (vr) {
                  title = vr.title?.runs?.map((r) => r.text).join("") || vr.title?.simpleText || `YouTube Video (${vId})`;
                  desc = vr.descriptionSnippet?.runs?.map((r) => r.text).join("") || "";
                  publishedAt = vr.publishedTimeText?.simpleText || new Date().toISOString();
                } else if (lv) {
                  const metaVm = lv.metadata?.lockupMetadataViewModel;
                  title = metaVm?.title?.content || `YouTube Video (${vId})`;
                  const metaParts = metaVm?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts || [];
                  const metaText = metaParts.map((p) => p.text?.content).filter(Boolean).join(" • ");
                  publishedAt = metaParts[1]?.text?.content || metaText || new Date().toISOString();
                  desc = metaText ? `Channel activity: ${metaText}` : "";
                  thumbnail = lv.contentImage?.thumbnailViewModel?.image?.sources?.slice(-1)?.[0]?.url || thumbnail;
                }

                items.push({
                  id: vId,
                  url: `https://www.youtube.com/watch?v=${vId}`,
                  title,
                  description: desc,
                  publishedAt,
                  thumbnail,
                });
                if (items.length >= maxResults) break;
              }
            }
          }
        } catch (err) {
          if (err?.name === "AbortError") throw err;
        }
      }

      if (items.length === 0) {
        throw new Error(`YouTube Action Error: No recent uploads found for channel "${channelId}". Ensure the channel ID is valid and has public videos.`);
      }

      const latest = items[0] || null;

      return {
        channelId: cleanChannelId,
        count: items.length,
        items,
        latestVideoId: latest?.id || null,
        latestVideoUrl: latest?.url || null,
        latestVideoTitle: latest?.title || null,
        text: latest
          ? `Latest YouTube Video: "${latest.title}". Link: ${latest.url}`
          : "No videos found for this channel.",
      };
    }

    case "GET_CHANNEL": {
      const channelParam = channelId ? `id=${channelId}` : "mine=true";
      const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&${channelParam}${keyParam}`;
      const res = await fetch(url, { headers: { ...authHeader, Accept: "application/json" } });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`YouTube API Channel Error (${res.status}): ${errText}`);
      }

      const data = await res.json();
      if (!data.items || data.items.length === 0) {
        throw new Error(`YouTube Action Error: Channel "${channelId}" not found.`);
      }

      const item = data.items[0];
      return {
        id: item.id,
        title: item.snippet?.title,
        description: item.snippet?.description,
        subscribers: Number(item.statistics?.subscriberCount) || 0,
        videoCount: Number(item.statistics?.videoCount) || 0,
        viewCount: Number(item.statistics?.viewCount) || 0,
        text: `Channel "${item.snippet?.title}" with ${item.statistics?.subscriberCount} subscribers.`,
      };
    }

    default:
      throw new Error(`Unsupported YouTube action: "${action}". Supported: GET_VIDEO, LIST_UPLOADS, GET_CHANNEL.`);
  }
}
